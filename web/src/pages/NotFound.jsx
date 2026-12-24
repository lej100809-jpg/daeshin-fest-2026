import { Link } from 'react-router-dom'
import Nav from '../components/Nav.jsx'
import Footer from '../components/Footer.jsx'
import Ambient from '../components/Ambient.jsx'

export default function NotFound() {
  return (
    <>
      <Ambient />
      <Nav />
      <section className="section" style={{ textAlign: 'center', minHeight: '60vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div className="kicker"><span />404</div>
        <h1 className="section__title">페이지를 찾을 수 없어요</h1>
        <p className="section__sub" style={{ marginTop: 16 }}>요청하신 페이지가 존재하지 않거나 이동되었어요.</p>
        <div style={{ marginTop: 32 }}>
          <Link to="/" className="btn btn--primary">홈으로 돌아가기</Link>
        </div>
      </section>
      <Footer />
    </>
  )
}
