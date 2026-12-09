import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

let lenis = null

export function initSmoothScroll() {
  if (lenis) return lenis
  lenis = new Lenis({ autoRaf: false, lerp: prefersReducedMotion() ? 1 : 0.1 })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((t) => lenis.raf(t * 1000))
  gsap.ticker.lagSmoothing(0)
  return lenis
}

export const getLenis = () => lenis

export function resetToTop() {
  window.scrollTo(0, 0)
  lenis?.scrollTo(0, { immediate: true, force: true })
}

export function lockScroll() {
  lenis?.stop()
  document.documentElement.classList.add('is-locked')
}

export function unlockScroll() {
  document.documentElement.classList.remove('is-locked')
  lenis?.start()
}

export function scrollToId(id, opts = {}) {
  const el = document.getElementById(id)
  if (!el) return
  if (lenis) lenis.scrollTo(el, { duration: 1.4, ...opts })
  else el.scrollIntoView({ behavior: opts.immediate ? 'auto' : 'smooth' })
}

export { gsap, ScrollTrigger }
