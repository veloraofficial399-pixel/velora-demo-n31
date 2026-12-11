/* "Scroll down" hint shown once the opening is over; it goes on the first scroll. */
(function () {
  var S = document.currentScript;
  if (!S || window.__vlScrollHint) return;
  window.__vlScrollHint = 1;
  var inFrame; try { inFrame = window.top !== window.self; } catch (e) { inFrame = true; }
  if (inFrame && !/[?&]vlguest=1(&|$)/.test(location.search)) return;

  var D = S.dataset, WAIT = D.wait ? +D.wait : 1600, FOOT = D.bottom ? +D.bottom : 14, TOP = D.top ? +D.top : 0.12;
  var LABEL = D.label || 'Scroll down', SHORT = D.short || 'Scroll';
  var host = null, pill = null, state = 0, readyAt = 0, base = 0, tick = 0, look = 0, touchY = null, mode = 'full', dims = {}, seen2 = 0;
  /* state: 0 waiting for the opening, 1 opening over (a moment more), 2 showing, 3 gone */

  function docScroll(s) { return s === document.scrollingElement || s === document.documentElement || s === document.body; }
  function scroller() { var s = null; if (D.scroller) try { s = document.querySelector(D.scroller); } catch (e) {} return s || document.scrollingElement || document.documentElement; }
  function pageY() { var s = scroller(); return docScroll(s) ? (window.pageYOffset || s.scrollTop || 0) : s.scrollTop; }
  function canScroll() {
    var s = scroller(), h, b, c;
    if (!s || !document.body) return false;
    if (docScroll(s)) {
      h = getComputedStyle(document.documentElement); b = getComputedStyle(document.body);
      if (/hidden|clip/.test(h.overflowY) || /hidden|clip/.test(b.overflowY) || b.position === 'fixed') return false;
      return Math.max(s.scrollHeight, document.body.scrollHeight) > innerHeight + 40;
    }
    c = getComputedStyle(s);
    return !/hidden|clip/.test(c.overflowY) && s.scrollHeight > s.clientHeight + 40;
  }
  function opened() {
    if (D.tap && !tapped) return false;
    if (D.done) { try { if (!document.querySelector(D.done)) return false; } catch (e) { return false; } }
    if (D.gone) { try { var g = document.querySelector(D.gone); if (g && g.getClientRects().length && getComputedStyle(g).visibility === 'visible') return false; } catch (e) { return false; } }
    return canScroll();
  }
  /* designs whose opening leaves no sign on the page: the guest's tap on the opening is the sign */
  var tapped = false;
  if (D.tap) document.addEventListener('click', function (e) { try { if (e.target && e.target.closest && e.target.closest(D.tap)) tapped = true; } catch (x) {} }, true);

  /* ---------- what it must not sit on ---------- */
  var SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEMPLATE: 1, TITLE: 1, OPTION: 1, DEFS: 1 };
  var CTL = { BUTTON: 1, A: 1, INPUT: 1, SELECT: 1, TEXTAREA: 1, AUDIO: 1, LABEL: 1, SUMMARY: 1 };
  var MEDIA = { IMG: 1, VIDEO: 1, CANVAS: 1, PICTURE: 1, SVG: 1, IFRAME: 1 };
  function obstacles() {
    var W = innerWidth, H = innerHeight, hard = [], soft = [], A = new Map(), ign = [];
    function seen(r) { return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < H && r.right > 0 && r.left < W; }
    function alpha(e) {   // how visible an element is: its own opacity times its parents'
      if (!e || e.nodeType !== 1) return 1;
      var v = A.get(e); if (v !== undefined) return v;
      var cs = getComputedStyle(e);
      v = cs.display === 'none' ? 0 : (parseFloat(cs.opacity) || 0) * alpha(e.parentElement);
      A.set(e, v); return v;
    }
    function shown(e) { return alpha(e) >= 0.08 && getComputedStyle(e).visibility === 'visible'; }
    function ignored(e) { for (var i = 0; i < ign.length; i++) if (ign[i].contains(e)) return true; return false; }
    if (D.ignore) try { ign = [].slice.call(document.querySelectorAll(D.ignore)); } catch (e) {}
    /* every line of text on the screen */
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), n, p, rg = document.createRange(), rs, i, k, any;
    while ((n = w.nextNode())) {
      if (!/\S/.test(n.nodeValue)) continue;
      p = n.parentElement; if (!p || SKIP[p.tagName.toUpperCase()]) continue;
      rg.selectNodeContents(n); rs = rg.getClientRects(); any = false;
      for (i = 0; i < rs.length; i++) if (seen(rs[i])) { any = true; break; }
      if (!any || ignored(p) || !shown(p)) continue;
      for (k = 0; k < rs.length; k++) if (seen(rs[k])) hard.push(rs[k]);
    }
    /* buttons, links and small things fixed to the screen (the music button), thin lines and the edges of framed boxes;
       photos only as a last choice */
    var all = document.body.getElementsByTagName('*'), e, t, r, area, cs, ctl, line;
    for (i = 0; i < all.length; i++) {
      e = all[i]; t = e.tagName.toUpperCase();
      if (SKIP[t]) continue;
      r = e.getBoundingClientRect(); if (!seen(r)) continue;
      area = r.width * r.height;
      if (area > W * H * 0.45) {   // whole sections and backgrounds: only a frame drawn round them counts
        if (!MEDIA[t] && !ignored(e)) edges(e, r, getComputedStyle(e), hard, shown);
        continue;
      }
      ctl = CTL[t] === 1 || e.getAttribute('role') === 'button' || e.hasAttribute('onclick');
      line = (r.height <= 4 && r.width >= 16) || (r.width <= 4 && r.height >= 16) || t === 'HR';
      if (!ctl && !MEDIA[t]) {
        cs = getComputedStyle(e);
        if (area < W * H * 0.2) ctl = cs.pointerEvents !== 'none' && (cs.position === 'fixed' || cs.position === 'sticky' || cs.cursor === 'pointer');
        if (!ctl && !line && !ignored(e)) edges(e, r, cs, hard, shown);
      }
      if (MEDIA[t] && r.height <= 40 && r.width >= r.height * 4) line = true;   // a drawn divider or ornament strip
      if (ctl || line) { if (!ignored(e) && shown(e)) hard.push(r); }
      else if (MEDIA[t] && !ignored(e) && shown(e)) soft.push(r);
    }
    if (D.avoid) try { [].forEach.call(document.querySelectorAll(D.avoid), function (e) { var r = e.getBoundingClientRect(); if (seen(r) && shown(e)) hard.push(r); }); } catch (e) {}
    if (inFrame) hard = hard.concat(over());
    return { hard: hard, soft: soft };
  }
  /* a box drawn with a border or filled with a colour (a band, a panel): each of its sides is a line it must not cross,
     so it sits wholly inside such a box or wholly outside it */
  function edges(e, r, cs, out, shown) {
    var bt = parseFloat(cs.borderTopWidth) || 0, bb = parseFloat(cs.borderBottomWidth) || 0, bl = parseFloat(cs.borderLeftWidth) || 0, br = parseFloat(cs.borderRightWidth) || 0;
    var m = /rgba?\(([^)]*)\)/.exec(cs.backgroundColor || ''), a = 0, q;
    if (m) { q = m[1].split(/[,\s/]+/).filter(Boolean); a = q.length > 3 ? parseFloat(q[3]) : 1; }
    if (a >= 0.15 && r.width * r.height >= 1500 && shown(e)) {
      out.push({ left: r.left, right: r.right, top: r.top, bottom: r.top + 2 }, { left: r.left, right: r.right, top: r.bottom - 2, bottom: r.bottom },
               { left: r.left, right: r.left + 2, top: r.top, bottom: r.bottom }, { left: r.right - 2, right: r.right, top: r.top, bottom: r.bottom });
      return;
    }
    if (!(bt || bb || bl || br)) return;
    function ink(s, c) { return s !== 'none' && s !== 'hidden' && !/rgba\([^)]*,\s*0\)|transparent/.test(c); }
    if (!shown(e)) return;
    if (bt && ink(cs.borderTopStyle, cs.borderTopColor)) out.push({ left: r.left, right: r.right, top: r.top, bottom: r.top + bt });
    if (bb && ink(cs.borderBottomStyle, cs.borderBottomColor)) out.push({ left: r.left, right: r.right, top: r.bottom - bb, bottom: r.bottom });
    if (bl && ink(cs.borderLeftStyle, cs.borderLeftColor)) out.push({ left: r.left, right: r.left + bl, top: r.top, bottom: r.bottom });
    if (br && ink(cs.borderRightStyle, cs.borderRightColor)) out.push({ left: r.right - br, right: r.right, top: r.top, bottom: r.bottom });
  }
  /* inside a framed preview: the part of the page that is off the phone's screen counts as taken */
  function over() {
    var out = [], fe = null, pd = null, pw, fr, sx, sy, all, i, e, r, cs, vh;
    try { fe = window.frameElement; pd = fe && fe.ownerDocument; pw = pd && pd.defaultView; } catch (x) { return out; }
    if (!fe || !pd || !pd.body || !pw) return out;
    fr = fe.getBoundingClientRect(); if (!fr.width || !fr.height) return out;
    sx = fr.width / (fe.clientWidth || fr.width) || 1; sy = fr.height / (fe.clientHeight || fr.height) || 1;
    function map(a) { return { left: (a.left - fr.left) / sx, right: (a.right - fr.left) / sx, top: (a.top - fr.top) / sy, bottom: (a.bottom - fr.top) / sy }; }
    vh = pw.innerHeight; if (fr.bottom > vh) out.push(map({ left: fr.left, right: fr.right, top: vh, bottom: fr.bottom }));
    if (fr.top < 0) out.push(map({ left: fr.left, right: fr.right, top: fr.top, bottom: 0 }));
    all = pd.body.getElementsByTagName('*');
    for (i = 0; i < all.length; i++) {
      e = all[i]; if (e === fe || e.contains(fe) || fe.contains(e)) continue;
      r = e.getBoundingClientRect(); if (!r.width || !r.height) continue;
      if (r.right <= fr.left || r.left >= fr.right || r.bottom <= fr.top || r.top >= fr.bottom) continue;
      if (r.width * r.height > fr.width * fr.height * 0.5) continue;
      cs = pw.getComputedStyle(e);
      if (cs.visibility !== 'visible' || (parseFloat(cs.opacity) || 0) < 0.05) continue;
      if (!(CTL[e.tagName.toUpperCase()] || /fixed|absolute|sticky/.test(cs.position))) continue;
      out.push(map(r));
    }
    return out;
  }
  function cover(b, list) {
    var s = 0, i, r, x, y;
    for (i = 0; i < list.length; i++) {
      r = list[i]; x = Math.min(b.r, r.right) - Math.max(b.l, r.left); y = Math.min(b.b, r.bottom) - Math.max(b.t, r.top);
      if (x > 0 && y > 0) s += x * y;
    }
    return s;
  }
  /* the free place it likes best: low on the screen, centred, with its words. Higher up, in a corner, with the short
     word or with the arrow alone each cost a little, so it takes the first of those only when the others would sit on
     something. */
  var MODES = { full: 0, row: 40, short: 70, mini: 150 };
  function spot(ob) {
    var W = innerWidth, H = innerHeight, M = 6, best = null, m, d, xs, x, y, b, hard, cost, xi;
    for (m in MODES) {
      d = dims[m]; if (!d || !d.w) continue;
      xs = [(W - d.w) / 2, 12, W - d.w - 12];
      for (xi = 0; xi < xs.length; xi++) {
        x = xs[xi]; if (x < 0) continue;
        for (y = H - d.h - FOOT; y >= H * TOP; y -= 4) {
          if (MODES[m] && y + d.h < H * 0.7) break;   // the one-line, short-word and arrow-only kinds only low on the screen
          b = { l: x - M, t: y - M, r: x + d.w + M, b: y + d.h + M };
          hard = cover(b, ob.hard);
          if (best && hard > best.hard) continue;
          cost = (H - d.h - FOOT - y) + (y + d.h / 2 < H * 0.5 ? 350 : 0) + 120 * cover(b, ob.soft) / (d.w * d.h) + (xi ? 260 : 0) + MODES[m];
          if (!best || hard < best.hard || cost < best.cost) best = { x: x, y: y, hard: hard, cost: cost, m: m };
        }
      }
    }
    return best;
  }
  function place() {
    if (!host || state !== 2) return;
    var best = spot(obstacles()), was = mode;
    if (!best) return;
    mode = best.m;
    host.style.setProperty('left', Math.round(best.x) + 'px', 'important');
    host.style.setProperty('top', Math.round(best.y) + 'px', 'important');
    if (pill.classList.contains('in')) pill.className = 'h in ' + mode + (was !== mode ? ' swap' : '');
  }
  function clash() {   // does anything sit under it now?
    var r = pill.getBoundingClientRect(), b = { l: r.left - 3, t: r.top - 3, r: r.right + 3, b: r.bottom + 3 };
    if (r.bottom > innerHeight - 4 || r.right > innerWidth || r.left < 0) return true;
    return cover(b, obstacles().hard) > 0;
  }

  /* ---------- its look ---------- */
  function css() {
    var c = D.color || '#6b4a2b', bg = D.bg || 'none', sh = D.shadow || 'none';
    var font = D.font || (document.body ? getComputedStyle(document.body).fontFamily : 'serif');
    var up = D['case'] === 'none' ? 'none' : 'uppercase', fs = (D.size ? +D.size : 11) + 'px', fw = D.weight || '500';
    return ':host{all:initial}'
      + '.h{display:flex;flex-direction:column;align-items:center;gap:1px;box-sizing:border-box;padding:' + (bg === 'none' ? '4px 10px' : '7px 15px 4px') + ';border-radius:999px;background:' + bg + ';color:' + c + ';font-family:' + font + ';cursor:pointer;pointer-events:auto;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;opacity:0;transform:translateY(10px);transition:opacity .8s ease,transform .8s ease}'
      + '.h.in{opacity:1;transform:none}.h.out{opacity:0;transform:translateY(-6px);transition-duration:.45s}'
      + '.h.swap{animation:sw .5s ease}@keyframes sw{from{opacity:0}to{opacity:1}}'
      + '.t{display:block;font-size:' + fs + ';font-weight:' + fw + ';letter-spacing:' + (up === 'none' ? '.05em' : '.24em') + ';text-transform:' + up + ';line-height:1.25;white-space:nowrap;text-shadow:' + sh + ';margin-right:' + (up === 'none' ? '0' : '-.24em') + '}'
      + '.t::before{content:' + JSON.stringify(LABEL) + '}.h.short .t::before{content:' + JSON.stringify(SHORT) + '}'
      + '.h.mini{padding:5px 7px 3px}.h.mini .t{display:none}'
      + '.h.row{flex-direction:row;gap:7px;padding:' + (bg === 'none' ? '2px 10px' : '4px 14px') + '}.h.row svg{width:15px;height:15px;animation-name:br}'
      + '@keyframes br{0%,100%{transform:translateY(-1px)}50%{transform:translateY(3px)}}'
      + 'svg{display:block;width:20px;height:20px;overflow:visible;animation:b 1.9s ease-in-out infinite' + (sh !== 'none' ? ';filter:drop-shadow(0 1px 1.5px rgba(0,0,0,.35))' : '') + '}'
      + 'svg path{fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}svg path+path{opacity:.45}'
      + '@keyframes b{0%,100%{transform:translateY(-1px)}50%{transform:translateY(5px)}}'
      + '@media (prefers-reduced-motion:reduce){svg{animation:none}.h{transition:none}}';
  }
  function show() {
    state = 2; base = pageY();
    host = document.createElement('vl-scroll-hint');
    host.setAttribute('style', 'all:initial!important;position:fixed!important;left:0px!important;top:-300px!important;z-index:2147483000!important;display:block!important;margin:0!important;padding:0!important;border:0!important;pointer-events:none!important;visibility:visible!important;opacity:1!important;transform:none!important;transition:none!important');
    var root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
    root.innerHTML = '<style>' + css() + '</style><div class="h full" role="button" tabindex="0" aria-label="' + LABEL.replace(/[<>"&]/g, '') + '"><span class="t"></span>'
      + '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 6.5l5 5 5-5"/><path d="M5 11.5l5 5 5-5"/></svg></div>';
    pill = root.querySelector('.h');
    document.documentElement.appendChild(host);
    for (var m in MODES) { pill.className = 'h ' + m; dims[m] = { w: pill.offsetWidth, h: pill.offsetHeight }; }
    place();
    pill.className = 'h ' + mode;
    void host.offsetWidth;
    host.style.setProperty('transition', 'top .5s ease, left .5s ease', 'important');
    pill.addEventListener('click', down);
    pill.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); down(); } });
    requestAnimationFrame(function () { requestAnimationFrame(function () { if (state === 2) pill.className = 'h in ' + mode; }); });
    /* look again now and then; move only when something has sat under it for two looks in a row */
    look = setInterval(function () {
      if (state !== 2 || document.hidden) return;
      if (clash()) { if (++seen2 >= 2) { seen2 = 0; place(); } } else seen2 = 0;
    }, 900);
    addEventListener('resize', place);
  }
  function down() {
    var s = scroller(), by = Math.round(innerHeight * 0.85);
    try { if (docScroll(s)) window.scrollBy({ top: by, behavior: 'smooth' }); else s.scrollBy({ top: by, behavior: 'smooth' }); }
    catch (e) { if (docScroll(s)) window.scrollBy(0, by); else s.scrollTop += by; }
    hide();
  }
  function hide() {
    if (state === 3) return;
    var was = state; state = 3;
    clearInterval(tick); clearInterval(look);
    removeEventListener('resize', place);
    if (was === 2 && pill) {
      pill.className = 'h out ' + mode;
      setTimeout(function () { if (host && host.parentNode) host.parentNode.removeChild(host); }, 600);
    }
  }

  /* ---------- the guest's first scroll ---------- */
  function moved(e) {
    if (state === 0 || state === 3) return;
    var t = e && e.target;
    if (t && t.nodeType === 1 && !docScroll(t) && t !== scroller()) {
      if (t.clientHeight > innerHeight * 0.5 && t.scrollTop > 24) hide();   // a page that scrolls inside a box
      return;
    }
    if (Math.abs(pageY() - base) > 24) hide();
  }
  document.addEventListener('scroll', moved, { capture: true, passive: true });
  addEventListener('wheel', function (e) { if ((state === 1 || state === 2) && Math.abs(e.deltaY) > 2) hide(); }, { passive: true });
  addEventListener('touchstart', function (e) { touchY = e.touches && e.touches[0] ? e.touches[0].clientY : null; }, { passive: true });
  addEventListener('touchmove', function (e) { if ((state === 1 || state === 2) && touchY !== null && e.touches && e.touches[0] && Math.abs(e.touches[0].clientY - touchY) > 18) hide(); }, { passive: true });
  addEventListener('keydown', function (e) { if ((state === 1 || state === 2) && /^(ArrowDown|PageDown|End| )$/.test(e.key)) hide(); });

  /* ---------- wait for the opening ---------- */
  tick = setInterval(function () {
    if (state === 3) { clearInterval(tick); return; }
    if (document.hidden || state === 2) return;
    var on = opened();
    if (state === 0 && on) { state = 1; readyAt = Date.now(); base = pageY(); }
    else if (state === 1 && !on) state = 0;
    else if (state === 1 && Date.now() - readyAt >= WAIT) {
      clearInterval(tick);
      if (Math.abs(pageY() - base) > 60) { hide(); return; }   // already on their way down
      show();
    }
  }, 300);
})();
