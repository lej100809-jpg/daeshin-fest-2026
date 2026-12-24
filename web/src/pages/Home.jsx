import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import Nav from '../components/Nav.jsx'
import Footer from '../components/Footer.jsx'
import Ambient from '../components/Ambient.jsx'
import CountdownBadge from '../components/CountdownBadge.jsx'
import { fetchEvents } from '../data/events.js'
import { useReveal, useScrollProgress, useCursorGlow, useOrbParallax, useCardTilt, trackCardClick } from '../lib/hooks.js'

const Check = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M20 6L11 15l-5-5" /></svg>
)

function Card({ event }) {
  return (
    <article
      className={`card ${event.cardClass} reveal ${event.reveal}`}
      data-delay={event.delay}
      data-slug={event.slug}
      data-title={event.title}
    >
      <div className="card__shell">
        <div className="card__media">
          <div className="card__art"><span className="shape s1" /><span className="shape s2" /></div>
          <span className="card__num">{event.num}</span>
          <span className="card__tag">{event.tag}</span>
        </div>
        <div className="card__body">
          <h3 className="card__title">{event.title}</h3>
          <p className="card__desc">{event.desc}</p>
          <ul className="card__list">
            {event.list.map((item, i) => (
              <li key={i}><Check />{item}</li>
            ))}
          </ul>
          <div className="card__foot">
            <div className="card__when">
              <b>{event.when}</b>
              {event.where}
            </div>
            <Link
              to={`/events/${event.slug}`}
              className="card__link"
              onClick={() => trackCardClick(event.slug, event.title)}
            >
              자세히
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}

export default function Home() {
  const [events, setEvents] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchEvents().then(setEvents).catch(setError)
  }, [])

  useReveal()
  useScrollProgress()
  useCursorGlow()
  useOrbParallax()
  useCardTilt()

  return (
    <>
      <Ambient />
      <Nav />

      <section className="hero" id="hero">
        <div className="cursor-glow" id="cursorGlow" aria-hidden="true" />
        <CountdownBadge />
        <div className="hero__eyebrow">
          <span className="dot" />
          <span>대전대신고등학교, 2026년 가을 축제</span>
        </div>
        <h1 className="hero__title">
          <span className="l"><span>2026년</span></span>
          <span className="l"><span>대전대신고등학교</span></span>
          <span className="l"><span className="grad">가을 축제</span></span>
        </h1>
        <p className="hero__sub">
          무대 위에서 빛나는 학생들, 골목마다 펼쳐지는 부스, 복도를 가득 채운 전시.
          이틀 동안 학교가 하나의 축제 공간이 됩니다.
        </p>
        <div className="hero__meta">
          <span className="chip">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="4" width="18" height="18" rx="3" /><path d="M3 9h18M8 2v4M16 2v4" /></svg>
            10월 16일(금) ~ 17일(토)
          </span>
          <span className="chip">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>
            대전대신고등학교 운동장, 교내
          </span>
          <span className="chip">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
            <b>6개 프로그램</b>, 이틀간 진행
          </span>
        </div>
        <div className="hero__cta">
          <Link to="/#cards" className="btn btn--primary">프로그램 보기</Link>
          <Link to="/#footer" className="btn btn--ghost">오시는 길</Link>
        </div>
        <div className="scrollcue" aria-hidden="true">
          <span className="bar" />
          Scroll
        </div>
      </section>

      <section className="manifesto" id="manifesto">
        <div className="manifesto__inner">
          <div className="reveal reveal--left">
            <div className="kicker"><span />축제 소개</div>
            <p className="manifesto__lead">
              한 해를 만들어 온 학생들이 <em>직접 기획하고, 직접 무대에 오르는</em>
              이틀. 공연과 부스, 전시가 하나로 이어지는 학교 안의 축제입니다.
            </p>
          </div>
          <div className="reveal reveal--right" data-delay="150">
            <p className="manifesto__text">
              동아리와 학급이 준비한 30개 넘는 프로그램이 교정 곳곳에서 동시에 열립니다.
              낮에는 부스와 전시를 둘러보고, 밤에는 학생들이 직접 꾸린 메인 무대가 시작됩니다.
              누구나 관객이고, 누구도 주인공이 될 수 있습니다.
            </p>
            <div className="manifesto__stats">
              <div className="stat"><div className="stat__num">50+</div><div className="stat__label">운영 부스</div></div>
              <div className="stat"><div className="stat__num">30+</div><div className="stat__label">공연 팀</div></div>
              <div className="stat"><div className="stat__num">6</div><div className="stat__label">메인 프로그램</div></div>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="cards">
        <div className="section__head reveal reveal--up">
          <div className="kicker" id="program"><span />축제 프로그램</div>
          <h2 className="section__title">여섯 가지로 펼쳐지는 <span className="grad">이틀의 축제</span></h2>
          <p className="section__sub">무대, 부스, 전시, 스포츠, 가요제, 피날레. 여섯 축이 교내 전역에서 이틀간 돌아갑니다.</p>
        </div>
        <div className="cards">
          {events === null && !error && (
            <p style={{ color: 'var(--text-mute)', gridColumn: '1/-1', textAlign: 'center' }}>불러오는 중...</p>
          )}
          {error && (
            <p style={{ color: 'var(--text-mute)', gridColumn: '1/-1', textAlign: 'center' }}>이벤트를 불러오지 못했어요.</p>
          )}
          {events && events.map((event) => (
            <Card key={event.slug} event={event} />
          ))}
        </div>
      </section>

      <Footer />
    </>
  )
}
