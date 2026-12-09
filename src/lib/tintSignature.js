/** Recolour a black signature PNG to the card's ink colour. */
export function tintSignature(dataUrl, color) {
  return new Promise((resolve) => {
    if (!dataUrl) return resolve(null)
    const img = new Image()
    img.onload = () => {
      const c = document.createElement('canvas')
      c.width = img.width
      c.height = img.height
      const ctx = c.getContext('2d')
      ctx.drawImage(img, 0, 0)
      ctx.globalCompositeOperation = 'source-in'
      ctx.fillStyle = color
      ctx.fillRect(0, 0, c.width, c.height)
      // Trim empty space so the signature sits nicely on the line
      const { data, width, height } = ctx.getImageData(0, 0, c.width, c.height)
      let minX = width, minY = height, maxX = 0, maxY = 0
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          if (data[(y * width + x) * 4 + 3] > 10) {
            if (x < minX) minX = x
            if (y < minY) minY = y
            if (x > maxX) maxX = x
            if (y > maxY) maxY = y
          }
        }
      }
      if (maxX <= minX) return resolve(null)
      const out = document.createElement('canvas')
      out.width = maxX - minX + 8
      out.height = maxY - minY + 8
      out.getContext('2d').drawImage(c, minX - 4, minY - 4, out.width, out.height, 0, 0, out.width, out.height)
      resolve(out.toDataURL('image/png'))
    }
    img.src = dataUrl
  })
}
