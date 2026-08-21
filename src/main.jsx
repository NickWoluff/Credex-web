import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'

const rootPath = '/assets/'

const services = [
  { name: 'OpenAI Codex', detail: '5 小时 · 周配额', color: '#25b98a', mark: '◌' },
  { name: 'DeepSeek', detail: '账户余额', color: '#4d8dff', mark: '✦' },
  { name: 'SiliconFlow', detail: '账户余额', color: '#ff984d', mark: '◒' },
  { name: 'Xiaomi MIMO', detail: 'Token Plan', color: '#ef544f', mark: '◇' },
  { name: 'Kimi', detail: '5 小时 · 周配额', color: '#9b79ef', mark: '✳' },
  { name: 'GLM', detail: 'Coding Plan', color: '#222', mark: 'G' },
]

const surfaces = [
  {
    label: 'App',
    kicker: 'ONE QUIET HOME',
    title: '一个屏幕，所有状态。',
    body: '登录一次，把分散在不同平台的余额、窗口和更新时间收拢到一个清晰的主视图。',
    image: 'app-preview.png',
  },
  {
    label: 'Widget',
    kicker: 'AT A GLANCE',
    title: '抬眼就知道还剩多少。',
    body: '原生 Android 小组件支持紧凑与宽屏布局，主服务、副服务和刷新状态各就各位。',
    image: 'widget-preview-4x2.png',
  },
  {
    label: 'Rear display',
    kicker: 'AMBIENT MODE',
    title: '让背屏保持有用。',
    body: '在兼容设备的后屏上，配额和时间成为环境的一部分，不打断手头的工作。',
    image: 'design-preview-rear.png',
  },
]

function Logo({ small = false }) {
  return (
    <span className={`logo-mark ${small ? 'logo-mark-small' : ''}`} aria-hidden="true">
      <span />
    </span>
  )
}

function Arrow() {
  return <span className="arrow" aria-hidden="true">↗</span>
}

