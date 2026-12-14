import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Icon } from './Icons'
import { ProductFilm } from './ProductFilm'
import { appIcon, releasesUrl, repoUrl, services } from './product'
import './styles.css'

const filters = [
  { id: 'all', label: '全部' },
  { id: 'balance', label: '账户余额' },
  { id: 'quota', label: '套餐与配额' },
]

function Brand() {
  return (
    <a className="brand" href="#top">
      <img src={appIcon} alt="" width="38" height="38" />
      <span>Credex</span>
    </a>
  )
}

function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  return (
    <header className="site-header" onKeyDown={(event) => {
      if (event.key === 'Escape' && menuOpen) {
        closeMenu()
        event.currentTarget.querySelector('.menu-toggle').focus()
      }
    }}>
      <div className="site-header-inner shell">
        <Brand />
        <nav id="main-navigation" className={menuOpen ? 'nav-open' : ''} aria-label="主导航">
          <a href="#product" onClick={closeMenu}>产品演示</a>
          <a href="#widget" onClick={closeMenu}>桌面小部件</a>
          <a href="#services" onClick={closeMenu}>支持服务</a>
          <a href="#privacy" onClick={closeMenu}>隐私</a>
        </nav>
        <div className="header-actions">
          <a className="header-download" href={releasesUrl} target="_blank" rel="noreferrer">
            下载 <Icon name="diagonal" size={14} />
          </a>
          <button
            type="button"
            className="menu-toggle"
            aria-label={menuOpen ? '关闭导航菜单' : '打开导航菜单'}
            aria-expanded={menuOpen}
            aria-controls="main-navigation"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <Icon name={menuOpen ? 'close' : 'menu'} size={23} />
          </button>
        </div>
      </div>
    </header>
  )
}

function ServiceDirectory() {
  const [filter, setFilter] = useState('all')
  const visibleServices = services.filter((service) => filter === 'all' || service.types.includes(filter))

  return (
    <section id="services" className="directory section-space shell" aria-labelledby="directory-heading">
      <div className="directory-heading">
        <div>
          <p className="section-label"><i className="section-dot blue" /> 支持服务</p>
          <h2 id="directory-heading">常用服务，<br />集中查看。</h2>
        </div>
        <p>从账户余额到 Coding Plan 和时间窗口配额，每个平台都按实际支持的方式展示。中转站也可以通过自定义接口接入。</p>
      </div>
      <div className="directory-toolbar">
        <div className="filters" role="group" aria-label="按服务类型筛选">
          {filters.map(({ id, label }) => (
            <button type="button" key={id} aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>
          ))}
        </div>
        <span className="result-count" aria-live="polite">{visibleServices.length} 项服务</span>
      </div>
      <ul className="services-grid" key={filter}>
        {visibleServices.map(({ id, name, detail }, index) => (
          <li className="service" key={id} style={{ '--item-index': index }}>
            <span className="service-symbol">
              {id === 'custom'
                ? <Icon name="plug" size={26} />
                : <img src={'/assets/providers/' + id + '.png'} alt="" width="30" height="30" loading="lazy" />}
            </span>
            <div><h3>{name}</h3><p>{detail}</p></div>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Privacy() {
  return (
    <section id="privacy" className="privacy-section shell" aria-labelledby="privacy-heading">
      <div className="privacy-panel">
        <div className="privacy-copy">
          <p className="section-label"><i className="section-dot green" /> 本机存储</p>
          <h2 id="privacy-heading">凭据留在<br />你的设备里。</h2>
          <p>登录会话和 API Key 通过 Android Keystore 在本机加密存储。桌面小部件只读取用于展示的余额、配额和状态。刷新失败时，仍可查看上一次成功获取的数据。</p>
        </div>
        <div className="privacy-diagram" aria-hidden="true">
          <div className="privacy-platform"><Icon name="phone" size={24} /><span>Android 设备</span></div>
          <div className="vault">
            <span className="vault-lock"><Icon name="lock" size={30} /></span>
            <div><strong>Android Keystore</strong><span>加密存储</span></div>
          </div>
          <div className="privacy-output">
            <Icon name="widget" size={22} />
            <div><strong>桌面小部件</strong><span>余额与配额</span></div>
          </div>
        </div>
      </div>
    </section>
  )
}

function App() {
  const currentYear = new Date().getFullYear()
  const copyrightYear = currentYear > 2026 ? '2026-' + currentYear : '2026'

  return (
    <div id="top">
      <a className="skip-link" href="#product">跳到产品介绍</a>
      <Header />
      <main>
        <ProductFilm />
        <ServiceDirectory />
        <Privacy />
        <section className="download-section shell" aria-labelledby="download-heading">
          <div className="download-panel">
            <div className="download-copy">
              <img src={appIcon} alt="" width="52" height="52" />
              <h2 id="download-heading">把 AI 用量放到手边。</h2>
              <p>Credex 是免费、开源的 Android 项目。</p>
              <a className="button button-light" href={releasesUrl} target="_blank" rel="noreferrer">
                即刻体验 <Icon name="diagonal" />
              </a>
            </div>
            <div className="download-art" aria-hidden="true" />
          </div>
        </section>
      </main>
      <footer className="site-footer shell">
        <Brand />
        <span className="copyright">© {copyrightYear} Orynnx &amp; Nick Woluff. All Rights Reserved.</span>
        <a href={repoUrl} target="_blank" rel="noreferrer" className="repo-link">
          <Icon name="github" size={18} /> GitHub <Icon name="diagonal" size={13} />
        </a>
      </footer>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)
