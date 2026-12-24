import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="footer" id="footer">
      <div className="footer__inner">
        <div className="footer__brand">
          <Link to="/" className="brand">
            <span className="brand__mark" aria-hidden="true" />
            <span className="brand__name"><b>DAESHIN</b><span>FEST 2026</span></span>
          </Link>
          <p>대전대신고등학교 학생회가 주최하고 학생들이 직접 기획한 2026 가을 축제. 이틀간 학교가 하나의 무대가 됩니다.</p>
        </div>
        <div className="footer__col">
          <h4>축제</h4>
          <ul>
            <li><Link to="/#cards">이벤트</Link></li>
            <li><Link to="/#program">프로그램</Link></li>
            <li><Link to="/#manifesto">축제 소개</Link></li>
            <li><Link to="/stats">클릭 통계</Link></li>
          </ul>
        </div>
        <div className="footer__col">
          <h4>학교</h4>
          <ul>
            <li><a href="#">대전대신고등학교</a></li>
            <li><a href="#">학생회</a></li>
            <li><a href="#">동아리</a></li>
            <li><a href="#">학교 소식</a></li>
          </ul>
        </div>
        <div className="footer__col">
          <h4>오시는 길</h4>
          <ul>
            <li><a href="#">대전광역시 서구</a></li>
            <li><a href="#">버스 / 지하철 안내</a></li>
            <li><a href="#">주차 안내</a></li>
            <li><a href="#">문의하기</a></li>
          </ul>
        </div>
      </div>
      <div className="footer__bottom">
        <span>© 2026 대전대신고등학교 학생회. All rights reserved.</span>
        <div className="socials" aria-label="소셜 링크">
          <a href="#" aria-label="Instagram"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></svg></a>
          <a href="#" aria-label="YouTube"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="5" width="20" height="14" rx="4" /><path d="M10 9l5 3-5 3z" fill="currentColor" stroke="none" /></svg></a>
          <a href="#" aria-label="X"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 3h3l-7 8 8 10h-6.2l-4.5-5.7L5 21H2l7.5-8.6L2 3h6.3l4 5.4L17.5 3zm-1 16h1.7L7.6 4.8H5.8L16.5 19z" /></svg></a>
        </div>
      </div>
    </footer>
  )
}
