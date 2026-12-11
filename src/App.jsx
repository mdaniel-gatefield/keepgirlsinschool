import { useCallback, useEffect, useRef, useState } from 'react'
import { initSmoothScroll, resetToTop, lockScroll, unlockScroll, scrollToId, ScrollTrigger } from './lib/motion'
import { startAnalytics, track } from './lib/analytics'
import Loader from './sections/Loader'
import Menu from './components/Menu'
import Hero from './sections/Hero'
import TearOverlay from './components/TearOverlay'
import WhyWeExist from './sections/WhyWeExist'
import Journey from './sections/Journey'
import Manifesto from './sections/Manifesto'
import FlagBearers from './sections/FlagBearers'
import CitizenCard from './sections/CitizenCard'
import SpreadTheWord from './sections/SpreadTheWord'
import Footer from './sections/Footer'

export default function App() {
  // loading → hero (scroll locked) → entered (free scroll)
  const [phase, setPhase] = useState('loading')
  const [loaderGone, setLoaderGone] = useState(false)
  const tearRef = useRef(null)
  const entering = useRef(false)

  useEffect(() => {
    startAnalytics()
    initSmoothScroll()
    resetToTop()
    lockScroll()
  }, [])

  // Some browsers restore the old scroll position after load; snap back to the
  // hero as the loader lifts so the locked page never strands mid-section.
  const reveal = useCallback(() => {
    resetToTop()
    setPhase('hero')
  }, [])

  const enterParty = useCallback(
    async (fromEl, { via = 'enter', target = 'why' } = {}) => {
      if (entering.current) return
      entering.current = true
      track('enter_party', { via })
      // Jump to the target while the sheet covers the page, but keep scrolling
      // locked until the tear has finished, so scrolling during the animation
      // can't carry the reader past the section it reveals.
      await tearRef.current.play(fromEl, () => {
        scrollToId(target, { immediate: true, force: true })
        ScrollTrigger.refresh()
      })
      unlockScroll()
      setPhase('entered')
    },
    [],
  )

  const navigate = useCallback(
    (id) => {
      if (phase === 'entered' || id === 'hero') return scrollToId(id)
      enterParty(null, { via: 'menu', target: id })
    },
    [phase, enterParty],
  )

  return (
    <>
      {!loaderGone && <Loader onReveal={reveal} onDone={() => setLoaderGone(true)} />}
      <Menu visible={phase !== 'loading'} onNavigate={navigate} />
      <main>
        <Hero ready={phase !== 'loading'} entered={phase === 'entered'} onEnter={enterParty} />
        <WhyWeExist />
        <Journey />
        <Manifesto />
        <FlagBearers />
        <CitizenCard />
        <SpreadTheWord />
      </main>
      <Footer />
      <TearOverlay ref={tearRef} />
    </>
  )
}
