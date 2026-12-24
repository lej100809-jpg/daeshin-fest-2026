import { Link } from 'react-router-dom'

export default function Menu({ open, onClose }) {
  return (
    <div
      className={'menu-overlay' + (open ? ' open' : '')}
      role="dialog"
      aria-modal="true"
      aria-label="사이트 메뉴"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="menu-panel">
        <button className="menu-panel__close" aria-label="메뉴 닫기" onClick={onClose}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="6" y1="6" x2="18" y2="18" /><line x1="18" y1="6" x2="6" y2="18" />
          </svg>
        </button>
        <div className="menu-panel__label">Festival Menu</div>
        <ul className="menu-list">
          <li><Link to="/" onClick={onClose}><span className="idx">01</span>홈</Link></li>
          <li><Link to="/#manifesto" onClick={onClose}><span className="idx">02</span>축제 소개</Link></li>
          <li><Link to="/#cards" onClick={onClose}><span className="idx">03</span>이벤트</Link></li>
          <li><Link to="/vote" onClick={onClose}><span className="idx">04</span>가요제 투표</Link></li>
          <li><Link to="/map" onClick={onClose}><span className="idx">05</span>부스 지도</Link></li>
          <li><Link to="/gallery" onClick={onClose}><span className="idx">06</span>사진 갤러리</Link></li>
          <li><Link to="/stats" onClick={onClose}><span className="idx">07</span>클릭 통계</Link></li>
          <li><Link to="/admin" onClick={onClose}><span className="idx">08</span>관리자</Link></li>
        </ul>
        <div className="menu-foot">대전대신고등학교 학생회 주최<br />2026.10.16(금) ~ 17(토), 대전광역시 서구</div>
      </div>
    </div>
  )
}
