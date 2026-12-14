import { useCallback, useEffect, useRef, useState } from 'react'

export const chapterStops = [0, 0.49, 0.92]

export function fadeBetween(value, start, end) {
  const t = Math.max(0, Math.min(1, (value - start) / (end - start)))
  return t * t * (3 - 2 * t)
}

const playbackDuration = 11800

export function useFilmMotion(track, sticky, visual, scrubber) {
  const [enabled, setEnabled] = useState(false)
  const [active, setActive] = useState(0)
  const [playing, setPlaying] = useState(false)
  const layout = useRef(null)
  const paint = useRef(null)
  const draw = useRef(null)
  const videoFrame = useRef(0)

  const stop = useCallback(() => {
    cancelAnimationFrame(videoFrame.current)
    videoFrame.current = 0
    setPlaying(false)
  }, [])

  const registerScene = useCallback((render) => {
    draw.current = render
    if (render) paint.current?.(true)
  }, [])

  useEffect(() => {
    const section = track.current
    const stage = sticky.current
    const motion = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 650px)')
    let pending = 0
    let lastProgress = -1
    let lastChapter = 0

    const measure = () => {
      const scroll = window.scrollY
      const inset = stage.offsetHeight ? Number.parseFloat(getComputedStyle(stage).top) || 0 : 0
      const start = section.getBoundingClientRect().top + scroll - inset
      const distance = motion.matches ? Math.max(0, section.offsetHeight - stage.offsetHeight) : 0
      layout.current = { start, distance, progress: layout.current?.progress ?? 0 }
      const art = visual.current
      if (art.clientWidth && art.clientHeight) {
        const aspect = art.clientWidth / art.clientHeight
        // 后备图片由宽度为 8 的方形镜头导出，按当前取景宽度摆放。
        art.style.setProperty('--poster-width', (8 / Math.max(7.6 * aspect, 7.52) * 100) + '%')
      }
    }

    const update = (force = false) => {
      const bounds = layout.current
      const progress = bounds.distance ? Math.max(0, Math.min(1, (window.scrollY - bounds.start) / bounds.distance)) : 0
      bounds.progress = progress
      if (progress === lastProgress && !force) return

      lastProgress = progress
      const introExit = fadeBetween(progress, 0.18, 0.30)
      const quotaEnter = fadeBetween(progress, 0.3, 0.46)
      const detailEnter = fadeBetween(progress, 0.302, 0.42)
      const detailExit = fadeBetween(progress, 0.56, 0.70)
      const widgetEnter = fadeBetween(progress, 0.705, 0.9)
      const phoneExit = fadeBetween(progress, 0.55, 0.82)
      const phoneReveal = fadeBetween(progress, 0.025, 0.23) * (1 - fadeBetween(progress, 0.77, 0.82))
      const quotaFocus = fadeBetween(progress, 0.16, 0.42)
      const chapter = progress < 0.301 ? 0 : progress < 0.703 ? 1 : 2

      stage.style.setProperty('--intro-exit', introExit)
      stage.style.setProperty('--detail-enter', detailEnter)
      stage.style.setProperty('--detail-exit', detailExit)
      stage.style.setProperty('--quota-enter', quotaEnter)
      stage.style.setProperty('--widget-enter', widgetEnter)
      stage.style.setProperty('--phone-exit', phoneExit)
      stage.style.setProperty('--phone-reveal', phoneReveal)
      stage.style.setProperty('--quota-focus', quotaFocus)
      stage.style.setProperty('--light-shift', quotaFocus)
      stage.style.setProperty('--film-progress', progress)
      stage.dataset.chapter = String(chapter)

      if (scrubber.current) scrubber.current.value = Math.round(progress * 1000)
      if (chapter !== lastChapter) {
        lastChapter = chapter
        setActive(chapter)
      }
      draw.current?.(progress, force)
    }

    const onScroll = () => {
      if (pending) return
      pending = requestAnimationFrame(() => {
        pending = 0
        update()
      })
    }

    const onResize = () => {
      measure()
      update(true)
    }
    const onPreference = () => {
      stop()
      setEnabled(motion.matches)
      onResize()
    }
    const onManualScroll = () => {
      if (videoFrame.current) stop()
    }
    const onKeyDown = (event) => {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ', 'Escape'].includes(event.key)) {
        if (event.target.closest?.('.film-play') && event.key === ' ') return
        onManualScroll()
      }
    }
    const onVisibility = () => {
      if (document.hidden) onManualScroll()
    }
    const onAnchor = (event) => {
      if (event.target.closest?.('a[href^="#"]')) onManualScroll()
    }

    paint.current = onResize
    setEnabled(motion.matches)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })
    window.addEventListener('wheel', onManualScroll, { passive: true })
    window.addEventListener('touchmove', onManualScroll, { passive: true })
    window.addEventListener('keydown', onKeyDown)
    document.addEventListener('click', onAnchor, true)
    document.addEventListener('visibilitychange', onVisibility)
    motion.addEventListener('change', onPreference)
    const resize = 'ResizeObserver' in window ? new ResizeObserver(onResize) : null
    resize?.observe(section)
    resize?.observe(stage)
    resize?.observe(visual.current)
    onResize()

    return () => {
      cancelAnimationFrame(pending)
      cancelAnimationFrame(videoFrame.current)
      videoFrame.current = 0
      paint.current = null
      resize?.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('wheel', onManualScroll)
      window.removeEventListener('touchmove', onManualScroll)
      window.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('click', onAnchor, true)
      document.removeEventListener('visibilitychange', onVisibility)
      motion.removeEventListener('change', onPreference)
    }
  }, [scrubber, sticky, stop, track, visual])

  useEffect(() => {
    paint.current?.(true)
  }, [enabled])

  const seek = useCallback((progress, smooth = true) => {
    stop()
    const bounds = layout.current
    if (!bounds?.distance) return
    window.scrollTo({ top: bounds.start + bounds.distance * progress, behavior: smooth ? 'smooth' : 'instant' })
  }, [stop])

  const togglePlayback = () => {
    if (videoFrame.current) {
      stop()
      return
    }
    paint.current?.()
    const bounds = layout.current
    if (!bounds?.distance) return
    const beginAt = bounds.progress > 0.98 ? 0 : bounds.progress
    const startTime = performance.now()
    setPlaying(true)

    const tick = (now) => {
      const progress = Math.min(1, beginAt + (now - startTime) / playbackDuration)
      window.scrollTo({ top: bounds.start + bounds.distance * progress, behavior: 'instant' })
      if (progress < 1) {
        videoFrame.current = requestAnimationFrame(tick)
      } else {
        stop()
      }
    }
    videoFrame.current = requestAnimationFrame(tick)
  }

  return { active, enabled, playing, seek, skip: stop, togglePlayback, registerScene }
}
