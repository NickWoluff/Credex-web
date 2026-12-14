import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icons'
import { palette, releasesUrl, screenshot } from './product'
import { chapterStops, useFilmMotion } from './filmMotion'

const chapters = ['总览', '余额与配额', '桌面小部件']
const screenshotDescription = 'Credex 应用截图，展示 OpenCode Go 的时间窗口配额和 DeepSeek 账户余额'

function AppDetails() {
  return (
    <>
      <p className="section-label"><i className="section-dot blue" /> 应用视图</p>
      <h2>还剩多少，<br />何时重置？</h2>
      <p>五小时、周与月配额各自显示用量和重置时间。账户余额与套餐状态也在同一视图。</p>
      <a className="film-text-link" href={screenshot} target="_blank" rel="noreferrer">查看应用截图 <Icon name="diagonal" size={15} /></a>
    </>
  )
}

function WidgetPreview({ remaining = false, decorative = false }) {
  return (
    <div className="widget-box" aria-hidden={decorative || undefined} aria-label={decorative ? undefined : 'Credex 小部件示例'}>
      <div className="widget-service">
        <div className="widget-service-name"><i /> SiliconFlow 账户余额</div>
        <strong>¥ 924.02</strong>
        <small>控制台已连接 · 含代金券</small>
        <span className="widget-updated">最后更新 00:41</span>
      </div>
      <div className="widget-service">
        <div className="widget-service-name"><i /> Xiaomi MIMO Token Plan</div>
        <strong aria-label={remaining ? '剩余 99.7%' : '已使用 0.3%'}>{remaining ? '99.7%' : '0.3%'}</strong>
        <span className="widget-meter" aria-hidden="true"><i style={{ '--meter': remaining ? '99.7%' : '0.3%' }} /></span>
        <small>Lite · {remaining ? '剩余 4089.6M Credits' : '已用 10.4M / 4100M Credits'}</small>
      </div>
    </div>
  )
}

function FilmArt({ enabled, visual, registerScene }) {
  const [modeled, setModeled] = useState(false)
  const canvas = useRef(null)

  useEffect(() => {
    if (!enabled) {
      setModeled(false)
      return
    }
    const element = canvas.current
    const host = visual.current
    let disposed = false
    let scene
    let observer

    const loadScene = async () => {
      if (observer) observer.disconnect()
      if (disposed || !window.WebGL2RenderingContext) return
      const context = element.getContext('webgl2', { alpha: true, antialias: true })
      if (!context) return

      try {
        const { createStudio } = await import('./studio')
        if (disposed) return
        scene = await createStudio(element, host, context)
        if (disposed) {
          scene.dispose()
          return
        }
        registerScene(scene.draw)
        setModeled(true)
      } catch {
        if (!disposed) setModeled(false)
      }
    }

    const handleContextLoss = (event) => {
      event.preventDefault()
      registerScene(null)
      setModeled(false)
    }
    const handleContextRestore = () => {
      if (!disposed && scene) {
        registerScene(scene.draw)
        setModeled(true)
      }
    }

    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) void loadScene()
      }, { rootMargin: '200px' })
      observer.observe(host)
    } else {
      void loadScene()
    }

    element.addEventListener('webglcontextlost', handleContextLoss)
    element.addEventListener('webglcontextrestored', handleContextRestore)
    return () => {
      disposed = true
      observer?.disconnect()
      element.removeEventListener('webglcontextlost', handleContextLoss)
      element.removeEventListener('webglcontextrestored', handleContextRestore)
      registerScene(null)
      scene?.dispose()
    }
  }, [enabled, registerScene, visual])

  return (
    <div className="film-art" ref={visual} data-modeled={modeled}>
      <div className="studio-light" aria-hidden="true" />
      <div className="studio-light studio-light-blue" aria-hidden="true" />
      <div className="studio-light studio-light-green" aria-hidden="true" />
      <div className="studio-floor" aria-hidden="true" />
      <div className="film-fallback" role="img" aria-label={screenshotDescription}>
        <img className="fallback-ring" src="/assets/credex-studio-ring.webp" alt="" width="600" height="600" fetchPriority="high" />
        <img className="fallback-phone" src="/assets/credex-studio-phone.webp" alt="" width="780" height="780" fetchPriority="high" />
      </div>
      <canvas ref={canvas} className="studio-canvas" aria-hidden="true" />
      <div className="quota-card" aria-hidden="true">
        <div className="quota-brand"><img src="/assets/providers/opencode.png" alt="" width="20" height="20" /> OpenCode Go</div>
        <div className="quota-summary"><span>月配额</span><strong>27<span>%</span></strong></div>
        <div className="quota-track"><i /></div>
        <div className="quota-foot">重置于 01-02 13:13</div>
      </div>
      <div className="balance-card" aria-hidden="true">
        <img src="/assets/providers/deepseek.png" alt="" width="22" height="22" />
        <div><span>DeepSeek 账户余额</span><strong>¥2.04</strong></div>
      </div>
      <div className="film-widget"><WidgetPreview decorative /></div>
    </div>
  )
}

