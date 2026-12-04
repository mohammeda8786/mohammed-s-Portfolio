import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

const HeroParticleScene = lazy(() => import('./HeroParticleScene'))
const portraitPath = '/images/mohammed-portrait-original.png'

function StaticFallback() {
  return (
    <div className="hero-morph-fallback">
      <p className="fallback-quote">STAY HUNGRY.<br />STAY FOOLISH.<span>— Steve Jobs</span></p>
      <img src={portraitPath} alt="Mohammed A, AI Engineer and Software Developer" />
      <div>
        <strong>MOHAMMED A.</strong>
        <span>AI ENGINEER | SOFTWARE DEVELOPER</span>
        <em>Turning Curiosity Into Intelligent Solutions.</em>
      </div>
    </div>
  )
}

function QuoteLoadingFallback() {
  return (
    <div className="hero-quote-loading">
      <p>STAY HUNGRY.<br />STAY FOOLISH.</p>
      <span>— Steve Jobs</span>
    </div>
  )
}

export default function HeroParticleMorph() {
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 700px)').matches,
  )
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [showQuoteOverlay, setShowQuoteOverlay] = useState(false)
  const [signatureVisible, setSignatureVisible] = useState(false)
  const handleComplete = useCallback(() => setSignatureVisible(true), [])
  const handleSceneReady = useCallback(() => setShowQuoteOverlay(true), [])
  const handleParticlesBegin = useCallback(() => setShowQuoteOverlay(false), [])
  const useStaticFallback = isMobile || prefersReducedMotion

  useEffect(() => {
    const viewportQuery = window.matchMedia('(max-width: 700px)')
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const handleViewportChange = (event) => setIsMobile(event.matches)
    const handleMotionChange = (event) => setPrefersReducedMotion(event.matches)
    viewportQuery.addEventListener('change', handleViewportChange)
    motionQuery.addEventListener('change', handleMotionChange)
    return () => {
      viewportQuery.removeEventListener('change', handleViewportChange)
      motionQuery.removeEventListener('change', handleMotionChange)
    }
  }, [])

  return (
    <div className="hero-visual" aria-label="Opening quote transforms into Mohammed A's portrait">
      <div className="visual-grid" />
      <div className="hero-particle-morph">
        <div className={`hero-energy-field${useStaticFallback ? '' : ' hero-energy-field--live'}`} aria-hidden="true">
          <span className="hero-energy-glow" />
          <span className="hero-energy-ring hero-energy-ring--outer" />
          <span className="hero-energy-ring hero-energy-ring--inner" />
          <span className="hero-energy-ring hero-energy-ring--tilt" />
        </div>
        {useStaticFallback ? (
          <StaticFallback />
        ) : (
          <Suspense fallback={<QuoteLoadingFallback />}>
            <HeroParticleScene
              onComplete={handleComplete}
              onParticlesBegin={handleParticlesBegin}
              onSceneReady={handleSceneReady}
              fallback={<StaticFallback />}
            />
          </Suspense>
        )}
        <AnimatePresence>
          {showQuoteOverlay && !useStaticFallback && (
            <motion.div
              className="hero-quote-overlay"
              initial={{ opacity: 0, scale: 0.96, rotateX: 9 }}
              animate={{ opacity: 1, scale: 1, rotateX: 0 }}
              exit={{ opacity: 0, scale: 1.04, filter: 'blur(10px)' }}
              transition={{ duration: 0.65 }}
              aria-hidden="true"
            >
              <span>STAY HUNGRY.</span>
              <span>STAY FOOLISH.</span>
              <small>— Steve Jobs</small>
            </motion.div>
          )}
        </AnimatePresence>
        <AnimatePresence>
          {signatureVisible && !useStaticFallback && (
            <motion.div
              className="hero-morph-signature"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
            >
              <strong>MOHAMMED A.</strong>
              <span>AI ENGINEER | SOFTWARE DEVELOPER</span>
              <em>Turning Curiosity Into Intelligent Solutions.</em>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
