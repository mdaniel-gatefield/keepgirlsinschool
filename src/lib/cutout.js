/*
 * Removes the background from a portrait, in the visitor's own browser, with
 * MediaPipe's selfie segmentation model. Nothing is uploaded anywhere: the
 * engine (WebAssembly) and the 250 KB model are served from this site and only
 * downloaded the first time someone adds a photo to a campaign poster.
 */
import wasmLoaderPath from '../../node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_internal.js?url'
import wasmBinaryPath from '../../node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_internal.wasm?url'
import modelPath from '../assets/models/selfie_segmenter.tflite?url'

const MAX_SIDE = 1400 // working size: plenty for a poster, light on phones

let segmenter = null

async function getSegmenter() {
  segmenter ??= (async () => {
    const { ImageSegmenter } = await import('@mediapipe/tasks-vision')
    const fileset = { wasmLoaderPath, wasmBinaryPath }
    const options = (delegate) => ({
      baseOptions: { modelAssetPath: modelPath, delegate },
      runningMode: 'IMAGE',
      outputCategoryMask: false,
      outputConfidenceMasks: true,
    })
    try {
      return await ImageSegmenter.createFromOptions(fileset, options('GPU'))
    } catch {
      return ImageSegmenter.createFromOptions(fileset, options('CPU'))
    }
  })()
  try {
    return await segmenter
  } catch (err) {
    segmenter = null // let the next upload try again
    throw err
  }
}

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })

const smooth = (lo, hi, v) => {
  const t = Math.min(1, Math.max(0, (v - lo) / (hi - lo)))
  return t * t * (3 - 2 * t)
}

/** Returns a PNG data URL of the person on a transparent background, cropped to them. */
export async function cutOut(dataUrl) {
  const img = await loadImage(dataUrl)
  const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight))
  const w = Math.round(img.naturalWidth * scale)
  const h = Math.round(img.naturalHeight * scale)

  const photo = document.createElement('canvas')
  photo.width = w
  photo.height = h
  photo.getContext('2d').drawImage(img, 0, 0, w, h)

  const seg = await getSegmenter()
  const result = seg.segment(photo)
  const mask = result.confidenceMasks[0]
  const mw = mask.width
  const mh = mask.height
  const conf = mask.getAsFloat32Array()

  // Soft alpha from the person confidence, plus the person's bounding box
  const alpha = new ImageData(mw, mh)
  let minX = mw, minY = mh, maxX = -1, maxY = -1
  for (let i = 0; i < conf.length; i++) {
    const a = smooth(0.35, 0.75, conf[i])
    alpha.data[i * 4 + 3] = a * 255
    if (a > 0.5) {
      const x = i % mw
      const y = (i / mw) | 0
      if (x < minX) minX = x
      if (x > maxX) maxX = x
      if (y < minY) minY = y
      if (y > maxY) maxY = y
    }
  }
  mask.close()
  result.close?.()
  if (maxX < 0) throw new Error('No person found in the photo')

  const maskCanvas = document.createElement('canvas')
  maskCanvas.width = mw
  maskCanvas.height = mh
  maskCanvas.getContext('2d').putImageData(alpha, 0, 0)

  // Scale the low-res mask up over the photo; smoothing softens the edge
  const ctx = photo.getContext('2d')
  ctx.globalCompositeOperation = 'destination-in'
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(maskCanvas, 0, 0, w, h)

  // Crop to the person with a little breathing room
  const pad = 0.02
  const sx = Math.max(0, (minX / mw - pad) * w)
  const sy = Math.max(0, (minY / mh - pad) * h)
  const ex = Math.min(w, ((maxX + 1) / mw + pad) * w)
  const ey = Math.min(h, ((maxY + 1) / mh + pad) * h)
  const out = document.createElement('canvas')
  out.width = Math.round(ex - sx)
  out.height = Math.round(ey - sy)
  out.getContext('2d').drawImage(photo, sx, sy, out.width, out.height, 0, 0, out.width, out.height)
  return out.toDataURL('image/png')
}
