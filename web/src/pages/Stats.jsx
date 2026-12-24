import { useState, useEffect, useCallback } from 'react'
import Nav from '../components/Nav.jsx'
import Footer from '../components/Footer.jsx'
import Ambient from '../components/Ambient.jsx'
import { useReveal, useScrollProgress } from '../lib/hooks.js'
import { fetchEvents } from '../data/events.js'
import { supabase } from '../lib/supabase.js'

function fmtAgo(ts) {
  if (!ts) return '기록 없음'
  const diff = Date.now() - new Date(ts).getTime()
  const sec = Math.floor(diff / 1000)
  if (sec < 60) return sec + '초 전'
  const min = Math.floor(sec / 60)
  if (min < 60) return min + '분 전'
  const hr = Math.floor(min / 60)
  if (hr < 24) return hr + '시간 전'
  const day = Math.floor(hr / 24)
  return day + '일 전'
}

export default function Stats() {
  const [rows, setRows] = useState(null)
  const [spinning, setSpinning] = useState(false)
  const [updatedAt, setUpdatedAt] = useState('불러오는 중')
  const [events, setEvents] = useState([])
  useReveal()
  useScrollProgress()

  useEffect(() => {
    fetchEvents().then(setEvents).catch(() => {})
  }, [])

  const load = useCallback(async () => {
    setSpinning(true)
    try {
      const { data, error } = await supabase
        .from('festival_card_click_counts')
        .select('card_slug, card_title, click_count, last_clicked_at')
        .order('click_count', { ascending: false })
      if (error) throw error
      setRows(data || [])
      setUpdatedAt('업데이트 ' + new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }))
    } catch (e) {
      setRows([])
      setUpdatedAt('에러')
    } finally {
      setTimeout(() => setSpinning(false), 600)
    }
  }, [])

  useEffect(() => {
    load()
    const id = setInterval(load, 30000)

    // Realtime subscription: refetch on any insert to clicks
    const channel = supabase
      .channel('festival-card-clicks-changes')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'festival_card_clicks' }, () => {
        load()
      })
      .subscribe()

    return () => {
      clearInterval(id)
      supabase.removeChannel(channel)
    }
  }, [load])

  // Merge with all known cards so every card shows even with 0 clicks
  const bySlug = {}
  ;(rows || []).forEach((r) => { bySlug[r.card_slug] = r })
  const merged = events.map((c) => {
    const r = bySlug[c.slug]
    return {
      slug: c.slug,
      title: c.title,
      click_count: r ? Number(r.click_count) : 0,
      last_clicked_at: r ? r.last_clicked_at : null,
    }
  })
  merged.sort((a, b) => b.click_count - a.click_count)

  const max = Math.max(...merged.map((m) => m.click_count), 1)
  const total = merged.reduce((s, m) => s + m.click_count, 0)
  const top = merged[0]
  const lastTs = merged.map((m) => m.last_clicked_at).filter(Boolean).sort().pop()

  return (
    <>
      <Ambient />
      <Nav />

      <section className="stats-head reveal reveal--up">
        <div>
          <div className="kicker"><span />실시간 통계</div>
          <h1 className="stats-head__title">카드 클릭 <span className="grad">통계</span></h1>
          <p className="stats-head__sub">각 프로그램 카드가 몇 번 눌렸는지 확인할 수 있어요. 카드를 누를 때마다 이 페이지에 반영됩니다.</p>
        </div>
        <div className="stats-head__actions">
          <span className="stats-meta">{updatedAt}</span>
          <button className={'refresh-btn' + (spinning ? ' spinning' : '')} onClick={load} aria-label="새로고침">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M21 12a9 9 0 1 1-3-6.7L21 8" /><path d="M21 3v5h-5" /></svg>
            새로고침
          </button>
        </div>
      </section>

      <section className="stats-summary reveal reveal--up" data-delay="100">
        <div className="summary-card">
          <div className="summary-card__label">총 클릭 수</div>
          <div className="summary-card__num">{total}</div>
          <div className="summary-card__hint">모든 카드 합계</div>
        </div>
        <div className="summary-card">
          <div className="summary-card__label">가장 많이 눌린 카드</div>
          <div className="summary-card__num">{top && top.click_count > 0 ? top.title : '-'}</div>
          <div className="summary-card__hint">클릭 {top ? top.click_count : 0}회</div>
        </div>
        <div className="summary-card">
          <div className="summary-card__label">마지막 클릭</div>
          <div className="summary-card__num">{lastTs ? new Date(lastTs).toLocaleString('ko-KR', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-'}</div>
          <div className="summary-card__hint">{fmtAgo(lastTs)}</div>
        </div>
      </section>

      <section className="stats-list reveal reveal--up" data-delay="200">
        {rows === null ? (
          <div className="stat-empty"><p>불러오는 중...</p></div>
        ) : rows.length === 0 || total === 0 ? (
          <div className="stat-empty">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 3v18h18" /><path d="M7 14l4-4 3 3 5-5" /></svg>
            <p>아직 클릭 기록이 없어요.<br />메인 페이지에서 카드를 눌러보세요.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {merged.map((m, i) => {
              const pct = Math.round((m.click_count / max) * 100)
              return (
                <div key={m.slug} className="stat-row">
                  <div className="stat-row__head">
                    <div className="stat-row__name">
                      {m.title}
                      <span className="slug">{m.slug}</span>
                    </div>
                    <div className="stat-row__count">{m.click_count}</div>
                  </div>
                  <div className="stat-bar">
                    <div className="stat-bar__fill" style={{ width: pct + '%' }} />
                  </div>
                  <div className="stat-row__foot">
                    <span>순위 {i + 1} / 6</span>
                    <span>마지막 클릭 {fmtAgo(m.last_clicked_at)}</span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      <Footer />
    </>
  )
}
