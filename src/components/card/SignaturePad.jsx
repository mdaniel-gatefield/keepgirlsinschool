import { useEffect, useRef } from 'react'

/** Draw-to-sign pad. Calls onChange with a transparent PNG data URL (or null). */
export default function SignaturePad({ onChange, id }) {
  const canvas = useRef(null)
  const drawing = useRef(false)
  const dirty = useRef(false)

  useEffect(() => {
    const c = canvas.current
    const fit = () => {
      const r = c.getBoundingClientRect()
      const dpr = window.devicePixelRatio || 1
      c.width = r.width * dpr
      c.height = r.height * dpr
      const ctx = c.getContext('2d')
      ctx.scale(dpr, dpr)
      ctx.lineWidth = 2.6
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.strokeStyle = '#141014'
    }
    fit()
  }, [])

  const point = (e) => {
    const r = canvas.current.getBoundingClientRect()
    return [e.clientX - r.left, e.clientY - r.top]
  }

  const down = (e) => {
    e.preventDefault()
    canvas.current.setPointerCapture(e.pointerId)
    drawing.current = true
    const ctx = canvas.current.getContext('2d')
    ctx.beginPath()
    ctx.moveTo(...point(e))
  }
  const move = (e) => {
    if (!drawing.current) return
    const ctx = canvas.current.getContext('2d')
    ctx.lineTo(...point(e))
    ctx.stroke()
    dirty.current = true
  }
  const up = () => {
    if (!drawing.current) return
    drawing.current = false
    if (dirty.current) onChange(canvas.current.toDataURL('image/png'))
  }

  const clear = () => {
    const c = canvas.current
    c.getContext('2d').clearRect(0, 0, c.width, c.height)
    dirty.current = false
    onChange(null)
  }

  return (
    <div className="sigpad">
      <canvas
        id={id}
        ref={canvas}
        className="sigpad__canvas"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        aria-label="Signature pad: draw your signature with a mouse or finger"
        role="img"
      />
      <span className="sigpad__hint" aria-hidden="true">
        Sign here with your mouse or finger
      </span>
      <button type="button" className="sigpad__clear" onClick={clear}>
        Clear
      </button>
    </div>
  )
}
