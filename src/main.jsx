import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'

const repoUrl = 'https://github.com/NickWoluff/Credex'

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
      <span className="brand-symbol" aria-hidden="true"><i className="arc arc-red" /><i className="arc arc-blue" /><i className="arc arc-green" /><i className="arc arc-yellow" /></span>
      <strong>Credex</strong>
    </span>
  )
}

function QuotaCard({ label, value, detail, progress, color = 'blue', compact = false }) {
  return (
    <article className={`quota-card ${compact ? 'compact' : ''}`}>
      <div className="quota-head"><span><i className={`live-dot ${color}`} />{label}</span><small>已连接</small></div>
      <strong className="quota-value">{value}</strong>
      <div className="quota-track"><i style={{ width: `${progress}%` }} className={color} /></div>
      <p>{detail}</p>
    </article>
  )
}

function PhoneDemo({ styleMode = 'material' }) {
  return (
    <div className={`phone ${styleMode}`}>
      <div className="phone-frame">
        <div className="statusbar"><span>9:41</span><span className="status-icons">● ◒</span></div>
        <div className="phone-topbar"><div><small>GOOD MORNING</small><h3>Credex</h3></div><button aria-label="添加服务"><Icon name="plus" size={18} /></button></div>
        <div className="phone-content">
          <QuotaCard label="OpenAI Codex · Weekly" value="64%" progress={64} detail="周日 09:00 重置" color="blue" />
          <div className="two-up"><QuotaCard label="GLM · Coding" value="82%" progress={82} detail="5 小时窗口" color="violet" compact /><article className="balance-card"><div className="quota-head"><span><i className="live-dot green" />DeepSeek</span></div><strong>¥ 42.80</strong><p>账户余额</p></article></div>
          <div className="sync-row"><span><Icon name="refresh" size={14} /> 已是最新</span><small>刚刚</small></div>
        </div>
        <div className="phone-nav"><span className="active"><i>◫</i>概览</span><span><i>◇</i>小组件</span><span><i>⚙</i>设置</span></div>
      </div>
    </div>
  )
}

