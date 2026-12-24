import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import Nav from '../components/Nav.jsx'
import Footer from '../components/Footer.jsx'
import Ambient from '../components/Ambient.jsx'
import { useReveal, useScrollProgress } from '../lib/hooks.js'
import { supabase, SUPABASE_URL } from '../lib/supabase.js'
import { useAuth } from '../lib/auth.js'

export default function Gallery() {
  const [photos, setPhotos] = useState(null)
  const [file, setFile] = useState(null)
  const [caption, setCaption] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState(null)
  const { session } = useAuth()
  useReveal()
  useScrollProgress()

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from('gallery_photos')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) { setPhotos([]); return }
    setPhotos(data || [])
  }, [])

  useEffect(() => { load() }, [load])

  async function upload(e) {
    e.preventDefault()
    if (!file) return
    setBusy(true)
    setMsg(null)
    const ext = file.name.split('.').pop()
    const path = `photo_${Date.now()}.${ext}`
    const { error: upErr } = await supabase.storage.from('gallery').upload(path, file, { cacheControl: '3600', upsert: false })
    if (upErr) { setMsg('업로드 실패: ' + upErr.message); setBusy(false); return }
    const { error: dbErr } = await supabase.from('gallery_photos').insert({
      storage_path: path,
      caption: caption.trim() || '축제 사진',
      uploaded_by: session?.user?.email || '익명',
    })
    if (dbErr) setMsg('메타데이터 저장 실패: ' + dbErr.message)
    else { setMsg('업로드 완료!'); setFile(null); setCaption(''); load() }
    setBusy(false)
  }

  function url(path) {
    return `${SUPABASE_URL}/storage/v1/object/public/gallery/${path}`
  }

  return (
    <>
      <Ambient />
      <Nav />
      <section className="section">
        <div className="section__head reveal reveal--up">
          <div className="kicker"><span />갤러리</div>
          <h1 className="section__title">축제 <span className="grad">사진 갤러리</span></h1>
          <p className="section__sub">축제 당일의 순간들을 공유해요.</p>
        </div>

        {session && (
          <form onSubmit={upload} className="reveal" style={{ marginBottom: 40, padding: 24, borderRadius: 22, border: '1px solid var(--line)', background: 'rgba(255,255,255,.02)', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h3 style={{ fontSize: 18 }}>사진 업로드</h3>
            <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} style={{ fontSize: 13, color: 'var(--text-soft)' }} />
            <input value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="캡션 (선택)" maxLength={100} style={{ padding: '12px 14px', borderRadius: 10, border: '1px solid var(--line)', background: 'rgba(255,255,255,.04)', color: 'var(--text)', fontSize: 14, fontFamily: 'inherit' }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <button type="submit" className="btn btn--primary" disabled={busy || !file}>{busy ? '업로드 중...' : '업로드'}</button>
              {msg && <span style={{ color: msg.includes('실패') ? '#ff6b8a' : 'var(--acc-1)', fontSize: 13 }}>{msg}</span>}
            </div>
          </form>
        )}

        {!session && (
          <p className="reveal" style={{ textAlign: 'center', color: 'var(--text-mute)', marginBottom: 40 }}>
            사진 업로드는 관리자만 가능합니다. <Link to="/admin" style={{ color: 'var(--acc-1)' }}>로그인</Link>
          </p>
        )}

        {photos === null ? (
          <p style={{ color: 'var(--text-mute)', textAlign: 'center' }}>불러오는 중...</p>
        ) : photos.length === 0 ? (
          <p style={{ color: 'var(--text-mute)', textAlign: 'center' }}>아직 사진이 없어요.</p>
        ) : (
          <div className="reveal" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
            {photos.map((p) => (
              <figure key={p.id} style={{ borderRadius: 16, overflow: 'hidden', border: '1px solid var(--line)', background: 'rgba(255,255,255,.02)' }}>
                <img src={url(p.storage_path)} alt={p.caption} loading="lazy" style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover', display: 'block' }} />
                <figcaption style={{ padding: '12px 14px', fontSize: 13, color: 'var(--text-soft)' }}>
                  {p.caption}
                  <span style={{ display: 'block', fontSize: 11, color: 'var(--text-mute)', marginTop: 4 }}>
                    {new Date(p.created_at).toLocaleDateString('ko-KR')} · {p.uploaded_by}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </section>
      <Footer />
    </>
  )
}
