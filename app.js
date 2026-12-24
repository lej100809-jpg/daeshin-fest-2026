/* =========================================================
   DAESHIN FEST 2026 — Shared interactions
   ========================================================= */

/* ---- Nav scrolled state ---- */
(function(){
  var nav = document.getElementById('nav');
  if(!nav) return;
  function onScroll(){
    if(window.scrollY > 24){ nav.classList.add('scrolled'); }
    else{ nav.classList.remove('scrolled'); }
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();
})();

/* ---- Menu open/close ---- */
(function(){
  var btn = document.getElementById('menuBtn');
  var overlay = document.getElementById('menuOverlay');
  if(!btn || !overlay) return;
  var close = document.getElementById('menuClose');
  function open(){
    overlay.classList.add('open');
    btn.setAttribute('aria-expanded','true');
    document.body.style.overflow = 'hidden';
  }
  function shut(){
    overlay.classList.remove('open');
    btn.setAttribute('aria-expanded','false');
    document.body.style.overflow = '';
  }
  btn.addEventListener('click', open);
  if(close) close.addEventListener('click', shut);
  overlay.addEventListener('click', function(e){ if(e.target === overlay){ shut(); } });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && overlay.classList.contains('open')){ shut(); }
  });
  document.querySelectorAll('[data-close]').forEach(function(a){ a.addEventListener('click', shut); });
})();

/* ---- Scroll reveal (AOS) with direction variants + stagger ---- */
(function(){
  // auto-stagger: children of .stagger containers become reveal items with cascade delays
  document.querySelectorAll('.stagger').forEach(function(container){
    var kids = container.children;
    for(var i=0;i<kids.length;i++){
      if(!kids[i].classList.contains('reveal')) kids[i].classList.add('reveal');
      if(!kids[i].getAttribute('data-delay')) kids[i].setAttribute('data-delay', String(i * 90));
    }
  });

  var els = document.querySelectorAll('.reveal');
  if(!els.length) return;
  if(!('IntersectionObserver' in window)){
    els.forEach(function(el){ el.classList.add('in'); });
    return;
  }
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting){
        var d = en.target.getAttribute('data-delay');
        if(d){ en.target.style.transitionDelay = d + 'ms'; }
        en.target.classList.add('in');
        // clear the inline delay after the transition so it doesn't affect hover transitions
        var clear = function(){ en.target.style.transitionDelay = ''; en.target.removeEventListener('transitionend', clear); };
        en.target.addEventListener('transitionend', clear);
        io.unobserve(en.target);
      }
    });
  }, {threshold:0.12, rootMargin:'0px 0px -40px 0px'});
  els.forEach(function(el){ io.observe(el); });
})();

/* ---- Scroll progress bar ---- */
(function(){
  var bar = document.getElementById('progress');
  if(!bar) return;
  function update(){
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    var pct = max > 0 ? (h.scrollTop / max) * 100 : 0;
    bar.style.width = pct + '%';
  }
  window.addEventListener('scroll', update, {passive:true});
  window.addEventListener('resize', update);
  update();
})();

/* ---- Cursor-follow glow (hero) ---- */
(function(){
  if(!window.matchMedia('(hover: hover)').matches) return;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var hero = document.getElementById('hero');
  var glow = document.getElementById('cursorGlow');
  if(!hero || !glow) return;
  var tx = 0, ty = 0, cx = 0, cy = 0, raf = null, running = false;
  hero.addEventListener('mouseenter', function(){
    hero.classList.add('has-cursor');
    if(!running){ running = true; raf = requestAnimationFrame(loop); }
  });
  hero.addEventListener('mouseleave', function(){
    hero.classList.remove('has-cursor');
    tx = 0; ty = 0;
    if(!running){ running = true; raf = requestAnimationFrame(loop); }
  });
  hero.addEventListener('mousemove', function(e){
    var r = hero.getBoundingClientRect();
    tx = e.clientX - r.left;
    ty = e.clientY - r.top;
  });
  function loop(){
    cx += (tx - cx) * 0.12;
    cy += (ty - cy) * 0.12;
    glow.style.transform = 'translate(' + cx + 'px,' + cy + 'px) translate(-50%,-50%)';
    if(Math.abs(tx - cx) > 0.5 || Math.abs(ty - cy) > 0.5 || hero.classList.contains('has-cursor')){
      raf = requestAnimationFrame(loop);
    } else { running = false; }
  }
})();

