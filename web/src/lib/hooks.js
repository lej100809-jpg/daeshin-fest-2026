import { useEffect } from 'react'
import { supabase } from '../lib/supabase.js'

// Track click on a card to Supabase
export function trackCardClick(slug, title) {
  supabase
    .from('festival_card_clicks')
    .insert({ card_slug: slug, card_title: title })
    .then(() => {}, () => {})
}

// AOS scroll reveal using IntersectionObserver, plus stagger auto-delay
export function useReveal() {
  useEffect(() => {
    // auto-stagger: children of .stagger containers get cascade delays
    document.querySelectorAll('.stagger').forEach((container) => {
      const kids = container.children
      for (let i = 0; i < kids.length; i++) {
        if (!kids[i].classList.contains('reveal')) kids[i].classList.add('reveal')
        if (!kids[i].getAttribute('data-delay')) kids[i].setAttribute('data-delay', String(i * 90))
      }
    })

    const els = document.querySelectorAll('.reveal')
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('in'))
      return
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          const d = en.target.getAttribute('data-delay')
          if (d) en.target.style.transitionDelay = d + 'ms'
          en.target.classList.add('in')
          const clear = () => { en.target.style.transitionDelay = ''; en.target.removeEventListener('transitionend', clear) }
          en.target.addEventListener('transitionend', clear)
          io.unobserve(en.target)
        }
      })
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' })
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  })
}

// Scroll progress bar
export function useScrollProgress() {
  useEffect(() => {
    const bar = document.getElementById('progress')
    if (!bar) return
    const update = () => {
      const h = document.documentElement
      const max = h.scrollHeight - h.clientHeight
      const pct = max > 0 ? (h.scrollTop / max) * 100 : 0
      bar.style.width = pct + '%'
    }
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    update()
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])
}

// Cursor-follow glow on hero (mouse + hover only)
export function useCursorGlow(heroId = 'hero') {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const hero = document.getElementById(heroId)
    const glow = document.getElementById('cursorGlow')
    if (!hero || !glow) return
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = null, running = false
    const enter = () => { hero.classList.add('has-cursor'); if (!running) { running = true; raf = requestAnimationFrame(loop) } }
    const leave = () => { hero.classList.remove('has-cursor'); tx = 0; ty = 0; if (!running) { running = true; raf = requestAnimationFrame(loop) } }
    const move = (e) => {
      const r = hero.getBoundingClientRect()
      tx = e.clientX - r.left
      ty = e.clientY - r.top
    }
    const loop = () => {
      cx += (tx - cx) * 0.12
      cy += (ty - cy) * 0.12
      glow.style.transform = `translate(${cx}px,${cy}px) translate(-50%,-50%)`
      if (Math.abs(tx - cx) > 0.5 || Math.abs(ty - cy) > 0.5 || hero.classList.contains('has-cursor')) {
        raf = requestAnimationFrame(loop)
      } else { running = false }
    }
    hero.addEventListener('mouseenter', enter)
    hero.addEventListener('mouseleave', leave)
    hero.addEventListener('mousemove', move)
    return () => {
      hero.removeEventListener('mouseenter', enter)
      hero.removeEventListener('mouseleave', leave)
      hero.removeEventListener('mousemove', move)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [heroId])
}

// Orb mouse parallax
export function useOrbParallax() {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const layer = document.querySelector('.orb-layer')
    if (!layer) return
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = null
    const onMove = (e) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 2
      ty = (e.clientY / window.innerHeight - 0.5) * 2
      if (!raf) raf = requestAnimationFrame(loop)
    }
    const loop = () => {
      cx += (tx - cx) * 0.06
      cy += (ty - cy) * 0.06
      layer.style.transform = `translate(${cx * 26}px,${cy * 26}px)`
      if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) raf = requestAnimationFrame(loop)
      else raf = null
    }
    window.addEventListener('mousemove', onMove)
    return () => { window.removeEventListener('mousemove', onMove); if (raf) cancelAnimationFrame(raf) }
  }, [])
}

// Card 3D tilt
export function useCardTilt() {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const cards = document.querySelectorAll('.card')
    const handlers = []
    cards.forEach((card) => {
      const shell = card.querySelector('.card__shell')
      if (!shell) return
      let raf = null, rx = 0, ry = 0, trx = 0, try_ = 0
      const onMove = (e) => {
        const r = card.getBoundingClientRect()
        const px = (e.clientX - r.left) / r.width
        const py = (e.clientY - r.top) / r.height
        trx = (0.5 - py) * 8
        try_ = (px - 0.5) * 8
        if (!raf) raf = requestAnimationFrame(loop)
      }
      const onLeave = () => { trx = 0; try_ = 0; if (!raf) raf = requestAnimationFrame(loop) }
      const loop = () => {
        rx += (trx - rx) * 0.18
        ry += (try_ - ry) * 0.18
        shell.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`
        if (Math.abs(trx - rx) > 0.05 || Math.abs(try_ - ry) > 0.05) raf = requestAnimationFrame(loop)
        else raf = null
      }
      card.addEventListener('mousemove', onMove)
      card.addEventListener('mouseleave', onLeave)
      handlers.push({ card, onMove, onLeave })
    })
    return () => {
      handlers.forEach(({ card, onMove, onLeave }) => {
        card.removeEventListener('mousemove', onMove)
        card.removeEventListener('mouseleave', onLeave)
      })
    }
  })
}