function WidgetDemo({ wide = false }) {
  return (
    <div className={`widget-demo ${wide ? 'wide' : ''}`}>
      <div className="widget-top"><span><i className="live-dot green" />{wide ? 'OPENAI CODEX' : 'WEEKLY'}</span><Icon name="refresh" size={16} /></div>
      {wide ? <div className="widget-columns"><div><small>WEEKLY</small><strong>64%</strong><div className="widget-track"><i style={{ width: '64%' }} /></div><p>周日 09:00 重置</p></div><div><small>5 HOURS</small><strong>82%</strong><div className="widget-track"><i style={{ width: '82%' }} /></div><p>2 小时后重置</p></div></div> : <><strong className="widget-value">64%</strong><div className="widget-track"><i style={{ width: '64%' }} /></div><p>周日 09:00 重置</p></>}
      <div className="widget-foot"><span><i className="live-dot green" />已是最新</span><small>22:00</small></div>
    </div>
  )
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [styleMode, setStyleMode] = useState('material')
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
          <div className="hero-product" data-reveal><div className="hero-phone-wrap"><PhoneDemo /></div><div className="floating-widget"><WidgetDemo wide /></div><div className="floating-note"><span>9</span><small>个服务品牌<br />已支持</small></div></div>
        </section>

        <section className="service-marquee" aria-label="支持的平台"><div>{services.concat(services).map((service, index) => <span key={`${service.name}-${index}`}><i className={`service-glyph ${service.tone}`}>{service.glyph}</i>{service.name}</span>)}</div></section>

        <section id="overview" className="overview section"><div className="section-intro" data-reveal><p className="kicker">Designed around clarity</p><h2>不是更多仪表盘。<br />是更少的分心。</h2><p>Credex 不试图替代服务商控制台。它只提取每天真正需要确认的信息，并让状态在恰当的位置出现。</p></div><div className="feature-grid">{featureCards.map((feature) => <article key={feature.number} data-reveal><span>{feature.number}</span><h3>{feature.title}</h3><p>{feature.body}</p></article>)}</div></section>

        <section id="experience" className="experience section"><div className="experience-heading" data-reveal><div><p className="kicker">Two native languages</p><h2>选择属于你的<br />Android 体验。</h2></div><div className="mode-switch" role="group" aria-label="界面风格"><button className={styleMode === 'material' ? 'active' : ''} onClick={() => setStyleMode('material')}>Material</button><button className={styleMode === 'miuix' ? 'active' : ''} onClick={() => setStyleMode('miuix')}>Miuix</button></div></div><div className={`experience-stage ${styleMode}`} data-reveal><div className="experience-copy"><span className="experience-number">{styleMode === 'material' ? '01' : '02'}</span><h3>{styleMode === 'material' ? 'Material 3' : 'Miuix'}</h3><p>{styleMode === 'material' ? '遵循系统动态取色，也可以从预设强调色与调色板中选择。熟悉、开放，并与 Android 自然融合。' : '为小米设备提供原生感更强的布局、动效与可选模糊效果。轻盈、直接，保持系统一致性。'}</p><ul>{(styleMode === 'material' ? ['动态取色', '明暗主题', '多种调色板风格'] : ['原生 Miuix 组件', '可选高斯模糊', '悬浮导航体验']).map((item) => <li key={item}><Icon name="check" size={16} />{item}</li>)}</ul></div><div className="experience-visual"><PhoneDemo styleMode={styleMode} /></div></div></section>

        <section className="platforms section"><div className="platforms-heading" data-reveal><p className="kicker">Connected, your way</p><h2>常用服务，已经就位。</h2><p>从网页登录、设备授权到 API Key，每种连接方式都按平台能力独立适配。</p></div><div className="platform-grid">{services.map((service) => <article key={service.name} data-reveal><i className={`service-glyph ${service.tone}`}>{service.glyph}</i><div><strong>{service.name}</strong><small>{service.meta}</small></div><Icon name="check" size={17} /></article>)}</div></section>

        <section id="widgets" className="widgets section"><div className="widgets-copy" data-reveal><p className="kicker">At a glance</p><h2>不打开应用，<br />也能知道状态。</h2><p>原生 2×2 与 4×2 桌面小组件，支持主服务、副服务、Token 数值折叠、高度与垂直偏移调整。</p><div className="widget-points"><span><Icon name="widget" size={18} />两种尺寸</span><span><Icon name="sliders" size={18} />独立配置</span><span><Icon name="refresh" size={18} />一键刷新</span></div></div><div className="widget-canvas" data-reveal><div className="wallpaper-orb orb-a" /><div className="wallpaper-orb orb-b" /><div className="widget-small-wrap"><WidgetDemo /></div><div className="widget-wide-wrap"><WidgetDemo wide /></div></div></section>

        <section id="privacy" className="privacy section"><div className="privacy-card" data-reveal><div className="privacy-icon"><Icon name="shield" size={31} /></div><div><p className="kicker">Private by design</p><h2>凭据留在设备里。<br />这不是一句口号。</h2><p>登录会话、访问令牌与 API Key 使用 Android Keystore 加密存储。小组件与展示 Provider 只接触整理后的余额、配额和状态字段。</p></div><div className="privacy-list"><span><Icon name="lock" size={18} />Android Keystore</span><span><Icon name="shield" size={18} />最小展示字段</span><span><Icon name="check" size={18} />无第三方云同步</span></div></div></section>

        <section className="cta section" data-reveal><Brand /><h2>看清状态，<br />然后继续创造。</h2><p>Credex 是自由、开源的 Android 项目。</p><a className="primary-button light" href={repoUrl} target="_blank" rel="noreferrer"><Icon name="github" size={19} /> 查看源代码 <Icon name="arrow" size={17} /></a></section>
      </main>

      <footer className="section"><Brand compact /><p>AI 服务余额与配额中心</p><div><a href={repoUrl} target="_blank" rel="noreferrer">GitHub</a><span>GPL-3.0</span><span>© 2026 Credex</span></div></footer>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)