function App() {
  const [activeSurface, setActiveSurface] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    setMenuOpen(false)
  }

  return (
    <div className="site-shell">
      <header className={`site-header ${scrolled ? 'site-header-scrolled' : ''}`}>
        <button className="brand" onClick={() => scrollTo('top')} aria-label="回到顶部">
          <Logo small />
          <span>Credex</span>
        </button>
        <nav className={menuOpen ? 'nav-open' : ''}>
          <button onClick={() => scrollTo('product')}>产品</button>
          <button onClick={() => scrollTo('surfaces')}>显示面</button>
          <button onClick={() => scrollTo('privacy')}>隐私</button>
          <a href="https://github.com/NickWoluff/CodeX-Rate-on-Rear-Screen" target="_blank" rel="noreferrer">GitHub <Arrow /></a>
        </nav>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? '关闭菜单' : '打开菜单'}>
          <span /><span />
        </button>
      </header>

      <main id="top">
        <section className="hero section-pad">
          <div className="hero-copy reveal">
            <p className="eyebrow"><span className="eyebrow-dot" /> QUOTA COMPANION · 0.12</p>
            <h1>Your AI usage,<br /><em>quietly in view.</em></h1>
            <p className="hero-lede">把每个服务的余额与配额，放到一个更清楚、更安静的地方。Credex 是你的 AI 使用状态伴侣。</p>
            <div className="hero-actions">
              <button className="button button-dark" onClick={() => scrollTo('product')}>了解 Credex <Arrow /></button>
              <a className="text-link" href="https://github.com/NickWoluff/CodeX-Rate-on-Rear-Screen" target="_blank" rel="noreferrer">探索开源项目 <Arrow /></a>
            </div>
          </div>
          <div className="hero-art reveal reveal-delay">
            <div className="hero-orbit orbit-one" />
            <div className="hero-orbit orbit-two" />
            <div className="hero-orbit orbit-three" />
            <div className="hero-core">
              <div className="hero-core-glow" />
              <img src={`${rootPath}app-icon.png`} alt="Credex 彩色配额环图标" />
            </div>
            <div className="hero-float hero-float-top"><span className="status-dot status-green" /> LIVE SYNC <strong>22:08</strong></div>
            <div className="hero-float hero-float-bottom"><small>WEEKLY REMAINING</small><strong>64%</strong><span className="mini-progress"><i /></span></div>
          </div>
          <div className="hero-foot reveal">
            <span>OpenAI · DeepSeek · Kimi · GLM · and more</span>
            <span className="hero-foot-right">Built for Android <Arrow /></span>
          </div>
        </section>

        <section id="product" className="intro section-pad">
          <div className="section-heading reveal">
            <p className="eyebrow">ONE VIEW, LESS NOISE</p>
            <h2>你不需要记住<br /><span>每一个控制台。</span></h2>
          </div>
          <div className="intro-grid">
            <div className="intro-statement reveal">
              <p>Credex 读取你已授权账户的展示数据，整理成你真正关心的数字：现在用了多少，什么时候重置，以及上次更新是否成功。</p>
              <div className="rule" />
              <div className="stat-row"><strong>09</strong><span>个可连接的服务品牌</span></div>
              <div className="stat-row"><strong>03</strong><span>种为不同屏幕设计的显示面</span></div>
              <div className="stat-row"><strong>01</strong><span>个专注的使用状态</span></div>
            </div>
            <div className="app-preview-frame reveal reveal-delay">
              <div className="frame-top"><span>Credex</span><span>Dashboard <i className="frame-dot" /></span></div>
              <img src={`${rootPath}app-preview.png`} alt="Credex Android 应用登录、配额和设置界面预览" />
            </div>
          </div>
        </section>

        <section id="surfaces" className="surfaces section-pad">
          <div className="section-heading split-heading reveal">
            <div><p className="eyebrow">DESIGNED FOR THE MOMENT</p><h2>同一份数据，<br /><span>在每个地方都成立。</span></h2></div>
            <p className="section-note">不同屏幕，不同节奏。Credex 为每一种查看方式保留清晰的层次，而不是简单缩放同一张卡片。</p>
          </div>
          <div className="surface-switcher reveal">
            {surfaces.map((surface, index) => <button key={surface.label} className={activeSurface === index ? 'active' : ''} onClick={() => setActiveSurface(index)}>{surface.label}</button>)}
          </div>
          <div className="surface-stage">
            <div className="surface-copy reveal" key={`copy-${activeSurface}`}>
              <p className="eyebrow">{surfaces[activeSurface].kicker}</p>
              <h3>{surfaces[activeSurface].title}</h3>
              <p>{surfaces[activeSurface].body}</p>
              <span className="surface-index">0{activeSurface + 1} <i /> 03</span>
            </div>
            <div className={`surface-visual surface-${activeSurface} reveal reveal-delay`} key={`visual-${activeSurface}`}>
              <img src={`${rootPath}${surfaces[activeSurface].image}`} alt={`${surfaces[activeSurface].label} 产品预览`} />
              <div className="visual-caption"><span>Credex / {surfaces[activeSurface].label}</span><span>LIVE DATA <i className="status-dot status-green" /></span></div>
            </div>
          </div>
        </section>

        <section className="services section-pad">
          <div className="section-heading centered reveal"><p className="eyebrow">YOUR SERVICES, TOGETHER</p><h2>少一点切换。<br /><span>多一点专注。</span></h2></div>
          <div className="service-cloud reveal">
            {services.map((service, index) => <div className="service-chip" key={service.name} style={{ '--service-color': service.color, '--chip-delay': `${index * 60}ms` }}><span className="service-mark">{service.mark}</span><span><strong>{service.name}</strong><small>{service.detail}</small></span><Arrow /></div>)}
          </div>
          <p className="services-foot reveal">支持自定义接口。服务可独立启用、排序和配置显示位置。</p>
        </section>

        <section id="privacy" className="privacy section-pad">
          <div className="privacy-panel reveal">
            <div className="privacy-lock"><span>✦</span></div>
            <div><p className="eyebrow">QUIETLY SECURE</p><h2>你的凭据，<br />只留在你的设备上。</h2><p>登录会话、访问令牌和 API Key 使用 Android Keystore 加密保存。展示面只会看到经过整理的余额、配额与状态。</p><a href="https://github.com/NickWoluff/CodeX-Rate-on-Rear-Screen" target="_blank" rel="noreferrer">阅读项目说明 <Arrow /></a></div>
            <div className="privacy-mark">CRED<br />EX<span>·</span></div>
          </div>
        </section>

        <section className="closing section-pad reveal">
          <p className="eyebrow">MAKE ROOM FOR THE WORK</p>
          <h2>知道状态，<br /><em>然后继续创造。</em></h2>
          <a className="button button-dark" href="https://github.com/NickWoluff/CodeX-Rate-on-Rear-Screen" target="_blank" rel="noreferrer">在 GitHub 查看 Credex <Arrow /></a>
        </section>
      </main>

      <footer className="site-footer section-pad"><div className="footer-brand"><Logo small /><span>Credex</span></div><span>AI usage, quietly in view.</span><span>© 2026 Credex · Open source under GPL-3.0</span></footer>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)
