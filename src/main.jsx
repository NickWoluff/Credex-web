import { StrictMode, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'

const repoUrl = 'https://github.com/NickWoluff/Credex'
const releasesUrl = 'https://github.com/NickWoluff/Credex/releases'
const currentYear = new Date().getFullYear()
const copyrightYear = currentYear > 2026 ? `2026-${currentYear}` : '2026'

function setPointerCoordinates(target, event, xName, yName) {
  const bounds = target.getBoundingClientRect()
  const xRatio = (event.clientX - bounds.left) / bounds.width
  const yRatio = (event.clientY - bounds.top) / bounds.height
  target.style.setProperty(xName, `${(xRatio * 100).toFixed(1)}%`)
  target.style.setProperty(yName, `${(yRatio * 100).toFixed(1)}%`)
}

const services = [
  { name: 'OpenAI Codex', detail: '周期配额' },
  { name: 'DeepSeek', detail: '账户余额' },
  { name: 'SiliconFlow', detail: '账户余额' },
  { name: 'Xiaomi MIMO', detail: 'Token Plan' },
  { name: '火山引擎', detail: '余额 · Coding · Agent' },
  { name: 'OpenCode', detail: 'Zen · Go' },
  { name: 'Kimi', detail: '余额 · Coding Plan' },
  { name: 'GLM', detail: '余额 · Coding Plan' },
  { name: '自定义接口', detail: '标准余额接口' },
]

const features = [
  { icon: 'layers', title: '状态，归于一处', body: '余额、Token Plan、Coding Plan 与时间窗口配额，放进同一个清晰的视图。' },
  { icon: 'sliders', title: '顺序，由你决定', body: '留下常用服务，自由调整顺序，也能分别设置不同位置要看的信息。' },
  { icon: 'refresh', title: '信息，持续同步', body: '系统后台任务按节奏更新。请求失败时，仍保留最近一次成功数据。' },
]

function Icon({ name, size = 18 }) {
  const shapes = {
    arrow: <><path d="M4 12h15" /><path d="m13 5 7 7-7 7" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></>,
    sliders: <><path d="M4 7h9M17 7h3M4 17h3m4 0h9" /><circle cx="15" cy="7" r="2" /><circle cx="9" cy="17" r="2" /></>,
    refresh: <><path d="M20 7v5h-5" /><path d="M19 12a7 7 0 1 0-1.6 5" /></>,
    shield: <><path d="M12 3 5 6v5c0 4.5 2.9 8.3 7 10 4.1-1.7 7-5.5 7-10V6l-7-3Z" /><path d="m9 12 2 2 4-4" /></>,
    grid: <><rect x="3" y="3" width="8" height="8" rx="2" /><rect x="13" y="3" width="8" height="8" rx="2" /><rect x="3" y="13" width="8" height="8" rx="2" /><rect x="13" y="13" width="8" height="8" rx="2" /></>,
    github: <path d="M12 2.7a9.3 9.3 0 0 0-2.94 18.12c.47.09.64-.2.64-.45v-1.8c-2.6.57-3.15-1.1-3.15-1.1-.43-1.08-1.04-1.37-1.04-1.37-.85-.58.06-.57.06-.57.94.07 1.44.97 1.44.97.84 1.43 2.2 1.02 2.74.78.08-.6.33-1.02.6-1.26-2.08-.24-4.27-1.04-4.27-4.6 0-1.02.37-1.85.97-2.5-.1-.24-.42-1.19.09-2.47 0 0 .79-.25 2.56.96A8.9 8.9 0 0 1 12 7.06a8.9 8.9 0 0 1 2.34.32c1.78-1.21 2.56-.96 2.56-.96.51 1.28.19 2.23.1 2.47.6.65.96 1.48.96 2.5 0 3.58-2.2 4.36-4.29 4.6.34.3.64.87.64 1.75v2.63c0 .25.17.54.65.45A9.3 9.3 0 0 0 12 2.7Z" />,
  }

  return <svg className="icon" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">{shapes[name]}</svg>
}

function Brand({ compact = false }) {
  return (
    <span className={`brand-lockup ${compact ? 'compact' : ''}`}>
      <img className="brand-symbol" src="/assets/credex-icon.png" alt="" />
      <strong>Credex</strong>
    </span>
  )
}

function PhonePreview({ className = '' }) {
  return (
    <div className={`device-shell ${className}`}>
      <div className="device-screen">
        <img src="/assets/credex-app-screenshot.jpg" alt="Credex 当前版本应用截图，展示 OpenCode 周、月配额与 DeepSeek 账户余额" />
      </div>
      <div className="device-highlight" />
    </div>
  )
}

function WidgetPreview() {
  return (
    <div className="widget-preview" role="img" aria-label="Credex 4×2 小组件，显示 SiliconFlow 账户余额与 Xiaomi MIMO Token Plan 使用比例">
      <div className="widget-service widget-service-primary">
        <div className="widget-label"><i /><span>SiliconFlow 账户余额</span></div>
        <strong>¥ 924.02</strong>
        <p>控制台已连接 · 含代金券</p>
      </div>
      <span className="widget-divider" />
      <div className="widget-service widget-service-secondary">
        <div className="widget-label"><i /><span>Xiaomi MIMO Token Plan</span></div>
        <strong>0.3%</strong>
        <div className="widget-progress"><i /></div>
        <p>Lite · 已用 10.4M / 4100M Credits</p>
      </div>
      <span className="widget-updated">最后更新 00:41</span>
    </div>
  )
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [serviceCount, setServiceCount] = useState(0)
  const heroVisualRef = useRef(null)
  const particleCanvasRef = useRef(null)

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) {
      setServiceCount(services.length)
      return undefined
    }

    const startTime = performance.now()
    let counterFrame = 0
    const animateCount = (now) => {
      const progress = Math.min((now - startTime) / 1000, 1)
      const easedProgress = 1 - Math.pow(1 - progress, 4)
      setServiceCount(Math.round(easedProgress * services.length))
      if (progress < 1) counterFrame = window.requestAnimationFrame(animateCount)
    }

    counterFrame = window.requestAnimationFrame(animateCount)
    return () => window.cancelAnimationFrame(counterFrame)
  }, [])

  useEffect(() => {
    const heroVisual = heroVisualRef.current
    const canvas = particleCanvasRef.current
    const context = canvas?.getContext('2d')
    const widgetStage = document.querySelector('.widget-stage')
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let scrollFrame = 0
    let heroPointerFrame = 0
    let stagePointerFrame = 0
    let particleFrame = 0
    let canvasWidth = 0
    let canvasHeight = 0
    let particles = []
    const pointer = { x: -1000, y: -1000 }

    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
      if (scrollFrame) return

      scrollFrame = window.requestAnimationFrame(() => {
        const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight
        const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0
        document.documentElement.style.setProperty('--page-progress', progress.toFixed(4))
        heroVisual?.style.setProperty('--scroll-shift', `${Math.min(window.scrollY * 0.14, 74)}px`)
        scrollFrame = 0
      })
    }

    window.addEventListener('scroll', handleScroll, { passive: true })

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible')
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: 0.12 })

    document.querySelectorAll('[data-reveal]').forEach((element, index) => {
      element.style.setProperty('--reveal-delay', `${Math.min(index % 7, 6) * 70}ms`)
      observer.observe(element)
    })

    const handleHeroPointer = (event) => {
      if (reduceMotion || !heroVisual || heroPointerFrame) return

      heroPointerFrame = window.requestAnimationFrame(() => {
        const bounds = heroVisual.getBoundingClientRect()
        const xRatio = (event.clientX - bounds.left) / bounds.width
        const yRatio = (event.clientY - bounds.top) / bounds.height
        setPointerCoordinates(heroVisual, event, '--pointer-x', '--pointer-y')
        heroVisual.style.setProperty('--device-x', `${((xRatio - 0.5) * 12).toFixed(1)}px`)
        heroVisual.style.setProperty('--device-y', `${((yRatio - 0.5) * 12).toFixed(1)}px`)
        heroVisual.style.setProperty('--device-tilt', `${((xRatio - 0.5) * 2.8).toFixed(2)}deg`)
        pointer.x = event.clientX - bounds.left
        pointer.y = event.clientY - bounds.top
        heroPointerFrame = 0
      })
    }

    const resetHeroPointer = () => {
      if (!heroVisual) return
      heroVisual.style.setProperty('--pointer-x', '50%')
      heroVisual.style.setProperty('--pointer-y', '50%')
      heroVisual.style.setProperty('--device-x', '0px')
      heroVisual.style.setProperty('--device-y', '0px')
      heroVisual.style.setProperty('--device-tilt', '0deg')
      pointer.x = -1000
      pointer.y = -1000
    }

    const handleStagePointer = (event) => {
      if (reduceMotion || !widgetStage || stagePointerFrame) return

      stagePointerFrame = window.requestAnimationFrame(() => {
        const bounds = widgetStage.getBoundingClientRect()
        const xRatio = (event.clientX - bounds.left) / bounds.width
        const yRatio = (event.clientY - bounds.top) / bounds.height
        setPointerCoordinates(widgetStage, event, '--stage-x', '--stage-y')
        widgetStage.style.setProperty('--widget-x', `${((xRatio - 0.5) * -14).toFixed(1)}px`)
        widgetStage.style.setProperty('--widget-y', `${((yRatio - 0.5) * -12).toFixed(1)}px`)
        widgetStage.style.setProperty('--widget-rotate-x', `${((yRatio - 0.5) * 3.2).toFixed(2)}deg`)
        widgetStage.style.setProperty('--widget-rotate-y', `${((xRatio - 0.5) * -4.2).toFixed(2)}deg`)
        stagePointerFrame = 0
      })
    }

    const resetStagePointer = () => {
      if (!widgetStage) return
      widgetStage.style.setProperty('--stage-x', '50%')
      widgetStage.style.setProperty('--stage-y', '50%')
      widgetStage.style.setProperty('--widget-x', '0px')
      widgetStage.style.setProperty('--widget-y', '0px')
      widgetStage.style.setProperty('--widget-rotate-x', '0deg')
      widgetStage.style.setProperty('--widget-rotate-y', '0deg')
    }

    const resizeCanvas = () => {
      if (!canvas || !context || !heroVisual) return
      const bounds = heroVisual.getBoundingClientRect()
      canvasWidth = bounds.width
      canvasHeight = bounds.height
      const scale = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.round(canvasWidth * scale)
      canvas.height = Math.round(canvasHeight * scale)
      context.setTransform(scale, 0, 0, scale, 0, 0)
      particles = Array.from({ length: canvasWidth < 600 ? 38 : 78 }, () => ({
        x: Math.random() * canvasWidth,
        y: Math.random() * canvasHeight,
        vx: (Math.random() - 0.5) * 0.24,
        vy: (Math.random() - 0.5) * 0.24,
        radius: Math.random() * 1.1 + 0.45,
        alpha: Math.random() * 0.4 + 0.18,
      }))
      if (reduceMotion) drawParticles(false)
    }

    const drawParticles = (animate) => {
      if (!context) return
      context.clearRect(0, 0, canvasWidth, canvasHeight)

      particles.forEach((particle, index) => {
        if (animate) {
          particle.x += particle.vx
          particle.y += particle.vy
          if (particle.x < 0 || particle.x > canvasWidth) particle.vx *= -1
          if (particle.y < 0 || particle.y > canvasHeight) particle.vy *= -1

          const dx = particle.x - pointer.x
          const dy = particle.y - pointer.y
          const pointerDistance = Math.hypot(dx, dy)
          if (pointerDistance < 150 && pointerDistance > 0) {
            const force = ((150 - pointerDistance) / 150) * 0.015
            particle.vx += (dx / pointerDistance) * force
            particle.vy += (dy / pointerDistance) * force
          }
          particle.vx = Math.max(-0.4, Math.min(0.4, particle.vx * 0.994))
          particle.vy = Math.max(-0.4, Math.min(0.4, particle.vy * 0.994))
        }

        for (let otherIndex = index + 1; otherIndex < particles.length; otherIndex += 1) {
          const other = particles[otherIndex]
          const distance = Math.hypot(particle.x - other.x, particle.y - other.y)
          if (distance < 108) {
            context.beginPath()
            context.moveTo(particle.x, particle.y)
            context.lineTo(other.x, other.y)
            context.strokeStyle = `rgba(185, 226, 164, ${(1 - distance / 108) * 0.16})`
            context.lineWidth = 0.65
            context.stroke()
          }
        }

        context.beginPath()
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2)
        context.fillStyle = `rgba(209, 255, 160, ${particle.alpha})`
        context.fill()
      })

      if (animate && !document.hidden) particleFrame = window.requestAnimationFrame(() => drawParticles(true))
    }

    const handleCanvasPointer = (event) => {
      const bounds = canvas?.getBoundingClientRect()
      if (!bounds) return
      pointer.x = event.clientX - bounds.left
      pointer.y = event.clientY - bounds.top
    }

    const handleCanvasLeave = () => {
      pointer.x = -1000
      pointer.y = -1000
    }

    const handleVisibilityChange = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(particleFrame)
      } else if (!reduceMotion) {
        drawParticles(true)
      }
    }

    const canvasResizeObserver = heroVisual ? new ResizeObserver(resizeCanvas) : null
    canvasResizeObserver?.observe(heroVisual)
    heroVisual?.addEventListener('pointermove', handleHeroPointer)
    heroVisual?.addEventListener('pointermove', handleCanvasPointer)
    heroVisual?.addEventListener('pointerleave', resetHeroPointer)
    heroVisual?.addEventListener('pointerleave', handleCanvasLeave)
    widgetStage?.addEventListener('pointermove', handleStagePointer)
    widgetStage?.addEventListener('pointerleave', resetStagePointer)
    document.addEventListener('visibilitychange', handleVisibilityChange)
    resizeCanvas()
    if (!reduceMotion) drawParticles(true)

    return () => {
      window.removeEventListener('scroll', handleScroll)
      heroVisual?.removeEventListener('pointermove', handleHeroPointer)
      heroVisual?.removeEventListener('pointermove', handleCanvasPointer)
      heroVisual?.removeEventListener('pointerleave', resetHeroPointer)
      heroVisual?.removeEventListener('pointerleave', handleCanvasLeave)
      widgetStage?.removeEventListener('pointermove', handleStagePointer)
      widgetStage?.removeEventListener('pointerleave', resetStagePointer)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.cancelAnimationFrame(scrollFrame)
      window.cancelAnimationFrame(heroPointerFrame)
      window.cancelAnimationFrame(stagePointerFrame)
      window.cancelAnimationFrame(particleFrame)
      canvasResizeObserver?.disconnect()
      observer.disconnect()
    }
  }, [])

  const closeMenu = () => setMenuOpen(false)

  return (
    <div className="site-shell">
      <div className="page-progress" aria-hidden="true" />
      <header className={`site-header ${scrolled ? 'scrolled' : ''}`}>
        <a className="brand-link" href="#top" aria-label="Credex 首页"><Brand compact /></a>
        <nav className={menuOpen ? 'open' : ''} aria-label="主导航">
          <a href="#product" onClick={closeMenu}>产品</a>
          <a href="#services" onClick={closeMenu}>支持服务</a>
          <a href="#widget" onClick={closeMenu}>小组件</a>
          <a href="#privacy" onClick={closeMenu}>隐私</a>
        </nav>
        <div className="header-actions">
          <a className="header-github" href={repoUrl} target="_blank" rel="noreferrer"><Icon name="github" size={17} /><span>GitHub</span></a>
          <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="切换导航菜单" aria-expanded={menuOpen}><i /><i /></button>
        </div>
      </header>

      <main id="top">
        <section className="hero section">
          <div className="hero-atmosphere" aria-hidden="true"><i /><i /><i /></div>
          <div className="hero-copy" data-reveal>
            <div className="eyebrow"><span className="eyebrow-dot" /> ANDROID · LOCAL FIRST</div>
            <h1><span className="headline-line"><span>AI 账户的</span></span><span className="headline-line headline-accent"><span>实时控制台。</span></span></h1>
            <p className="hero-description">把分散在不同平台的余额、订阅与配额，收进一个清晰、可靠、随时可见的状态中心。</p>
            <div className="hero-actions">
              <a className="button button-primary" href={releasesUrl} target="_blank" rel="noreferrer">下载 Credex <Icon name="arrow" size={17} /></a>
              <a className="button button-secondary" href="#product">探索产品 <span className="button-index">01</span></a>
            </div>
            <div className="hero-proof"><span><Icon name="check" size={15} /> 开源免费</span><span><Icon name="check" size={15} /> 本机加密</span><span><Icon name="check" size={15} /> Android 10+</span></div>
          </div>

          <div className="hero-visual" data-reveal ref={heroVisualRef}>
            <canvas className="hero-particles" ref={particleCanvasRef} aria-hidden="true" />
            <div className="visual-grid" aria-hidden="true" />
            <div className="orbit orbit-outer" aria-hidden="true" />
            <div className="orbit orbit-inner" aria-hidden="true" />
            <div className="device-backplate" />
            <PhonePreview className="hero-device" />
            <div className="floating-status">
              <span className="status-live"><i /> LIVE OVERVIEW</span>
              <div><strong className="service-counter">{String(serviceCount).padStart(2, '0')}</strong><span>服务已接入</span></div>
              <div className="status-spectrum"><i /><i /><i /><i /><i /><i /><i /><i /><i /></div>
            </div>
            <div className="visual-caption"><span>01 / 03</span><span>统一查看 · 即时掌握</span></div>
          </div>
          <a href="#services" className="hero-scroll"><span>向下探索</span><i /></a>
        </section>

        <section className="service-ribbon" id="services" aria-label="已支持的 AI 服务">
          <div className="ribbon-heading"><span>CONNECTED TO</span><i /></div>
          <div className="ribbon-list"><div className="ribbon-track">{services.concat(services).map((service, index) => <span key={`${service.name}-${index}`}><i />{service.name}</span>)}</div></div>
          <span className="ribbon-count">09 PROVIDERS</span>
        </section>

        <section className="product-section section" id="product">
          <div className="section-heading" data-reveal>
            <div><span className="section-index">01 — OVERVIEW</span><h2>少开几个后台。<br /><span>多一点心里有数。</span></h2></div>
            <p>Credex 只提取每天真正需要确认的信息。余额和配额不再散落在不同控制台之间。</p>
          </div>
          <div className="feature-grid">
            {features.map((feature, index) => (
              <article className="feature-card" key={feature.title} data-reveal onPointerMove={(event) => setPointerCoordinates(event.currentTarget, event, '--card-x', '--card-y')}>
                <div className="feature-top"><span className="feature-icon"><Icon name={feature.icon} size={21} /></span><span className="feature-index">0{index + 1}</span></div>
                <div><h3>{feature.title}</h3><p>{feature.body}</p></div>
                <span className="feature-line" />
              </article>
            ))}
          </div>
          <div className="product-showcase" data-reveal>
            <div className="showcase-copy">
              <span className="section-index">BUILT FOR A QUICK GLANCE</span>
              <h3>看见全局，<br />再决定下一步。</h3>
              <p>真实应用界面直接呈现服务状态，让每一次确认都更快、更从容。</p>
              <a className="text-link" href={repoUrl} target="_blank" rel="noreferrer">了解 Credex <Icon name="arrow" size={17} /></a>
            </div>
            <div className="showcase-device"><PhonePreview /></div>
            <span className="showcase-number">C / 01</span>
          </div>
        </section>

        <section className="widget-section" id="widget">
          <div className="widget-layout section">
            <div className="widget-copy" data-reveal>
              <span className="section-index">02 — AT A GLANCE</span>
              <h2>不打开应用，<br /><span>状态也在眼前。</span></h2>
              <p>把主服务和副服务放到桌面。余额、配额进度、连接状态与更新时间，抬眼就能确认。</p>
              <div className="widget-tags"><span><Icon name="grid" size={16} /> 4 × 2 桌面小组件</span><span><Icon name="sliders" size={16} /> 主副服务自选</span></div>
            </div>
            <div className="widget-stage" data-reveal>
              <div className="widget-stage-orb" />
              <div className="stage-label"><span>LIVE WIDGET / 04 × 02</span><i>FIG. 02</i></div>
              <div className="widget-card-motion"><WidgetPreview /></div>
              <div className="stage-foot"><span>REAL LAYOUT · WEB RENDERED</span><span>01:24:08 <i /></span></div>
            </div>
          </div>
        </section>

        <section className="providers-section section">
          <div className="providers-heading" data-reveal><span className="section-index">03 — YOUR SERVICES</span><h2>常用服务，<br /><span>已经准备就绪。</span></h2><p>从余额到周期配额，按平台能力展示你真正需要的信息。</p></div>
          <div className="provider-list" data-reveal>
            {services.map((service, index) => <div className="provider-row" key={service.name} style={{ '--row-index': index }}><span className="provider-number">{String(index + 1).padStart(2, '0')}</span><strong>{service.name}</strong><span className="provider-detail">{service.detail}</span><Icon name="arrow" size={16} /></div>)}
          </div>
        </section>

        <section className="privacy-section section" id="privacy">
          <div className="privacy-panel" data-reveal>
            <div className="privacy-symbol"><Icon name="shield" size={27} /></div>
            <div className="privacy-copy"><span className="section-index">PRIVATE BY DESIGN</span><h2>你的凭据，<br />留在你的设备里。</h2><p>登录会话、访问令牌与 API Key 使用 Android Keystore 加密存储。展示组件只读取整理后的余额、配额和状态。</p></div>
            <div className="privacy-stamp"><span>ON DEVICE</span><i /><strong>100%</strong><small>本机数据保护</small></div>
            <div className="privacy-foot"><span><i /> 无第三方云同步</span><span><i /> 最小化展示字段</span><span>ANDROID KEYSTORE</span></div>
          </div>
        </section>

        <section className="final-cta section" data-reveal>
          <div className="cta-glow" />
          <span className="section-index">A CLEARER WAY TO CHECK IN</span>
          <Brand />
          <h2>看清状态。<br /><span>然后继续创造。</span></h2>
          <p>Credex 是免费、开源的 Android 项目。</p>
          <a className="button button-light" href={releasesUrl} target="_blank" rel="noreferrer">即刻体验 <Icon name="arrow" size={17} /></a>
        </section>
      </main>

      <footer className="site-footer section"><a className="footer-brand" href="#top"><Brand compact /></a><span className="footer-description">AI 服务余额与配额中心</span><div className="footer-meta"><a href={repoUrl} target="_blank" rel="noreferrer">GitHub <Icon name="arrow" size={13} /></a><span>© {copyrightYear} Orynnx &amp; Nick Woluff. All Rights Reserved.</span></div></footer>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)
