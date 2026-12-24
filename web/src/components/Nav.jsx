import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Menu from './Menu.jsx'

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [menuOpen])

  return (
    <>
      <header className={'nav' + (scrolled ? ' scrolled' : '')} id="nav">
        <div className="nav__inner">
          <Link to="/" className="brand" aria-label="대신고 축제 홈">
            <span className="brand__mark" aria-hidden="true" />
            <span className="brand__name"><b>DAESHIN</b><span>FEST 2026</span></span>
          </Link>
          <nav className="nav__links" aria-label="primary">
            <Link to="/#program">프로그램</Link>
            <Link to="/#cards">이벤트</Link>
            <Link to="/vote">투표</Link>
            <Link to="/map">지도</Link>
            <Link to="/gallery">갤러리</Link>
            <Link to="/stats">통계</Link>
          </nav>
          <div className="nav__cta">
            <span className="badge-date"><span className="dot" />10.16-17, 2026</span>
            <button
              className="menu-btn"
              aria-label="메뉴 열기"
              aria-expanded={menuOpen}
              aria-controls="menuOverlay"
              onClick={() => setMenuOpen(true)}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <line className="line" x1="4" y1="7" x2="20" y2="7" />
                <line className="line" x1="4" y1="12" x2="20" y2="12" />
                <line className="line" x1="4" y1="17" x2="20" y2="17" />
              </svg>
            </button>
          </div>
        </div>
      </header>
      <Menu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  )
}
