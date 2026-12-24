import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase.js'

export default function AdminEvents() {
  const [events, setEvents] = useState(null)
  const [selected, setSelected] = useState(null)
  const [form, setForm] = useState(null)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState(null)

  useEffect(() => {
    supabase
      .from('festival_events')
      .select('slug,title,tag,num,"when","where","desc","sub",lead,lead_em,delay')
      .order('num', { ascending: true })
      .then(({ data, error }) => {
        if (error) { setEvents([]); return }
        setEvents(data)
        if (data[0]) select(data[0])
      })
  }, [])

  function select(e) {
    setSelected(e.slug)
    setForm({ ...e })
    setMsg(null)
  }

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function save() {
    setSaving(true)
    setMsg(null)
    const { error } = await supabase
      .from('festival_events')
      .update({
        title: form.title,
        tag: form.tag,
        num: form.num,
        when: form.when,
        where: form.where,
        desc: form.desc,
        sub: form.sub,
        lead: form.lead,
        lead_em: form.lead_em,
        delay: Number(form.delay) || 0,
      })
      .eq('slug', form.slug)
    if (error) setMsg('저장 실패: ' + error.message)
    else setMsg('저장됨')
    setSaving(false)
  }

  if (!events) return <p style={{ color: 'var(--text-mute)' }}>불러오는 중...</p>

  const inputStyle = {
    padding: '12px 14px',
    borderRadius: 10,
    border: '1px solid var(--line)',
    background: 'rgba(255,255,255,.04)',
    color: 'var(--text)',
    fontSize: 14,
    fontFamily: 'inherit',
    width: '100%',
  }
  const labelStyle = { fontSize: 12, fontWeight: 600, color: 'var(--text-mute)', marginBottom: 4, display: 'block' }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(180px, 240px) 1fr', gap: 32 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {events.map((e) => (
          <button
            key={e.slug}
            onClick={() => select(e)}
            style={{
              textAlign: 'left',
              padding: '12px 14px',
              borderRadius: 10,
              border: '1px solid ' + (selected === e.slug ? 'var(--line-strong)' : 'var(--line)'),
              background: selected === e.slug ? 'rgba(124,92,255,.12)' : 'rgba(255,255,255,.02)',
              color: 'var(--text)',
              cursor: 'pointer',
              fontSize: 14,
            }}
          >
            <div style={{ fontWeight: 700 }}>{e.title}</div>
            <div style={{ fontSize: 11, color: 'var(--text-mute)', marginTop: 2 }}>{e.slug}</div>
          </button>
        ))}
      </div>

      {form && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div><label style={labelStyle}>제목</label><input style={inputStyle} value={form.title} onChange={(e) => set('title', e.target.value)} /></div>
            <div><label style={labelStyle}>태그</label><input style={inputStyle} value={form.tag} onChange={(e) => set('tag', e.target.value)} /></div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div><label style={labelStyle}>번호</label><input style={inputStyle} value={form.num} onChange={(e) => set('num', e.target.value)} /></div>
            <div><label style={labelStyle}>지연(ms)</label><input type="number" style={inputStyle} value={form.delay} onChange={(e) => set('delay', e.target.value)} /></div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div><label style={labelStyle}>일시</label><input style={inputStyle} value={form.when} onChange={(e) => set('when', e.target.value)} /></div>
            <div><label style={labelStyle}>장소</label><input style={inputStyle} value={form.where} onChange={(e) => set('where', e.target.value)} /></div>
          </div>
          <div><label style={labelStyle}>설명</label><textarea rows={3} style={inputStyle} value={form.desc} onChange={(e) => set('desc', e.target.value)} /></div>
          <div><label style={labelStyle}>부제목</label><textarea rows={2} style={inputStyle} value={form.sub} onChange={(e) => set('sub', e.target.value)} /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div><label style={labelStyle}>리드 문장</label><input style={inputStyle} value={form.lead} onChange={(e) => set('lead', e.target.value)} /></div>
            <div><label style={labelStyle}>강조 단어</label><input style={inputStyle} value={form.lead_em} onChange={(e) => set('lead_em', e.target.value)} /></div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 8 }}>
            <button className="btn btn--primary" onClick={save} disabled={saving}>{saving ? '저장 중...' : '저장'}</button>
            {msg && <span style={{ color: msg.includes('실패') ? '#ff6b8a' : 'var(--acc-1)', fontSize: 14 }}>{msg}</span>}
          </div>
        </div>
      )}
    </div>
  )
}