/* ---- Orb mouse parallax ---- */
(function(){
  if(!window.matchMedia('(hover: hover)').matches) return;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var layer = document.querySelector('.orb-layer');
  if(!layer) return;
  var tx = 0, ty = 0, cx = 0, cy = 0, raf = null;
  window.addEventListener('mousemove', function(e){
    tx = (e.clientX / window.innerWidth - 0.5) * 2;
    ty = (e.clientY / window.innerHeight - 0.5) * 2;
    if(!raf) raf = requestAnimationFrame(loop);
  });
  function loop(){
    cx += (tx - cx) * 0.06;
    cy += (ty - cy) * 0.06;
    layer.style.transform = 'translate(' + (cx * 26) + 'px,' + (cy * 26) + 'px)';
    if(Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001){
      raf = requestAnimationFrame(loop);
    } else { raf = null; }
  }
})();

/* ---- Card 3D tilt ---- */
(function(){
  if(!window.matchMedia('(hover: hover)').matches) return;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.card').forEach(function(card){
    var shell = card.querySelector('.card__shell');
    if(!shell) return;
    var raf = null, rx = 0, ry = 0, trx = 0, try_ = 0;
    card.addEventListener('mousemove', function(e){
      var r = card.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width;
      var py = (e.clientY - r.top) / r.height;
      trx = (0.5 - py) * 8;
      try_ = (px - 0.5) * 8;
      if(!raf) raf = requestAnimationFrame(loop);
    });
    card.addEventListener('mouseleave', function(){
      trx = 0; try_ = 0;
      if(!raf) raf = requestAnimationFrame(loop);
    });
    function loop(){
      rx += (trx - rx) * 0.18;
      ry += (try_ - ry) * 0.18;
      shell.style.transform = 'rotateX(' + rx + 'deg) rotateY(' + ry + 'deg)';
      if(Math.abs(trx - rx) > 0.05 || Math.abs(try_ - ry) > 0.05){
        raf = requestAnimationFrame(loop);
      } else { raf = null; }
    }
  });
})();

/* ---- Magnetic primary button ---- */
(function(){
  if(!window.matchMedia('(hover: hover)').matches) return;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var btn = document.querySelector('.btn--primary');
  if(!btn) return;
  btn.addEventListener('mouseenter', function(){ btn.style.transition = 'box-shadow .3s, background .3s'; });
  btn.addEventListener('mousemove', function(e){
    var r = btn.getBoundingClientRect();
    var x = e.clientX - r.left - r.width / 2;
    var y = e.clientY - r.top - r.height / 2;
    btn.style.transform = 'translate(' + (x * 0.22) + 'px,' + (y * 0.28) + 'px)';
  });
  btn.addEventListener('mouseleave', function(){ btn.style.transition = ''; btn.style.transform = ''; });
})();

/* ---- Animated stat counters ---- */
(function(){
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var nums = document.querySelectorAll('.stat__num');
  if(!nums.length) return;
  function animate(el){
    var m = el.textContent.match(/^(\d+)([\s\S]*)$/);
    if(!m) return;
    var target = parseInt(m[1], 10);
    var suffix = m[2];
    var t0 = null, dur = 1400;
    function step(ts){
      if(!t0) t0 = ts;
      var p = Math.min((ts - t0) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if(p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(en.isIntersecting){ animate(en.target); io.unobserve(en.target); }
      });
    }, {threshold:0.6});
    nums.forEach(function(n){ io.observe(n); });
  } else { nums.forEach(animate); }
})();

/* ---- Track card clicks to Supabase ---- */
(function(){
  if(!window.SUPABASE_URL || !window.SUPABASE_ANON_KEY) return;
  var cards = document.querySelectorAll('.card[data-slug]');
  if(!cards.length) return;
  var url = window.SUPABASE_URL + '/rest/v1/festival_card_clicks';
  var headers = {
    'apikey': window.SUPABASE_ANON_KEY,
    'Authorization': 'Bearer ' + window.SUPABASE_ANON_KEY,
    'Content-Type': 'application/json',
    'Prefer': 'return=minimal'
  };
  cards.forEach(function(card){
    card.addEventListener('click', function(){
      var slug = card.getAttribute('data-slug');
      var title = card.getAttribute('data-title') || slug;
      var payload = JSON.stringify({ card_slug: slug, card_title: title });
      // sendBeacon works even when the page is navigating away
      var blob = new Blob([payload], { type: 'application/json' });
      if(navigator.sendBeacon){
        navigator.sendBeacon(url, blob);
      } else {
        fetch(url, { method: 'POST', headers: headers, body: payload, keepalive: true }).catch(function(){});
      }
    }, { capture: true });
  });
})();
