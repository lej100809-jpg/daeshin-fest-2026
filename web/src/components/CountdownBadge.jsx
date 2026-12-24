import { useState, useEffect } from 'react'

// Festival start: 2026-10-16 18:00 KST (UTC+9)
const FEST_START = new Date('2026-10-16T18:00:00+09:00').getTime()
const FEST_END = new Date('2026-10-17T20:30:00+09:00').getTime()

function fmt(num) {
  return String(num).padStart(2, '0')
}

export default function CountdownBadge() {
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  let label = '축제까지'
  let value = 'D-0'
  let detail = ''

  if (now < FEST_START) {
    // Before festival
    const diff = FEST_START - now
    const days = Math.floor(diff / 86400000)
    const hours = Math.floor((diff % 86400000) / 3600000)
    const mins = Math.floor((diff % 3600000) / 60000)
    const secs = Math.floor((diff % 60000) / 1000)
    if (days >= 1) {
      label = '축제까지'
      value = 'D-' + days
      detail = `${fmt(hours)}:${fmt(mins)}:${fmt(secs)}`
    } else {
      label = '시작까지'
      value = `${fmt(hours)}:${fmt(mins)}:${fmt(secs)}`
      detail = ''
    }
  } else if (now < FEST_END) {
    // During festival
    label = '축제 진행 중'
    value = 'LIVE'
    detail = ''
  } else {
    label = '축제가 끝났습니다'
    value = 'END'
    detail = ''
  }

  return (
    <div className="d-badge" aria-label={label + ' ' + value}>
      <span className="d-badge__pulse" aria-hidden="true" />
      <span className="d-badge__text">
        <span className="d-badge__label">{label}</span>
        <span className="d-badge__num">{value}</span>
        {detail && <span className="d-badge__detail">{detail}</span>}
      </span>
    </div>
  )
}
