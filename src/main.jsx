import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'

const repoUrl = 'https://github.com/NickWoluff/Credex'
const releasesUrl = 'https://github.com/NickWoluff/Credex/releases'
const currentYear = new Date().getFullYear()
const copyrightYear = currentYear > 2026 ? `2026-${currentYear}` : '2026'

const services = [
  { name: 'OpenAI Codex', meta: '5 小时 · 周配额', glyph: 'OA', tone: 'black' },
  { name: 'DeepSeek', meta: '账户余额', glyph: 'DS', tone: 'blue' },
  { name: 'SiliconFlow', meta: '账户余额', glyph: 'SF', tone: 'violet' },
  { name: 'Xiaomi MIMO', meta: '余额 · Token Plan', glyph: 'MI', tone: 'orange' },
  { name: '火山引擎', meta: '余额 · Coding · Agent', glyph: '火', tone: 'red' },
  { name: 'OpenCode', meta: 'Zen · Go', glyph: 'OC', tone: 'dark' },
  { name: 'Kimi', meta: '余额 · Coding Plan', glyph: 'K', tone: 'moon' },
  { name: 'GLM', meta: '余额 · Coding Plan', glyph: 'GL', tone: 'cyan' },
  { name: '自定义接口', meta: '标准余额接口', glyph: '+', tone: 'gray' },
]

const featureCards = [
  { number: '01', title: '状态统一', body: '余额、Token Plan、Coding Plan 与时间窗口配额，在同一个信息层级中清晰呈现。' },
  { number: '02', title: '自由排序', body: '只保留你真正使用的服务，拖拽调整顺序，并为不同位置独立选择展示内容。' },
  { number: '03', title: '持续同步', body: '系统后台任务按节奏更新；请求失败时保留最近一次成功数据，不让信息突然消失。' },
]

function Icon({ name, size = 20 }) {
  const paths = {
    arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
    github: <path d="M12 2.7a9.3 9.3 0 0 0-2.94 18.12c.47.09.64-.2.64-.45v-1.8c-2.6.57-3.15-1.1-3.15-1.1-.43-1.08-1.04-1.37-1.04-1.37-.85-.58.06-.57.06-.57.94.07 1.44.97 1.44.97.84 1.43 2.2 1.02 2.74.78.08-.6.33-1.02.6-1.26-2.08-.24-4.27-1.04-4.27-4.6 0-1.02.37-1.85.97-2.5-.1-.24-.42-1.19.09-2.47 0 0 .79-.25 2.56.96A8.9 8.9 0 0 1 12 7.06a8.9 8.9 0 0 1 2.34.32c1.78-1.21 2.56-.96 2.56-.96.51 1.28.19 2.23.1 2.47.6.65.96 1.48.96 2.5 0 3.58-2.2 4.36-4.29 4.6.34.3.64.87.64 1.75v2.63c0 .25.17.54.65.45A9.3 9.3 0 0 0 12 2.7Z" />,
    lock: <><rect x="5" y="10" width="14" height="11" rx="3" /><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" /></>,
    refresh: <><path d="M20 7v5h-5" /><path d="M19 12a7 7 0 1 0-1.6 5" /></>,
    plus: <path d="M12 5v14M5 12h14" />,
    sliders: <><path d="M4 7h10M18 7h2M4 17h2M10 17h10" /><circle cx="16" cy="7" r="2" /><circle cx="8" cy="17" r="2" /></>,
    widget: <><rect x="3" y="3" width="18" height="18" rx="5" /><path d="M12 3v18M3 12h18" /></>,
    shield: <path d="M12 3 5 6v5c0 4.5 2.9 8.3 7 10 4.1-1.7 7-5.5 7-10V6l-7-3Z" />,
    check: <path d="m6 12 4 4 8-8" />,
  }
  return <svg className="icon" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">{paths[name]}</svg>
}

function Brand({ compact = false }) {
  return (
    <span className={`brand-lockup ${compact ? 'compact' : ''}`}>
      <img className="brand-symbol" src="/assets/credex-icon.png" alt="" aria-hidden="true" />
      <strong>Credex</strong>
    </span>
  )
}