function FilmControls({ active, playing, seek, togglePlayback, scrubber, skip }) {
  return (
    <div className="film-controls shell">
      <button type="button" className="film-play" onClick={togglePlayback}>
        <Icon name={playing ? 'pause' : 'play'} size={16} />
        <span>{playing ? '暂停演示' : '播放演示'}</span>
      </button>
      <div className="film-timeline">
        <div className="film-chapters" role="group" aria-label="选择演示章节">
          {chapters.map((chapter, index) => (
            <button type="button" key={chapter} aria-current={active === index ? 'step' : undefined} onClick={() => seek(chapterStops[index])}>
              {chapter}
            </button>
          ))}
        </div>
        <input
          ref={scrubber}
          className="film-scrubber"
          aria-label="演示进度"
          type="range"
          min="0"
          max="1000"
          defaultValue="0"
          onInput={(event) => seek(Number(event.currentTarget.value) / 1000, false)}
        />
      </div>
      <a href="#widget" className="film-skip" onClick={skip}>跳过演示 <Icon name="down" size={15} /></a>
    </div>
  )
}

export function ProductFilm() {
  const track = useRef(null)
  const sticky = useRef(null)
  const visual = useRef(null)
  const scrubber = useRef(null)
  const { active, enabled, playing, seek, skip, togglePlayback, registerScene } = useFilmMotion(track, sticky, scrubber)

  return (
    <>
      <section
        id="product"
        className="film-track"
        ref={track}
        data-motion={enabled}
        aria-labelledby="product-heading"
      >
        <span id="overview" className="anchor-alias" aria-hidden="true" />
        <div className="film-sticky" id="experience" ref={sticky}>
          <div className="film-stage shell">
            <div className="film-copy">
              <div className="film-copy-panel intro-copy" inert={active !== 0 || undefined}>
                <p className="section-label"><span className="brand-dots" aria-hidden="true">{Object.values(palette).map((color) => <i key={color} style={{ backgroundColor: color }} />)}</span> 适用于 Android 10+</p>
                <h1 id="product-heading">
                  <span className="hero-title-line"><span>AI 用量，</span></span>
                  <span className="hero-title-line"><span>一眼看清<span className="title-period">。</span></span></span>
                </h1>
                <p className="hero-description">余额还剩多少，配额何时重置。<br />常用 AI 服务，打开 Credex 就能一起看。</p>
                <div className="hero-actions">
                  <a className="button button-dark" href={releasesUrl} target="_blank" rel="noreferrer">下载安卓版 <Icon name="download" size={19} /></a>
                  {enabled && <button type="button" className="hero-scroll" onClick={() => seek(chapterStops[1])}>
                    滑动探索 <Icon name="down" size={16} />
                  </button>}
                </div>
              </div>
              <div className="film-copy-panel detail-copy" inert={active !== 1 || undefined}>
                <AppDetails />
              </div>
              <div className="film-copy-panel widget-copy" inert={active !== 2 || undefined}>
                <p className="section-label"><i className="section-dot green" /> 桌面小部件</p>
                <h2>回到桌面，<br />用量就在眼前。</h2>
                <p>并排显示两个常用服务。主副服务、用量与剩余比例，都可以自行设置。</p>
                <a className="film-text-link" href="#widget" onClick={skip}>试试桌面小部件 <Icon name="down" size={16} /></a>
              </div>
            </div>
            <FilmArt enabled={enabled} visual={visual} registerScene={registerScene} />
          </div>
          {enabled && <FilmControls active={active} playing={playing} seek={seek} togglePlayback={togglePlayback} scrubber={scrubber} skip={skip} />}
        </div>
        {!enabled && (
          <div className="static-overview shell">
            <AppDetails />
          </div>
        )}
      </section>
      <WidgetSection />
    </>
  )
}

function WidgetSection() {
  const [remaining, setRemaining] = useState(false)
  return (
    <section id="widget" className="widget-section shell" aria-labelledby="widget-heading">
      <div className="widget-panel">
        <span id="widgets" className="anchor-alias" aria-hidden="true" />
        <div className="widget-section-copy">
          <p className="section-label"><i className="section-dot yellow" /> 4 × 2 桌面小部件</p>
          <h2 id="widget-heading">两项常用服务，<br />在桌面并排看。</h2>
          <p>按自己的习惯查看已用或剩余配额，随时确认余额与更新时间。</p>
          <div className="widget-modes" role="group" aria-label="切换小部件的配额显示">
            <button type="button" aria-pressed={!remaining} onClick={() => setRemaining(false)}>已使用</button>
            <button type="button" aria-pressed={remaining} onClick={() => setRemaining(true)}>剩余</button>
          </div>
          <span className="sr-only" aria-live="polite">{remaining ? '示例配额剩余 99.7%' : '示例配额已使用 0.3%'}</span>
        </div>
        <figure className="widget-display">
          <WidgetPreview remaining={remaining} />
          <figcaption>桌面小部件 · 示例数据</figcaption>
        </figure>
      </div>
    </section>
  )
}
