import { useState, useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import Nav from '../components/Nav.jsx'
import Footer from '../components/Footer.jsx'
import Ambient from '../components/Ambient.jsx'
import { useReveal, useScrollProgress } from '../lib/hooks.js'
import { supabase } from '../lib/supabase.js'

// Fix default marker icons (Leaflet's CDN icons break with bundlers)
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const CAT_COLOR = {
  FOOD: '#ffb14e',
  GAME: '#2ff3c0',
  SHOP: '#7c5cff',
  EXH: '#ff4d8d',
}

function makeIcon(cat) {
  const color = CAT_COLOR[cat] || '#7c5cff'
  return L.divIcon({
    className: 'booth-marker',
    html: `<span style="display:block;width:14px;height:14px;border-radius:50%;background:${color};box-shadow:0 0 12px ${color},0 0 0 4px rgba(255,255,255,.1)"></span>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  })
}

export default function BoothMap() {
  const [booths, setBooths] = useState(null)
  const [error, setError] = useState(null)
  const [filter, setFilter] = useState('ALL')
  useReveal()
  useScrollProgress()

  useEffect(() => {
    supabase
      .from('booths')
      .select('*')
      .order('id')
      .then(({ data, error }) => {
        if (error) setError(error.message)
        else setBooths(data || [])
      })
      .catch((e) => setError(String(e)))
  }, [])

  const filtered = booths ? (filter === 'ALL' ? booths : booths.filter((b) => b.cat === filter)) : []
  const center = [36.3321, 127.4203]

  return (
    <>
      <Ambient />
      <Nav />
      <section className="section">
        <div className="section__head reveal reveal--up">
          <div className="kicker"><span />부스 지도</div>
          <h1 className="section__title">교내 <span className="grad">부스 위치</span></h1>
          <p className="section__sub">푸드, 게임, 굿즈, 전시 부스의 위치를 한눈에 확인하세요.</p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 24 }}>
          {['ALL', 'FOOD', 'GAME', 'SHOP', 'EXH'].map((c) => (
            <button
              key={c}
              onClick={() => setFilter(c)}
              style={{
                padding: '8px 16px',
                borderRadius: 999,
                border: '1px solid ' + (filter === c ? 'var(--line-strong)' : 'var(--line)'),
                background: filter === c ? 'rgba(124,92,255,.15)' : 'rgba(255,255,255,.03)',
                color: 'var(--text)',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {c === 'ALL' ? '전체' : c === 'FOOD' ? '푸드' : c === 'GAME' ? '게임' : c === 'SHOP' ? '굿즈' : '전시'}
            </button>
          ))}
        </div>

        <div className="reveal" style={{ borderRadius: 22, overflow: 'hidden', border: '1px solid var(--line)', height: 480, background: '#0b0d14' }}>
          {error ? (
            <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ff6b8a', textAlign: 'center', padding: 24 }}>부스 데이터를 불러오지 못했어요.<br />{error}</div>
          ) : booths === null ? (
            <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-mute)' }}>불러오는 중...</div>
          ) : booths.length === 0 ? (
            <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-mute)' }}>부스 데이터가 없습니다.</div>
          ) : (
            <MapContainer center={center} zoom={17} style={{ height: '100%', width: '100%', background: '#0b0d14' }}>
              <TileLayer
                url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; OpenStreetMap contributors'
                maxZoom={19}
              />
              {filtered.map((b) => (
                <Marker key={b.id} position={[b.lat, b.lng]} icon={makeIcon(b.cat)}>
                  <Popup>
                    <strong>{b.name}</strong><br />
                    <span style={{ fontSize: 12, color: '#888' }}>{b.cat}</span><br />
                    {b.desc}
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          )}
        </div>

        <div className="booths stagger" style={{ marginTop: 32, gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
          {filtered.map((b) => (
            <div key={b.id} className="booth">
              <div className="booth__cat" style={{ color: CAT_COLOR[b.cat] }}>{b.cat}</div>
              <div className="booth__name">{b.name}</div>
              <div className="booth__desc">{b.desc}</div>
            </div>
          ))}
        </div>
      </section>
      <Footer />
    </>
  )
}
