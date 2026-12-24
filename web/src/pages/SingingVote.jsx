import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import Nav from '../components/Nav.jsx'
import Footer from '../components/Footer.jsx'
import Ambient from '../components/Ambient.jsx'
import { useReveal, useScrollProgress } from '../lib/hooks.js'
import { supabase } from '../lib/supabase.js'

function getVoterToken() {
  let t = localStorage.getItem('voter_token')
  if (!t) {
    t = 'v' + Math.random().toString(36).slice(2) + Date.now().toString(36)
    localStorage.setItem('voter_token', t)
  }
  return t
}

export default function SingingVote() {
  const [teams, setTeams] = useState(null)
  const [counts, setCounts] = useState({})
  const [myVote, setMyVote] = useState(null)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState(null)
  const token = getVoterToken()
  useReveal()
  useScrollProgress()

  const load = useCallback(async () => {
    const [{ data: t }, { data: v }] = await Promise.all([
      supabase.from('singing_teams').select('*').order('num'),
      supabase.from('singing_votes').select('team_id'),
    ])
    setTeams(t || [])
    const c = {}
    ;(v || []).forEach((row) => { c[row.team_id] = (c[row.team_id] || 0) + 1 })
    setCounts(c)
    // my vote
    const { data: mine } = await supabase.from('singing_votes').select('team_id').eq('voter_token', token).maybeSingle()
    setMyVote(mine ? mine.team_id : null)
  }, [token])

  useEffect(() => {
    load()
    const ch = supabase
      .channel('singing-votes-changes')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'singing_votes' }, () => load())
      .subscribe()
    return () => supabase.removeChannel(ch)
  }, [load])

  async function vote(teamId) {
    if (myVote !== null) {
      setMsg('이미 투표하셨어요. 1인 1팀만 투표 가능합니다.')
      return
    }
    setBusy(true)
    setMsg(null)
    const { error } = await supabase.from('singing_votes').insert({ team_id: teamId, voter_token: token })
    if (error) {
      if (error.code === '23505') setMsg('이미 투표하셨어요.')
      else setMsg('투표 실패: ' + error.message)
    } else {
      setMsg('투표 완료!')
      setMyVote(teamId)
    }
    setBusy(false)
    load()
  }

  const total = Object.values(counts).reduce((s, n) => s + n, 0)
  const max = Math.max(...Object.values(counts), 1)

  return (
    <>
      <Ambient />
      <Nav />
      <section className="section">
        <div className="section__head reveal reveal--up">
          <div className="kicker"><span />실시간 투표</div>
          <h1 className="section__title">학생 가요제 <span className="grad">관객 투표</span></h1>
          <p className="section__sub">1인 1팀. 강당 입구 QR 대신 웹에서 바로 투표할 수 있어요. 결과가 실시간으로 반영됩니다.</p>
        </div>

        {teams === null ? (
          <p style={{ color: 'var(--text-mute)', textAlign: 'center' }}>불러오는 중...</p>
        ) : teams.length === 0 ? (
          <p style={{ color: 'var(--text-mute)', textAlign: 'center' }}>참가팀이 없습니다.</p>
        ) : (
          <div className="lineup stagger" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}>
            {teams.map((t) => {
              const count = counts[t.id] || 0
              const pct = Math.round((count / max) * 100)
              const isMine = myVote === t.id
              return (
                <div key={t.id} className="lineup__item" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span className="lineup__num">{t.num}</span>
                    <div>
                      <div className="lineup__name">{t.name}</div>
                      <div className="lineup__desc">{t.desc}</div>
                    </div>
                  </div>
                  <div className="stat-bar"><div className="stat-bar__fill" style={{ width: pct + '%' }} /></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 13, color: 'var(--text-mute)' }}>{count}표 ({total > 0 ? Math.round(count / total * 100) : 0}%)</span>
                    {isMine ? (
                      <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--acc-1)' }}>내 투표</span>
                    ) : (
                      <button className="btn btn--ghost" style={{ padding: '8px 14px', fontSize: 13 }} onClick={() => vote(t.id)} disabled={busy || myVote !== null}>
                        투표
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {msg && <p style={{ textAlign: 'center', marginTop: 24, color: msg.includes('완료') ? 'var(--acc-1)' : '#ff6b8a', fontWeight: 600 }}>{msg}</p>}

        <div style={{ textAlign: 'center', marginTop: 40 }}>
          <Link to="/events/singing" className="btn btn--ghost">가요제 정보 보기</Link>
        </div>
      </section>
      <Footer />
    </>
  )
}
