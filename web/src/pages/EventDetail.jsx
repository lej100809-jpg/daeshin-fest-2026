import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import Nav from '../components/Nav.jsx'
import Footer from '../components/Footer.jsx'
import Ambient from '../components/Ambient.jsx'
import Comments from '../components/Comments.jsx'
import { fetchEvent, fetchEvents } from '../data/events.js'
import { useReveal, useScrollProgress } from '../lib/hooks.js'

const Arrow = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
)
const Check = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M20 6L11 15l-5-5" /></svg>
)

export default function EventDetail() {
  const { slug } = useParams()
  const [event, setEvent] = useState(null)
  const [allEvents, setAllEvents] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    Promise.all([fetchEvent(slug), fetchEvents()])
      .then(([e, all]) => { setEvent(e); setAllEvents(all); setLoading(false) })
      .catch((err) => { setError(err); setLoading(false) })
  }, [slug])

  useReveal()
  useScrollProgress()

  if (loading) {
    return (
      <>
        <Ambient />
        <Nav />
        <section className="section" style={{ textAlign: 'center', minHeight: '50vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <p style={{ color: 'var(--text-mute)' }}>불러오는 중...</p>
        </section>
        <Footer />
      </>
    )
  }

  if (!event) {
    return (
      <>
        <Ambient />
        <Nav />
        <section className="section" style={{ textAlign: 'center' }}>
          <h1>이벤트를 찾을 수 없어요</h1>
          <p style={{ marginTop: 16, color: 'var(--text-soft)' }}>{slug} 이벤트가 존재하지 않습니다.</p>
          <Link to="/" className="btn btn--primary" style={{ marginTop: 24 }}>홈으로 돌아가기</Link>
        </section>
        <Footer />
      </>
    )
  }

  const EVENTS = allEvents || []
  const idx = EVENTS.findIndex((e) => e.slug === event.slug)
  const prev = idx > 0 ? EVENTS[idx - 1] : null
  const next = idx >= 0 && idx < EVENTS.length - 1 ? EVENTS[idx + 1] : null

  // Split title for grad highlight
  const titleParts = event.title.split(event.titleGrad)

  return (
    <>
      <Ambient />
      <Nav />

      <section className={`event-hero ${event.heroClass}`} id="hero">
        <div className="event-hero__art"><span className="shape s1" /><span className="shape s2" /></div>
        <div className="event-hero__inner">
          <Link to="/" className="back-link">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M19 12H5M11 18l-6-6 6-6" /></svg>
            전체 프로그램으로
          </Link>
          <div className="event-hero__tag">{event.num}, {event.tag}</div>
          <h1 className="event-hero__title">
            {titleParts[0]}<span className="grad">{event.titleGrad}</span>{titleParts[1] || ''}
          </h1>
          <p className="event-hero__sub">{event.sub}</p>
          <div className="event-hero__meta">
            <span className="chip">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="4" width="18" height="18" rx="3" /><path d="M3 9h18M8 2v4M16 2v4" /></svg>
              {event.when}
            </span>
            <span className="chip">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>
              {event.where}
            </span>
          </div>
        </div>
      </section>

      <section className="detail">
        <div className="detail__grid">
          <div className="detail__body reveal reveal--left">
            <p className="detail__lead">
              {event.lead.split(event.leadEm)[0]}<em>{event.leadEm}</em>{event.lead.split(event.leadEm)[1] || ''}
            </p>
            {event.body.map((p, i) => (
              <p key={i}>{p}</p>
            ))}

            {event.schedule && (
              <>
                <h3>무대 타임라인</h3>
                <div className="schedule stagger">
                  {event.schedule.map((row, i) => (
                    <div key={i} className="schedule__row">
                      <div className="schedule__time">{row.time}</div>
                      <div className="schedule__what">
                        <b>{row.what}</b>
                        <span>{row.detail}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {event.lineup && (
              <>
                <h3>출연진</h3>
                <div className="lineup stagger">
                  {event.lineup.map((item, i) => (
                    <div key={i} className="lineup__item">
                      <span className="lineup__num">{item.num}</span>
                      <div>
                        <div className="lineup__name">{item.name}</div>
                        <div className="lineup__desc">{item.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {event.booths && (
              <>
                <h3>부스 안내</h3>
                <div className="booths stagger">
                  {event.booths.map((b, i) => (
                    <div key={i} className="booth">
                      <div className="booth__cat">{b.cat}</div>
                      <div className="booth__name">{b.name}</div>
                      <div className="booth__desc">{b.desc}</div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {event.zones && (
              <>
                <h3>전시 구역</h3>
                <div className="zones stagger">
                  {event.zones.map((z, i) => (
                    <div key={i} className="zone">
                      <div className="zone__num">{z.num}</div>
                      <div className="zone__title">{z.title}</div>
                      <div className="zone__desc">{z.desc}</div>
                      <div className="zone__loc">{z.loc}</div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {event.prizes && (
              <>
                <h3>시상 내역</h3>
                <div className="prizes stagger">
                  {event.prizes.map((p, i) => (
                    <div key={i} className={`prize ${p.cls}`}>
                      <span className="prize__rank">{p.rank}</span>
                      <div>
                        <div className="prize__name">{p.name}</div>
                        <div className="prize__detail">{p.detail}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {event.bracket && (
              <>
                <h3>경기 일정</h3>
                <div className="bracket stagger">
                  {event.bracket.map((m, i) => (
                    <div key={i} className="match">
                      <div className="match__head">
                        <span className="match__sport">{m.sport}</span>
                        <span className="match__time">{m.time}</span>
                      </div>
                      <div className="match__teams">
                        {m.teams.map((t, j) => (
                          <div key={j} className="match__team">
                            <span>{t.a}</span><b>vs</b><span>{t.b}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            <h3>안내</h3>
            <ul className="rules stagger">
              {event.rules.map((r, i) => (
                <li key={i}>
                  <Check />
                  <div>
                    <b>{r.title}</b>
                    <span>{r.desc}</span>
                  </div>
                </li>
              ))}
            </ul>

            <Comments slug={event.slug} />
          </div>

          <aside className="info-stack stagger">
            {event.info.map((info, i) => (
              <div key={i} className="info-card">
                <div className="info-card__label">{info.label}</div>
                <div className="info-card__value" dangerouslySetInnerHTML={{ __html: info.value.replace(/\n/g, '<br>') }} />
                <div className="info-card__hint">{info.hint}</div>
              </div>
            ))}
          </aside>
        </div>
      </section>

      <nav className="event-nav">
        <div className="event-nav__inner">
          <span className="event-nav__label">{idx === EVENTS.length - 1 ? '축제가 끝났습니다. 처음으로' : '다른 프로그램 보기'}</span>
          <div className="event-nav__links">
            {prev && (
              <Link to={`/events/${prev.slug}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M19 12H5M11 18l-6-6 6-6" /></svg>
                이전: {prev.title}
              </Link>
            )}
            {next && (
              <Link to={`/events/${next.slug}`}>
                다음: {next.title}
                <Arrow />
              </Link>
            )}
            {idx === EVENTS.length - 1 && (
              <Link to="/">전체 프로그램으로<Arrow /></Link>
            )}
          </div>
        </div>
      </nav>

      <Footer />
    </>
  )
}
