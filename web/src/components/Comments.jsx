import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase.js'

function fmtTime(ts) {
  if (!ts) return ''
  return new Date(ts).toLocaleString('ko-KR', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export default function Comments({ slug }) {
  const [comments, setComments] = useState(null)
  const [author, setAuthor] = useState('')
  const [content, setContent] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState(null)

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from('event_comments')
      .select('*')
      .eq('event_slug', slug)
      .order('created_at', { ascending: false })
    if (error) setErr(error.message)
    else setComments(data || [])
  }, [slug])

  useEffect(() => {
    load()
    const ch = supabase
      .channel('event-comments-' + slug)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'event_comments', filter: 'event_slug=eq.' + slug }, () => load())
      .subscribe()
    return () => supabase.removeChannel(ch)
  }, [load, slug])

  async function submit(e) {
    e.preventDefault()
    if (!content.trim()) return
    setBusy(true)
    setErr(null)
    const { error } = await supabase.from('event_comments').insert({
      event_slug: slug,
      author: author.trim() || '익명',
      content: content.trim(),
    })
    if (error) setErr(error.message)
    else { setContent(''); load() }
    setBusy(false)
  }

  const inputStyle = {
    padding: '12px 14px', borderRadius: 10, border: '1px solid var(--line)',
    background: 'rgba(255,255,255,.04)', color: 'var(--text)', fontSize: 14, fontFamily: 'inherit',
  }

  return (
    <div style={{ marginTop: 48 }}>
      <h3>댓글 & 반응</h3>
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 16 }}>
        <input style={inputStyle} placeholder="닉네임 (선택, 미입력시 익명)" value={author} onChange={(e) => setAuthor(e.target.value)} maxLength={30} />
        <textarea style={{ ...inputStyle, minHeight: 80, resize: 'vertical' }} placeholder="이 이벤트에 대한 감상을 남겨주세요" value={content} onChange={(e) => setContent(e.target.value)} maxLength={500} required />
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button type="submit" className="btn btn--primary" disabled={busy}>{busy ? '등록 중...' : '댓글 등록'}</button>
          {err && <span style={{ color: '#ff6b8a', fontSize: 13 }}>{err}</span>}
        </div>
      </form>

      <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
        {comments === null ? (
          <p style={{ color: 'var(--text-mute)', fontSize: 14 }}>불러오는 중...</p>
        ) : comments.length === 0 ? (
          <p style={{ color: 'var(--text-mute)', fontSize: 14 }}>아직 댓글이 없어요. 첫 댓글을 남겨보세요.</p>
        ) : (
          comments.map((c) => (
            <div key={c.id} style={{ padding: 16, borderRadius: 12, border: '1px solid var(--line)', background: 'rgba(255,255,255,.02)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 }}>
                <strong style={{ color: 'var(--text)' }}>{c.author}</strong>
                <span style={{ fontSize: 12, color: 'var(--text-mute)' }}>{fmtTime(c.created_at)}</span>
              </div>
              <p style={{ color: 'var(--text-soft)', fontSize: 14, lineHeight: 1.6 }}>{c.content}</p>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