function PhoneDemo({ className = '' }) {
  return (
    <div className={`phone real-phone ${className}`}>
      <div className="phone-frame">
        <img src="/assets/credex-app-screenshot.png" alt="Credex 应用真实视图，展示 SiliconFlow、Xiaomi MIMO 与 DeepSeek 服务状态" />
      </div>
    </div>
  )
}

function WidgetVisual({ compact = false }) {
  return (
    <div className={`widget-render ${compact ? 'compact' : ''}`} role="img" aria-label="Credex 4×2 小组件，左侧显示 SiliconFlow 余额，右侧显示 Xiaomi MIMO Token Plan 配额">
      <section className="widget-render-service primary-service">
        <div className="widget-render-label"><i /> <span>SiliconFlow 账户余额</span></div>
        <strong>¥ 924.02</strong>
        <p>控制台已连接 · 含代金券 · 00:41</p>
      </section>
      <div className="widget-render-divider" />
      <section className="widget-render-service secondary-service">
        <div className="widget-render-label"><i /> <span>Xiaomi MIMO Token Plan</span></div>
        <strong>0.3%</strong>
        <div className="widget-render-progress"><i /></div>
        <p>Lite · 已用 10.4M/4100M Credits</p>
      </section>
      <div className="widget-render-updated">最后更新 00:41</div>
    </div>
  )
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24)
    window.addEventListener('scroll', handleScroll, { passive: true })
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add('visible')), { threshold: 0.12 })
    document.querySelectorAll('[data-reveal]').forEach((el) => observer.observe(el))
    if (window.location.hash) {
      window.setTimeout(() => document.querySelector(window.location.hash)?.scrollIntoView(), 80)
    }
    return () => { window.removeEventListener('scroll', handleScroll); observer.disconnect() }
  }, [])

  const goTo = (id) => { document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }); setMenuOpen(false) }

  return (
    <div className="page-shell">
      <header className={scrolled ? 'scrolled' : ''}>
        <button className="brand-button" onClick={() => goTo('top')} aria-label="返回顶部"><Brand compact /></button>
        <nav className={menuOpen ? 'open' : ''}><button onClick={() => goTo('overview')}>产品</button><button onClick={() => goTo('experience')}>体验</button><button onClick={() => goTo('widgets')}>小组件</button><button onClick={() => goTo('privacy')}>隐私</button></nav>
        <div className="header-actions"><a className="github-link" href={repoUrl} target="_blank" rel="noreferrer"><Icon name="github" size={18} /><span>GitHub</span></a><button className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="切换菜单"><span /><span /></button></div>
      </header>

      <main id="top">
        <section className="hero section">
          <div className="hero-glow glow-one" /><div className="hero-glow glow-two" />
          <div className="hero-copy" data-reveal><div className="pill"><span>Credex 1.0</span><i /> Android 10+</div><h1><span>所有 AI 余额</span><br className="mobile-break" /><span>与配额，</span><br /><em>一处掌握。</em></h1><p>把分散在不同平台的余额、Coding Plan 与时间窗口，整理成一个安静、准确、随时可见的状态中心。</p><div className="hero-actions"><a className="primary-button" href={repoUrl} target="_blank" rel="noreferrer">在 GitHub 获取 <Icon name="arrow" size={17} /></a><button className="secondary-button" onClick={() => goTo('overview')}>查看产品</button></div><div className="hero-meta"><span><Icon name="check" size={15} /> 开源</span><span><Icon name="check" size={15} /> 本机加密</span><span><Icon name="check" size={15} /> 无云端账户</span></div></div>
          <div className="hero-product" data-reveal><div className="hero-phone-wrap"><PhoneDemo /></div><div className="floating-widget"><WidgetVisual compact /></div><div className="floating-note"><span>9</span><small>个服务品牌<br />已支持</small></div></div>
        </section>

        <section className="service-marquee" aria-label="支持的平台"><div>{services.concat(services).map((service, index) => <span key={`${service.name}-${index}`}><i className={`service-glyph ${service.tone}`}>{service.glyph}</i>{service.name}</span>)}</div></section>

        <section id="overview" className="overview section"><div className="section-intro" data-reveal><p className="kicker">Designed around clarity</p><h2>不是更多仪表盘。<br />是更少的分心。</h2><p>Credex 不试图替代服务商控制台。它只提取每天真正需要确认的信息，并让状态在恰当的位置出现。</p></div><div className="feature-grid">{featureCards.map((feature) => <article key={feature.number} data-reveal><span>{feature.number}</span><h3>{feature.title}</h3><p>{feature.body}</p></article>)}</div></section>

        <section id="experience" className="experience section"><div className="experience-heading" data-reveal><div><p className="kicker">Real interface, no mockup</p><h2>真实视图，<br />就是最好的介绍。</h2></div><p className="experience-note">页面中的应用画面来自当前版本真实截图，不使用概念稿或旧版渲染。</p></div><div className="experience-stage" data-reveal><div className="experience-copy"><span className="experience-number">01</span><h3>Miuix 视图</h3><p>服务名称、连接地址、余额或配额、更新时间与连接状态按真实层级呈现。宽松留白与悬浮导航让信息更容易扫读。</p><ul>{['真实服务数据层级', 'Material 3 与 Miuix 可选', '明暗主题与动态取色'].map((item) => <li key={item}><Icon name="check" size={16} />{item}</li>)}</ul></div><div className="experience-visual real-screenshot-visual"><PhoneDemo /></div></div></section>

        <section className="platforms section"><div className="platforms-heading" data-reveal><p className="kicker">Connected, your way</p><h2>常用服务，已经就位。</h2><p>从网页登录、设备授权到 API Key，每种连接方式都按平台能力独立适配。</p></div><div className="platform-grid">{services.map((service) => <article key={service.name} data-reveal><i className={`service-glyph ${service.tone}`}>{service.glyph}</i><div><strong>{service.name}</strong><small>{service.meta}</small></div><Icon name="check" size={17} /></article>)}</div></section>

        <section id="widgets" className="widgets section"><div className="widgets-copy" data-reveal><p className="kicker">Rendered from the real layout</p><h2>不打开应用，<br />也能知道状态。</h2><p>实际 4×2 小组件可同时显示主服务与副服务，保留余额、配额进度、连接状态和最后更新时间。</p><div className="widget-points"><span><Icon name="widget" size={18} />按实际布局重绘</span><span><Icon name="sliders" size={18} />主副服务配置</span><span><Icon name="refresh" size={18} />更新时间可见</span></div></div><div className="widget-canvas actual-widget-canvas" data-reveal><span className="actual-caption">4×2 · WEB RENDERED</span><WidgetVisual /></div></section>

        <section id="privacy" className="privacy section"><div className="privacy-card" data-reveal><div className="privacy-icon"><Icon name="shield" size={31} /></div><div><p className="kicker">Private by design</p><h2>凭据留在设备里。<br />这不是一句口号。</h2><p>登录会话、访问令牌与 API Key 使用 Android Keystore 加密存储。小组件与展示 Provider 只接触整理后的余额、配额和状态字段。</p></div><div className="privacy-list"><span><Icon name="lock" size={18} />Android Keystore</span><span><Icon name="shield" size={18} />最小展示字段</span><span><Icon name="check" size={18} />无第三方云同步</span></div></div></section>

        <section className="cta section" data-reveal><Brand /><h2>看清状态，<br />然后继续创造。</h2><p>Credex 是免费软件，也是开源的 Android 项目。</p><a className="primary-button light" href={releasesUrl} target="_blank" rel="noreferrer">即刻体验 <Icon name="arrow" size={17} /></a></section>
      </main>

      <footer className="section"><Brand compact /><p>AI 服务余额与配额中心</p><div><a href={repoUrl} target="_blank" rel="noreferrer">GitHub</a><span>© {copyrightYear} Orynnx &amp; Nick Woluff. All Rights Reserved.</span></div></footer>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)
