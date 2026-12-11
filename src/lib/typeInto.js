/**
 * Adds a tween to `tl` that types out the `.typewriter` element's text.
 * Chain several on one timeline so each starts exactly when the last ends.
 */
export function typeInto(tl, el, { speed = 38, position } = {}) {
  const live = el.querySelector('.typewriter__live')
  const text = el.dataset.text
  const state = { n: 0 }
  return tl.to(
    state,
    {
      n: text.length,
      duration: text.length / speed,
      ease: 'none',
      onStart: () => el.classList.add('is-typing'),
      onUpdate: () => (live.textContent = text.slice(0, Math.round(state.n))),
      onComplete: () => el.classList.remove('is-typing'),
    },
    position,
  )
}
