import { useState } from 'react'
import Nav from '../components/Nav.jsx'
import Footer from '../components/Footer.jsx'
import Ambient from '../components/Ambient.jsx'
import { useAuth, signIn, signOut } from '../lib/auth.js'
import AdminEvents from '../components/AdminEvents.jsx'

export default function Admin() {
  const { session, loading } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState(null)
  const [busy, setBusy] = useState(false)

  if (loading) {
    return (
      <>
        <Ambient />
        <Nav />
        <section className="section" style={{ textAlign: 'center' }}><p style={{ color: 'var(--text-mute)' }}>불러오는 중...</p></section>
        <Footer />
      </>
    )
  }

  if (!session) {
    const onSubmit = async (e) => {
      e.preventDefault()
      setBusy(true)
      setErr(null)
      const { error } = await signIn(email, password)
      if (error) setErr(error.message)
      setBusy(false)
    }
    return (
      <>
        <Ambient />
        <Nav />
        <section className="section" style={{ maxWidth: 420 }}>
          <div className="kicker"><span />관리자</div>
          <h1 className="section__title">로그인</h1>
          <p className="section__sub" style={{ marginBottom: 32 }}>이벤트 정보를 수정하려면 로그인하세요.</p>
          <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <input
              type="email" placeholder="이메일" value={email}
              onChange={(e) => setEmail(e.target.value)} required
              style={inputStyle}
            />
            <input
              type="password" placeholder="비밀번호" value={password}
              onChange={(e) => setPassword(e.target.value)} required
              style={inputStyle}
            />
            {err && <p style={{ color: '#ff6b8a', fontSize: '.9rem' }}>{err}</p>}
            <button type="submit" className="btn btn--primary" disabled={busy} style={{ justifyContent: 'center' }}>
              {busy ? '로그인 중...' : '로그인'}
            </button>
          </form>
        </section>
        <Footer />
      </>
    )
  }

  return (
    <>
      <Ambient />
      <Nav />
      <section className="section">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div className="kicker"><span />관리자</div>
            <h1 className="section__title">이벤트 관리</h1>
          </div>
          <button className="btn btn--ghost" onClick={() => signOut()}>로그아웃</button>
        </div>
        <AdminEvents />
      </section>
      <Footer />
    </>
  )
}

const inputStyle = {
  padding: '14px 16px',
  borderRadius: 12,
  border: '1px solid var(--line-strong)',
  background: 'rgba(255,255,255,.04)',
  color: 'var(--text)',
  fontSize: 15,
  fontFamily: 'inherit',
}
