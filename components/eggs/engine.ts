// @ts-nocheck
/* PHNTM easter eggs engine.
 * Ported from the Claude Design handoff (design_handoff_footer_easter_eggs/eggs/*.js).
 * Algorithms, timings and copy are kept verbatim; changes are limited to:
 *  - singleton install on the client (Next.js), asset paths under /brand
 *  - PHNTM View selectors mapped to the site's markup
 *  - Color Mode wraps text nodes (not innerHTML) so React-owned DOM survives
 *  - footer/header bindings + found-tracking live in React (Footer, EasterEggs)
 *  - review-only index panel removed
 */

export type Eggs = {
  RM: boolean;
  view: (on?: boolean) => void;
  rgb: (on?: boolean, from?: Element | null) => void;
  icons: (index?: number, from?: Element | null) => void;
  mirror: (from?: Element | null) => void;
  freq: (from?: Element | null) => void;
  toast: (m: string) => void;
  drawIco: (c: HTMLCanvasElement) => void;
  preload: () => void;
  routeChange: () => void;
  state: () => { found: Record<string, 1>; rgbOn: boolean; viewOn: boolean };
  subscribe: (fn: () => void) => () => void;
};

let INSTANCE: Eggs | null = null;

export function getEggs(): Eggs | null {
  if (typeof window === "undefined") return null;
  if (!INSTANCE) INSTANCE = install();
  return INSTANCE;
}

export const EGG_KEYS = ["view", "rgb", "icons", "mirror", "freq"] as const;
const FOUND_KEY = "phntm-eggs-found";
const PORTAL_SRC = "/brand/portal-t.svg";
const SPRITE_SRC = "/brand/icons-set-white.svg";

function install(): Eggs {
  var E: any = {};
  var RM = (E.RM = matchMedia("(prefers-reduced-motion: reduce)").matches);
  var root = document.documentElement;

  /* ---------- state + subscriptions ---------- */
  var subs = new Set<() => void>();
  var F: Record<string, 1> = {};
  try { F = JSON.parse(localStorage.getItem(FOUND_KEY) || "null") || {}; } catch (e) {}
  var snap = { found: F, rgbOn: false, viewOn: false };
  function emit() { snap = { found: { ...F }, rgbOn: rgbOn, viewOn: viewOn }; subs.forEach(function (f) { f(); }); }
  E.state = function () { return snap; };
  E.subscribe = function (fn) { subs.add(fn); return function () { subs.delete(fn); }; };
  function mark(k) { if (F[k]) return; F[k] = 1; try { localStorage.setItem(FOUND_KEY, JSON.stringify(F)); } catch (e) {} emit(); }

  /* ---------- shared chrome: toast, view pill, reticle ---------- */
  var toastEl = document.createElement("div"); toastEl.className = "eg-toast"; toastEl.setAttribute("role", "status"); document.body.appendChild(toastEl);
  var tt;
  E.toast = function (m) { toastEl.textContent = m; toastEl.classList.add("on"); clearTimeout(tt); tt = setTimeout(function () { toastEl.classList.remove("on"); }, 2800); };

  var mode = document.createElement("div"); mode.className = "eg-mode"; mode.setAttribute("role", "status");
  mode.innerHTML = '<span class="mono"><i class="live"></i>PHNTM View · X for full x-ray</span><button type="button">Exit · Esc</button>';
  document.body.appendChild(mode);
  var ret = document.createElement("div"); ret.className = "eg-reticle"; ret.setAttribute("aria-hidden", "true"); ret.innerHTML = "<b></b><i></i><span class=\"mono\"></span>";
  document.body.appendChild(ret);

  /* full-screen layer used by Icon Explorer, Magic Mirror, Frequencies */
  E.layer = function (o) {
    var prev = document.activeElement;
    var el = document.createElement("div");
    el.className = "egl " + (o.cls || "");
    el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", o.label);
    el.innerHTML = '<div class="egl__bar"><span><i class="live"></i>' + o.label + '</span><span class="egl__mid">' + (o.mid || "") + '</span><button class="egl__x" type="button">Close <kbd>Esc</kbd></button></div><div class="egl__body"></div>';
    document.body.appendChild(el); root.classList.add("egl-open");
    var api = { el: el, body: el.querySelector(".egl__body"), onKey: null, closed: false };
    function key(e) { if (e.key === "Escape") { e.preventDefault(); api.close(); } else if (api.onKey) api.onKey(e); }
    api.close = function () {
      if (api.closed) return; api.closed = true;
      document.removeEventListener("keydown", key);
      if (o.onClose) o.onClose();
      el.classList.add("is-out");
      setTimeout(function () { el.remove(); if (!document.querySelector(".egl")) root.classList.remove("egl-open"); if (prev && prev.focus) prev.focus(); }, RM ? 0 : 300);
    };
    document.addEventListener("keydown", key);
    el.querySelector(".egl__x").addEventListener("click", api.close);
    setTimeout(function () { el.querySelector(".egl__x").focus(); }, 40);
    E._layer = api;
    return api;
  };

  /* ===== 01 PHNTM VIEW · x-ray of the whole page =====
   * The lens is a round window that moves with a compositor-only transform; the x-ray inside it
   * is painted once and counter-translated, so following the cursor never repaints the page. */
  var viewOn = false, full = false;
  var xr = document.createElement("div"); xr.className = "xr"; xr.setAttribute("aria-hidden", "true");
  var lens = document.createElement("div"); lens.className = "xr__lens";
  var vp = document.createElement("div"); vp.className = "xr__vp";
  var doc = document.createElement("div"); doc.className = "xr__doc";
  vp.appendChild(doc); lens.appendChild(vp); xr.appendChild(lens); document.body.appendChild(xr);
  var BOX = "header.site-head,main section,footer,.media,.reel,.work-card,.seclabel,.eg-ico,.fo-portal,.fo2__t,.fo2-tog,.fo4-wm,.fo-meta";
  var LABEL = "header.site-head,main section,footer,.media,.reel,.fo-portal";
  var TEXT = "h1,h2,h3,p,.seclabel span,.site-nav a,.nav-contact,.media__tag,.eg-foot__mail,.fo-meta>*,.fo2-tog__l,.fo2__name,.fo2__hint,.alink";
  var SKIP = ".egl,.xr,.eg-mode,.eg-toast,.eg-reticle,.mobile-nav,.preloader,.page-transition,[inert]";
  function vis(el) { var r = el.getBoundingClientRect(); return r.width > 2 && r.height > 2 && !el.closest(SKIP); }
  function abs(el) { var r = el.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height }; }
  function add(cls, r, html) { var n = document.createElement("div"); n.className = cls; n.style.cssText = "left:" + r.x + "px;top:" + r.y + "px;width:" + r.w + "px;height:" + r.h + "px"; if (html) n.innerHTML = html; doc.appendChild(n); return n; }
  function name(el) { return el.tagName.toLowerCase() + (el.classList[0] ? "." + el.classList[0] : ""); }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }
  function cueName(el) { if (el.matches("header")) return "HEADER"; if (el.matches("footer")) return "FOOTER"; if (el.matches(".media")) return "MEDIA"; if (el.matches(".reel")) return "REEL"; if (el.matches(".fo-portal")) return "PORTAL"; return (el.id || "SECTION").toUpperCase(); }
  function build() {
    var cue = 0; doc.innerHTML = ""; doc.style.height = document.documentElement.scrollHeight + "px";
    var wr = document.querySelector("main .wrap") || document.querySelector(".wrap"); if (wr) {
      var cs = getComputedStyle(wr), r = wr.getBoundingClientRect(), pl = parseFloat(cs.paddingLeft), inner = r.width - pl * 2, cols = '';
      for (var i = 0; i < 12; i++) cols += '<i style="left:' + (pl + (inner + 16) / 12 * i) + 'px;width:' + ((inner + 16) / 12 - 16) + 'px"></i>';
      add("xr__grid", { x: r.left, y: 0, w: r.width, h: document.documentElement.scrollHeight }, cols);
    }
    document.querySelectorAll(BOX).forEach(function (el) {
      if (!vis(el)) return; var r = abs(el);
      add("xr__b xr__b--box", r);
      if (el.matches(LABEL)) { var lb = add("xr__lb", { x: r.x, y: r.y, w: 0, h: 0 }); cue++; lb.textContent = "CUE " + String(cue).padStart(2, "0") + " · " + cueName(el) + " · " + Math.round(r.w) + "×" + Math.round(r.h); }
    });
    document.querySelectorAll("img,iframe,video").forEach(function (img) {
      if (!vis(img)) return; var r = abs(img), cs = getComputedStyle(img), f = (img.getAttribute("src") || "").split("?")[0].split("/").pop();
      var altRaw = img.alt || img.title || "", alt = altRaw.slice(0, 70) + (altRaw.length > 70 ? "…" : "");
      add("xr__b xr__b--img", r, '<svg viewBox="0 0 100 100" preserveAspectRatio="none"><line x1="0" y1="0" x2="100" y2="100"/><line x1="100" y1="0" x2="0" y2="100"/></svg>' +
        (r.w > 160 && r.h > 70 ? '<div class="xr__meta"><b>' + esc(f) + '</b><span>' + (img.naturalWidth || img.videoWidth || "?") + "×" + (img.naturalHeight || img.videoHeight || "?") + " src · " + Math.round(r.w) + "×" + Math.round(r.h) + " px · " + cs.objectFit + "</span>" + (alt ? "<span>alt “" + esc(alt) + "”</span>" : "") + "</div>" : ""));
    });
    document.querySelectorAll(TEXT).forEach(function (el) {
      if (!vis(el)) return; var r = abs(el), cs = getComputedStyle(el), fs = parseFloat(cs.fontSize);
      var t = add("xr__t", r); t.textContent = el.textContent;
      ["fontFamily", "fontSize", "fontWeight", "letterSpacing", "lineHeight", "textTransform", "textAlign", "paddingTop", "paddingLeft"].forEach(function (p) { t.style[p] = cs[p]; });
      t.style.webkitTextStroke = (fs > 28 ? 1 : 0.6) + "px rgba(244,241,234,.92)";
      if (el.matches("h1,h2,.lede")) { var sl = add("xr__lb xr__lb--soft", { x: r.x, y: r.y + r.h + 6, w: 0, h: 0 }); sl.textContent = el.tagName + " · " + Math.round(fs) + "/" + Math.round(parseFloat(cs.lineHeight) || fs) + " · " + cs.fontWeight + " · " + cs.fontFamily.split(",")[0].replace(/["']/g, ""); }
    });
    hov = document.createElement("div"); hov.className = "xr__hov"; doc.appendChild(hov); hovEl = null;
    sync();
  }
  var hov = null, hovEl = null;
  function measure(el) {
    if (!hov) return; if (el === hovEl) return; hovEl = el;
    if (!el) { hov.style.display = "none"; return; }
    var r = abs(el), p = el.parentElement && el.parentElement.closest(BOX), pr = p ? abs(p) : { x: 0, y: 0, w: document.documentElement.clientWidth, h: document.documentElement.scrollHeight };
    var L = Math.round(r.x - pr.x), T = Math.round(r.y - pr.y), R = Math.round(pr.x + pr.w - r.x - r.w), B = Math.round(pr.y + pr.h - r.y - r.h);
    hov.style.cssText = "display:block;left:" + r.x + "px;top:" + r.y + "px;width:" + r.w + "px;height:" + r.h + "px";
    hov.innerHTML = '<i class="w"><b>' + Math.round(r.w) + '</b></i><i class="h"><b>' + Math.round(r.h) + '</b></i>' +
      (L > 4 ? '<s class="l" style="width:' + L + 'px"><b>' + L + "</b></s>" : "") + (R > 4 ? '<s class="r" style="width:' + R + 'px"><b>' + R + "</b></s>" : "") +
      (T > 4 ? '<s class="t" style="height:' + T + 'px"><b>' + T + "</b></s>" : "") + (B > 4 ? '<s class="b" style="height:' + B + 'px"><b>' + B + "</b></s>" : "");
  }
  function sync() { doc.style.transform = "translate3d(" + -scrollX + "px," + -scrollY + "px,0)"; }
  var rulers = document.createElement("div"); rulers.className = "xr-rule"; rulers.setAttribute("aria-hidden", "true");
  rulers.innerHTML = '<div class="xr-rule__x"><i></i></div><div class="xr-rule__y"><i></i></div><div class="xr-rule__c"></div>';
  var tick = document.createElement("div"); tick.className = "xr-tick"; tick.setAttribute("aria-hidden", "true");
  var scan = document.createElement("div"); scan.className = "xr__scan"; vp.appendChild(scan);
  document.body.appendChild(rulers); document.body.appendChild(tick);
  var rx = rulers.querySelector(".xr-rule__x"), ry = rulers.querySelector(".xr-rule__y"), rxi = null, ryi = null;
  function rulerMarks() {
    var w = innerWidth, h = innerHeight, sx = "", sy = "";
    for (var x = 0; x < w; x += 100) sx += '<span style="left:' + x + 'px">' + (x + Math.round(scrollX)) + "</span>";
    var oy = scrollY % 100; for (var y = -oy; y < h; y += 100) sy += '<span style="top:' + y + 'px">' + Math.round(y + scrollY) + "</span>";
    rx.innerHTML = '<i></i>' + sx; ry.innerHTML = '<i></i>' + sy; rxi = rx.querySelector("i"); ryi = ry.querySelector("i");
    ry.style.backgroundPositionY = -oy + "px";
    rxi.style.transform = "translateX(" + px + "px)"; ryi.style.transform = "translateY(" + py + "px)";
  }
  var t0 = 0, frames = 0, fps = 60, lastF = 0, tRaf = 0, nodes = 0, lastTick = 0;
  function ticker(now) {
    frames++; if (now - lastF > 500) { fps = Math.round(frames * 1000 / (now - lastF)); frames = 0; lastF = now; }
    if (now - lastTick > 250) {
      lastTick = now;
      var el = Math.floor((now - t0) / 1000), sd = Math.round(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight) * 100);
      tick.innerHTML = "<span>PHNTM VIEW</span><span>VIEWPORT " + innerWidth + "×" + innerHeight + "</span><span>SCROLL " + String(sd).padStart(3, "0") + "%</span><span>NODES " + nodes + "</span><span>FPS " + fps + "</span><span>T+" + String(Math.floor(el / 60)).padStart(2, "0") + ":" + String(el % 60).padStart(2, "0") + "</span><span>" + (full ? "FULL · X" : "LENS · X") + "</span>";
    }
    tRaf = requestAnimationFrame(ticker);
  }
  /* lens geometry: radius matches the design's clamp(170px,19vw,280px); 120px on touch */
  var LR = 200, px = innerWidth / 2, py = innerHeight / 2, pend = false, morphing = null;
  var COARSE = matchMedia("(pointer:coarse)").matches;
  function lensR() { LR = COARSE ? 120 : Math.max(170, Math.min(280, innerWidth * 0.19)); xr.style.setProperty("--lr", LR + "px"); }
  function place() {
    lens.style.transform = "translate3d(" + (px - LR) + "px," + (py - LR) + "px,0)";
    vp.style.transform = "translate3d(" + (LR - px) + "px," + (LR - py) + "px,0)";
    if (rxi) rxi.style.transform = "translateX(" + px + "px)";
    if (ryi) ryi.style.transform = "translateY(" + py + "px)";
    ret.style.transform = "translate3d(" + px + "px," + py + "px,0)";
  }
  var lastHitTest = 0;
  function apply() {
    pend = false; if (!viewOn) return;
    var now = performance.now(); if (now - lastHitTest < 40) return; lastHitTest = now;
    var el = document.elementFromPoint(px, py);
    measure(el && el.closest ? el.closest(BOX) : null);
    ret.querySelector("span").textContent = (el ? name(el).toUpperCase() : "") + "  " + Math.round(px + scrollX) + "," + Math.round(py + scrollY);
  }
  /* move the lens immediately (transforms only); element hit-testing waits for the next frame */
  function point(x, y) { px = x; py = y; if (!xr.classList.contains("is-lens")) xr.classList.add("is-lens"); if (!ret.classList.contains("on")) ret.classList.add("on"); place(); if (!pend) { pend = true; requestAnimationFrame(apply); } }
  /* grow the lens into the full x-ray (or shrink back) with a one-off clip animation */
  function setWide(on) { xr.classList.toggle("is-wide", on); }
  function morph(toFull, dur) {
    if (morphing) { morphing.cancel(); morphing = null; }
    var big = Math.hypot(innerWidth, innerHeight) + 40;
    setWide(true);
    if (RM) { if (!toFull) setWide(false); place(); return; }
    var a = lens.animate([{ clipPath: "circle(" + (toFull ? LR : big) + "px at " + px + "px " + py + "px)" }, { clipPath: "circle(" + (toFull ? big : LR) + "px at " + px + "px " + py + "px)" }], { duration: dur || 550, easing: "cubic-bezier(.16,1,.3,1)" });
    morphing = a;
    var done = function () { if (morphing !== a) return; morphing = null; if (!toFull && !full) { setWide(false); place(); } };
    a.onfinish = done;
    setTimeout(function () { if (morphing === a) { a.cancel(); done(); } }, (dur || 550) + 150);
  }
  function view(on) {
    var next = on === undefined ? !viewOn : !!on;
    if (next === viewOn && !next) return;
    viewOn = next;
    root.classList.toggle("is-view", viewOn); mode.classList.toggle("on", viewOn);
    if (viewOn) {
      lensR(); build(); rulerMarks(); nodes = document.querySelectorAll("body *").length; t0 = lastF = performance.now(); cancelAnimationFrame(tRaf); tRaf = requestAnimationFrame(ticker);
      if (px < 0 || px > innerWidth || py < 0 || py > innerHeight) { px = innerWidth / 2; py = innerHeight / 2; }
      place(); xr.classList.add("is-lens"); ret.querySelector("b").style.cssText = "width:" + LR * 2 + "px;height:" + LR * 2 + "px";
      if (!RM) { setWide(true); xr.classList.add("is-boot"); setTimeout(function () { xr.classList.remove("is-boot"); if (viewOn && !full) morph(false, 700); }, 1150); }
      E.toast(COARSE ? "PHNTM View on. Drag to move the lens. Double-tap the logo to exit." : "PHNTM View on. Press X to see everything.");
    }
    else { full = false; if (morphing) { morphing.cancel(); morphing = null; } cancelAnimationFrame(tRaf); measure(null); hovEl = null; xr.classList.remove("is-lens", "is-wide", "is-boot"); ret.classList.remove("on", "full"); }
    emit();
  }
  document.addEventListener("pointermove", function (e) { if (viewOn) point(e.clientX, e.clientY); }, { passive: true });
  document.addEventListener("pointerdown", function (e) { if (viewOn && e.pointerType !== "mouse") point(e.clientX, e.clientY); });
  document.addEventListener("touchmove", function (e) { if (viewOn && e.touches[0]) point(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
  document.documentElement.addEventListener("pointerleave", function () { if (viewOn && !full) { xr.classList.remove("is-lens"); ret.classList.remove("on"); } });
  window.addEventListener("scroll", function () { if (viewOn) { sync(); rulerMarks(); } }, { passive: true });
  var rz; window.addEventListener("resize", function () { if (!viewOn) return; clearTimeout(rz); rz = setTimeout(function () { lensR(); build(); rulerMarks(); place(); }, 200); });
  document.addEventListener("keydown", function (e) {
    if (!viewOn || document.querySelector(".egl")) return;
    var tg = e.target; if (tg && (tg.tagName === "INPUT" || tg.tagName === "TEXTAREA" || tg.isContentEditable)) return;
    if (e.key === "x" || e.key === "X") { full = !full; ret.classList.toggle("full", full); morph(full); }
    if (e.key === "Escape") view(false);
  });
  mode.querySelector("button").addEventListener("click", function () { view(false); });

  /* ===== 02 COLOR MODE · a cursor that paints letters, which fade back to ink =====
   * Every visible text node on the site is split into letters. The original text node stays in
   * place (emptied) so React can still update or remove it; a MutationObserver mirrors those
   * changes and wraps any text that appears later (new pages, dynamic content). */
  var rgbOn = false;
  var EXCL = "script,style,noscript,svg,textarea,input,select,option,iframe,canvas,video,template,.egl,.xr,.xr-rule,.xr-tick,.eg-toast,.eg-mode,.eg-reticle,.preloader,.page-transition,.toast,.fo-found,.ix-zoom,.mm-zoom,[data-no-rgb],.rt,nextjs-portal";
  var RECS = new Set();
  function fill(rt, text) {
    rt.textContent = "";
    text.split(/(\s+)/).forEach(function (wd) {
      if (!wd) return;
      if (/^\s+$/.test(wd)) { rt.appendChild(document.createTextNode(wd)); return; }
      var rw = document.createElement("span"); rw.className = "rw";
      for (var ch of wd) { var rl = document.createElement("span"); rl.className = "rl"; rl.textContent = ch; rw.appendChild(rl); }
      rt.appendChild(rw);
    });
  }
  function wrapText(tn) {
    if (tn._rgb || !/\S/.test(tn.nodeValue || "")) return;
    var p = tn.parentElement; if (!p || p.closest(EXCL)) return;
    var rt = document.createElement("span"); rt.className = "rt";
    var rec = { tn: tn, rt: rt, text: tn.nodeValue };
    fill(rt, rec.text);
    p.insertBefore(rt, tn.nextSibling);
    tn._rgb = rec; tn.nodeValue = "";
    p.setAttribute("data-rgbw", "");
    RECS.add(rec);
  }
  function wrapIn(node) {
    if (node.nodeType === 3) { wrapText(node); return; }
    if (node.nodeType !== 1 || (node.closest && node.closest(EXCL))) return;
    var w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, null), list = [], n;
    while ((n = w.nextNode())) list.push(n);
    list.forEach(wrapText);
  }
  function dropRec(rec) { if (rec.rt.parentNode) rec.rt.parentNode.removeChild(rec.rt); rec.tn._rgb = null; RECS.delete(rec); }
  var mo = new MutationObserver(function (muts) {
    muts.forEach(function (m) {
      if (m.type === "characterData") {
        var rec = m.target._rgb;
        if (rec && m.target.nodeValue !== "") { rec.text = m.target.nodeValue; fill(rec.rt, rec.text); m.target.nodeValue = ""; }
        return;
      }
      m.removedNodes.forEach(function (n) { if (n.nodeType === 3 && n._rgb) dropRec(n._rgb); });
      if (rgbOn) m.addedNodes.forEach(function (n) { if (n.nodeType === 1 && n.classList && n.classList.contains("rt")) return; if (n.isConnected) wrapIn(n); });
    });
  });
  function wrapAll() { wrapIn(document.body); mo.observe(document.body, { childList: true, subtree: true, characterData: true }); }
  function unwrap() {
    mo.disconnect();
    RECS.forEach(function (rec) { if (rec.tn.nodeValue === "") rec.tn.nodeValue = rec.text; dropRec(rec); });
    RECS.clear();
    document.querySelectorAll("[data-rgbw]").forEach(function (el) { el.removeAttribute("data-rgbw"); });
  }
  var hue = 0, lastHit = null;
  function paint(s) {
    hue = (hue % 6) + 1;
    s.classList.remove("hot"); void s.offsetWidth;
    s.className = "rl hot c" + hue;
    clearTimeout(s._t); s._t = setTimeout(function () { s.className = "rl"; }, 2500);
  }
  function rgbMove(e) {
    if (!rgbOn) return;
    var t = document.elementFromPoint(e.clientX, e.clientY);
    var s = t && t.classList && t.classList.contains("rl") ? t : null;
    if (!s && t && t.closest && t.closest("[data-rgbw]")) {
      var best = null, bd = 18; t.closest("[data-rgbw]").querySelectorAll(".rl").forEach(function (x) { var r = x.getBoundingClientRect(), d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)); if (d < bd) { bd = d; best = x; } }); s = best;
    }
    if (s && s !== lastHit) paint(s);
    lastHit = s;
  }
  function rgb(on, from) {
    var next = on === undefined ? !rgbOn : !!on;
    if (next === rgbOn && !next) return;
    rgbOn = next;
    root.classList.toggle("is-rgb", rgbOn);
    if (rgbOn) { wrapAll(); burst(from); E.toast(COARSE ? "Color mode on. Drag across the words." : "Color mode on. Move across the words."); }
    else { lastHit = null; unwrap(); }
    emit();
  }
  function burst(from) {
    if (RM) return;
    var br = from && from.getBoundingClientRect ? from.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
    var ox = br.left + br.width / 2, oy = br.top + br.height / 2, max = 0;
    var ring = document.createElement("div"); ring.className = "rgb-ring"; ring.style.left = ox + "px"; ring.style.top = oy + "px"; document.body.appendChild(ring);
    setTimeout(function () { ring.remove(); }, 1900);
    /* read every position first, then write, so the wave costs one layout instead of one per letter */
    var hits = [];
    document.querySelectorAll(".rl").forEach(function (s) {
      var r = s.getBoundingClientRect(); if (r.bottom < -200 || r.top > innerHeight + 200 || (!r.width && !r.height)) return;
      var d = Math.hypot(r.left + r.width / 2 - ox, r.top + r.height / 2 - oy); if (d > max) max = d;
      hits.push([s, d]);
    });
    hits.forEach(function (h) { var c = 1 + (Math.floor(h[1] / 70) % 6); h[0].style.setProperty("--d", (h[1] * 0.55) + "ms"); h[0].style.setProperty("--wc", "var(--rgb" + c + ")"); h[0].classList.remove("wave"); });
    void document.body.offsetWidth;
    hits.forEach(function (h) { h[0].classList.add("wave"); });
    setTimeout(function () { document.querySelectorAll(".rl.wave").forEach(function (s) { s.classList.remove("wave"); }); }, max * 0.55 + 1800);
  }
  document.addEventListener("pointermove", rgbMove, { passive: true });
  document.addEventListener("touchmove", function (e) { if (rgbOn && e.touches[0]) rgbMove(e.touches[0]); }, { passive: true });
  document.addEventListener("touchstart", function (e) { if (rgbOn && e.touches[0]) rgbMove(e.touches[0]); }, { passive: true });

  /* route change (client-side navigation): drop the x-ray (layout changed); color mode re-wraps via its observer, this is a safety pass */
  E.routeChange = function () {
    if (E._layer && !E._layer.closed) E._layer.close();
    if (viewOn) view(false);
    if (rgbOn) { RECS.forEach(function (r) { if (!r.rt.isConnected) dropRec(r); }); wrapIn(document.body); }
  };

  installIcons(E);
  installMirror(E);
  installFreq(E);

  /* public API: first use records the egg as found */
  var raw = { view: view, rgb: rgb, icons: E._icons, mirror: E._mirror, freq: E._freq };
  E.view = function (on) { mark("view"); view(on); };
  E.rgb = function (on, from) { mark("rgb"); rgb(on, from); };
  E.icons = function (i, from) { mark("icons"); raw.icons(i, from); };
  E.mirror = function (from) { mark("mirror"); raw.mirror(from); };
  E.freq = function (from) { mark("freq"); raw.freq(from); };
  emit();
  return E;
}

/* ===================== 03 ICON EXPLORER ===================== */
function installIcons(E) {
  var RM = E.RM, SP = RM ? 0.2 : 1;
  var ICONS = [
    { t: "Ghost Collective", hint: "Move through the crew. They leave no trace.", p: ["The first icon in the collection is representative of the PHNTM family. This 4-square of marks, represents the crew: a collective of PHNTMs.", "The crew symbolizes individuals that collaborate together to create what is known as the PHNTM family. As an anonymous team, each individual responsible for the creation of PHNTM’s work is in themselves a phantom. As a team of ghosts, PHNTM members leave no trace."] },
    { t: "Skyward Action", hint: "Hover a column to push it. Hold to launch them all.", p: ["The second icon, a series of skyward arrows, represents upward energy, motion and movement. Skyward momentum illustrates advancement.", "Forward-thinking is at the heart of all things PHNTM. Focused on futuristic methodologies and tech, Operation: Skyward illustrates the idea that the sky’s the limit for the company’s approach across all walks of life. This icon portrays PHNTM’s multitude of practices as an army of ascending qualities."] },
    { t: "Wireframe Globe", hint: "Drag to turn the planet.", p: ["This icon speaks for itself. As PHNTM continues to make its creative presence known across the globe, an icon representing this reality was necessary and suitable.", "Earth is represented as a wireframe, a technical interpretation of the globe’s iconic image. PHNTM does site-based work and strives to be environmentally conscious. With this icon, we assert that the planet is the project."] },
    { t: "Metamorphosis", hint: "Watch them divide. Click to split the ones nearby.", p: ["The fourth icon in the collection represents the nature of creation. Implicative of cells dividing, the process of generation is apparent in the enactment of ideas. The birth of an idea only supersedes another idea, thus the multiplication of thought is rampant.", "The Metamorphosis Icon represents the way PHNTM brings together brilliant minds full of thought, engendering more thought thus more creation. The metamorphosis of content or ideation is illustrated here with a boldly organic, yet uniquely futuristic symbol."] },
    { t: "Light Burst", hint: "Move to steer the vortex. Click to fire a burst.", p: ["PHNTM’s expertise and experimentation in all things lighting is paramount. Depicting light as a spotlight evokes the blinding, euphoric quality of live performances.", "That sensation likewise recalls the hypnotic music and the heightened–sense–of–reality PHNTM’s productions tend to incorporate. Not only does this icon represent a light burst, but the all–encompassing, vortex–like hypnosis of lighting and the illusionary aspects of star-like brightness."] },
    { t: "Modular P", hint: "Hover to slide the modules apart. Click to send a wave through the grid.", p: ["The final icon in the collection is a deconstructed version of the P Mark. Conceptually speaking, this modular rendition of PHNTM’s secondary mark articulates ideas of systems of design and organization.", "This image represents the summation of parts coming together to create a simplified whole. The series of independent shapes that make up The Modular P feel transposable and highly customizable: analogous to the way fabrication is configured as a series of pieces collected to construct a single, conclusive entity. In lieu of a basic hard edge, the rounded contours of the individual vectors depict a finessed and considered silhouette."] }
  ];
  var sprite = document.createElement("canvas"); sprite.width = 1224; sprite.height = 216; var ready = false;
  var BB = [], onReady = [], PIECES = [], UNIT = 0.2;
  function drawThumb(c) { var i = +c.dataset.i, x = c.getContext("2d"), b = BB[i]; if (!b) return; var sc = Math.min(c.width / b.w, c.height / b.h); x.clearRect(0, 0, c.width, c.height); x.drawImage(sprite, b.x, b.y, b.w, b.h, (c.width - b.w * sc) / 2, (c.height - b.h * sc) / 2, b.w * sc, b.h * sc); }
  E.drawIco = function (c) { if (ready) drawThumb(c); else onReady.push(function () { if (c.isConnected) drawThumb(c); }); };
  var si = new Image(); si.onload = function () {
    var sg = sprite.getContext("2d", { willReadFrequently: true }); sg.drawImage(si, 0, 0, 1224, 216);
    var d = sg.getImageData(0, 0, 1224, 216).data;
    for (var k = 0; k < 6; k++) { var x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
      for (var y = 0; y < 216; y++) for (var x = k * 204; x < k * 204 + 204; x++) if (d[(y * 1224 + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      BB.push(x1 < 0 ? { x: k * 204, y: 0, w: 204, h: 216 } : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 }); }
    (function () {
      var b = BB[5], st2 = 2, cw = Math.ceil(b.w / st2), ch = Math.ceil(b.h / st2), mk = new Int16Array(cw * ch).fill(-1), id = 0;
      for (var yy = 0; yy < ch; yy++) for (var xx = 0; xx < cw; xx++) if (d[((b.y + yy * st2) * 1224 + b.x + xx * st2) * 4 + 3] > 60) mk[yy * cw + xx] = -2;
      for (var q0 = 0; q0 < mk.length; q0++) if (mk[q0] === -2) {
        var s3 = [q0], x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1, n = 0; mk[q0] = id;
        while (s3.length) { var q = s3.pop(), qx = q % cw, qy = (q / cw) | 0; n++; if (qx < x0) x0 = qx; if (qx > x1) x1 = qx; if (qy < y0) y0 = qy; if (qy > y1) y1 = qy;
          [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (o) { var nx = qx + o[0], ny = qy + o[1]; if (nx < 0 || ny < 0 || nx >= cw || ny >= ch) return; var nq = ny * cw + nx; if (mk[nq] === -2) { mk[nq] = id; s3.push(nq); } }); }
        if (n > 6) { var pc = document.createElement("canvas"), px = b.x + x0 * st2, py = b.y + y0 * st2, pw = (x1 - x0 + 1) * st2, ph = (y1 - y0 + 1) * st2; pc.width = pw; pc.height = ph;
          var pg = pc.getContext("2d"); pg.drawImage(sprite, px, py, pw, ph, 0, 0, pw, ph); pg.globalCompositeOperation = "destination-in"; pg.beginPath();
          for (var my2 = y0; my2 <= y1; my2++) for (var mx2 = x0; mx2 <= x1; mx2++) if (mk[my2 * cw + mx2] === id) pg.rect((mx2 - x0) * st2, (my2 - y0) * st2, st2, st2);
          pg.fill();
          PIECES.push({ c: pc, x: (px - b.x - b.w / 2) / 204, y: (py - b.y - b.h / 2) / 204, w: pw / 204, h: ph / 204 }); }
        id++;
      }
      var tot = PIECES.reduce(function (s4, p4) { return s4 + Math.max(p4.w, p4.h); }, 0); UNIT = PIECES.length ? tot / PIECES.length : 0.2;
    })();
    ready = true; onReady.forEach(function (f) { f(); }); onReady = [];
    document.querySelectorAll(".eg-ico__c").forEach(drawThumb);
  }; si.src = SPRITE_SRC;
  function ico(g, i, x, y, s, a, r) {
    if (!ready || s < 1 || a <= 0.01) return;
    g.globalAlpha = Math.min(1, a);
    var b = BB[i], k = s / 204, w = b.w * k, h = b.h * k;
    if (r) { g.save(); g.translate(x, y); g.rotate(r); g.drawImage(sprite, b.x, b.y, b.w, b.h, -w / 2, -h / 2, w, h); g.restore(); }
    else g.drawImage(sprite, b.x, b.y, b.w, b.h, x - w / 2, y - h / 2, w, h);
    g.globalAlpha = 1;
  }
  var TOUCH = {"Move through the crew. They leave no trace.":"Drag through the crew. They leave no trace.","Hover a column to push it. Hold to launch them all.":"Drag across a column to push it. Hold to launch them all.","Watch them divide. Click to split the ones nearby.":"Watch them divide. Tap to split the ones nearby.","Move to steer the vortex. Click to fire a burst.":"Drag to steer the vortex. Tap to fire a burst.","Hover to slide the modules apart. Click to send a wave through the grid.":"Drag to slide the modules apart. Tap to send a wave through the grid."};
  function ease(t) { return 1 - Math.pow(1 - t, 3); }
  function title(t) { return t + "."; }

  function openIcons(start) {
    var cur = start || 0;
    var L = E.layer({ label: "Icon Explorer", cls: "egl--icons", mid: "Six icons · one collection", onClose: stop });
    L.body.innerHTML = '<canvas class="ix__cv" aria-hidden="true"></canvas><div class="ix__shade"></div>' +
      '<div class="ix__panel" aria-live="polite"><div class="ix__num mono"></div><h2 class="ix__t"></h2><div class="ix__p"></div><p class="ix__h mono"></p></div>' +
      '<nav class="ix__strip" aria-label="Icons">' + ICONS.map(function (c, i) { return '<button type="button" data-i="' + i + '" aria-label="' + c.t + '"><canvas class="ix__ic" width="92" height="92"></canvas><span class="mono">0' + (i + 1) + "</span></button>"; }).join("") +
      '</nav><div class="ix__ctl"><button type="button" class="ix__pv" aria-label="Previous icon">←</button><button type="button" class="ix__nx" aria-label="Next icon">→</button></div>';
    var cv = L.body.querySelector("canvas"), g = cv.getContext("2d"), panel = L.body.querySelector(".ix__panel");
    var W = 0, H = 0, FW = 0, FH = 0, dpr = Math.min(2, devicePixelRatio || 1), raf = 0, last = performance.now(), T = 0, intro = 0;
    var m = { x: -1e4, y: -1e4, in: false, down: false, lx: 0, ly: 0 }, st: any = {};
    var shade = L.body.querySelector(".ix__shade");
    function dither() {
      var mob = W < 900, w = mob ? 8 : Math.round(W), h = mob ? Math.round(H) : 128, c = document.createElement("canvas"); c.width = Math.max(1, w); c.height = Math.max(1, h);
      var x2 = c.getContext("2d"), im = x2.createImageData(c.width, c.height), d = im.data;
      for (var yy = 0; yy < c.height; yy++) for (var xx = 0; xx < c.width; xx++) {
        var t = mob ? (yy / h - 0.42) / 0.3 : (xx / w - 0.4) / 0.42; t = Math.max(0, Math.min(1, t)); var e = t * t * (3 - 2 * t);
        var a = Math.max(0, Math.min(255, Math.round(e * 255 + (Math.random() + Math.random() - 1) * 2.2))), o = (yy * c.width + xx) * 4;
        d[o] = 16; d[o + 1] = 15; d[o + 2] = 13; d[o + 3] = a;
      }
      x2.putImageData(im, 0, 0);
      shade.style.background = "url(" + c.toDataURL() + ") 0 0/" + (mob ? "100% 100%" : "100% 128px") + " repeat";
      shade.style.imageRendering = "auto";
    }
    function size() { var r = L.body.getBoundingClientRect(); W = r.width; H = r.height; dither(); FW = W < 900 ? W : W * 0.64; FH = W < 900 ? H * 0.56 : H; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); init(); }
    function init() {
      st = { p: [] }; intro = 0; var i, x, y, sp;
      if (cur === 0) { sp = Math.max(58, Math.min(84, W / 18)); for (y = sp * 0.6, i = 0; y < H + sp; y += sp * 0.92, i++) for (x = (i % 2 ? sp / 2 : 0); x < W + sp; x += sp) st.p.push({ hx: x, hy: y, x: x, y: y, vx: 0, vy: 0, a: 0.5, ph: Math.random() * 9, gh: 0 }); }
      if (cur === 1) { for (x = 32; x < W + 20; x += 62) st.p.push({ x: x, o: Math.random() * 300, v: 26 + Math.random() * 26, b: 0 }); st.boost = 0; }
      if (cur === 2) { var N = 160, ga = Math.PI * (3 - Math.sqrt(5)); for (i = 0; i < N; i++) { var yy = 1 - (i / (N - 1)) * 2, rr = Math.sqrt(1 - yy * yy); st.p.push({ x: Math.cos(ga * i) * rr, y: yy, z: Math.sin(ga * i) * rr }); } st.ry = 0; st.rv = 0.25; st.rx = 0.38; st.xv = 0; }
      if (cur === 3) { for (i = 0; i < 4; i++) st.p.push(cell(FW / 2 + (Math.random() - 0.5) * 120, FH / 2 + (Math.random() - 0.5) * 120)); st.next = 0.8; }
      if (cur === 4) { st.cx = FW / 2; st.cy = FH / 2; st.bursts = []; for (var ring = 1; ring <= 9; ring++) { var n = ring * 7; for (i = 0; i < n; i++) st.p.push({ ring: ring, a0: (i / n) * Math.PI * 2 + ring * 0.3 }); } }
      if (cur === 5) { sp = Math.max(96, Math.min(130, W / 11)); st.sp = sp; st.next = 1; st.waves = []; for (y = sp * 0.55; y < H + sp; y += sp * 1.1) for (x = sp * 0.55; x < W + sp; x += sp * 1.1) st.p.push({ x: x, y: y, hov: false, pc: PIECES.map(function () { return { ox: 0, oy: 0, tx: 0, ty: 0, del: 0 }; }) }); }
    }
    function cell(x, y) { return { x: x, y: y, vx: (Math.random() - 0.5) * 20, vy: (Math.random() - 0.5) * 20, s: 10, ts: 72, age: 0, life: 3 + Math.random() * 4 }; }
    function divide(c) {
      if (st.p.length > 420) return; var a = Math.random() * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      var b = cell(c.x, c.y); b.s = c.s * 0.7; b.vx = ca * 120; b.vy = sa * 120; c.vx -= ca * 120; c.vy -= sa * 120; c.s *= 0.7; c.age = 0; st.p.push(b);
    }
    function frame(now) {
      var dt = Math.min(0.05, (now - last) / 1000) * SP; last = now; T += dt; intro = Math.min(1, intro + dt * 0.9);
      g.clearRect(0, 0, W, H);
      var p, i, j, k = ease(intro);
      if (cur === 0) {
        if (st.fx == null) { st.fx = m.x; st.fy = m.y; }
        st.fx += (m.x - st.fx) * Math.min(1, dt * 9); st.fy += (m.y - st.fy) * Math.min(1, dt * 9);
        var lit = st.lit = (st.lit || 0) + ((m.in ? 1 : 0) - (st.lit || 0)) * Math.min(1, dt * 6), RAD = 240;
        for (i = 0; i < st.p.length; i++) {
          p = st.p[i]; var d = Math.hypot(p.hx - st.fx, p.hy - st.fy), near = Math.max(0, 1 - d / RAD); near = near * near * (3 - 2 * near) * lit;
          p.gh += (near - p.gh) * Math.min(1, dt * (near > p.gh ? 9 : 0.9));
          var idle = 0.12 + 0.14 * (0.5 + 0.5 * Math.sin(T * 0.25 + p.ph));
          ico(g, 0, p.hx, p.hy, 40 + p.gh * 4, (idle + p.gh * 0.78) * k);
        }
      }
      if (cur === 1) {
        st.boost += ((m.down ? 1 : 0) - st.boost) * Math.min(1, dt * 3);
        for (i = 0; i < st.p.length; i++) {
          p = st.p[i]; var near1 = m.in ? Math.max(0, 1 - Math.abs(p.x - m.x) / 120) : 0; p.b += (Math.max(near1, st.boost) - p.b) * 0.08;
          p.o += p.v * (1 + p.b * 10) * dt; var per = H + 140;
          for (var yy1 = 0; yy1 < per; yy1 += 72) {
            var y2 = (((yy1 - p.o) % per) + per) % per - 70, edge = Math.min(1, (y2 + 70) / 160, (H - y2) / 160 + 0.15);
            ico(g, 1, p.x, y2, 36 + p.b * 6, (0.16 + p.b * 0.84) * edge * k);
            if (p.b > 0.3) ico(g, 1, p.x, y2 + 16 + p.b * 10, 36, (p.b - 0.3) * 0.25 * edge);
          }
        }
      }
      if (cur === 2) {
        if (!m.down) { st.ry += st.rv * dt; st.rv += (0.25 - st.rv) * dt * 0.8; st.rx += st.xv * dt; st.xv *= Math.pow(0.15, dt); }
        var cy = Math.cos(st.ry), sy = Math.sin(st.ry), cx2 = Math.cos(st.rx), sx = Math.sin(st.rx), R = Math.min(FW, H) * 0.38 * (0.7 + 0.3 * k), ox = FW / 2, oy = FH / 2;
        var prj = function (x, y, z) { var x1 = x * cy + z * sy, z1 = -x * sy + z * cy, y1 = y * cx2 - z1 * sx, z2 = y * sx + z1 * cx2; return [ox + x1 * R, oy + y1 * R, z2]; };
        var line = function (fn) { var prev = null; for (var s2 = 0; s2 <= 64; s2++) { var q = fn(s2 / 64 * Math.PI * 2); if (prev) { var zz = (q[2] + prev[2]) / 2; g.strokeStyle = "rgba(244,241,234," + (zz > 0 ? 0.08 + zz * 0.14 : 0.04) + ")"; g.beginPath(); g.moveTo(prev[0], prev[1]); g.lineTo(q[0], q[1]); g.stroke(); } prev = q; } };
        g.lineWidth = 1; g.strokeStyle = "rgba(244,241,234,.1)"; g.beginPath(); g.arc(ox, oy, R, 0, 7); g.stroke();
        [-0.5, 0, 0.5].forEach(function (lt) { var rr2 = Math.sqrt(1 - lt * lt); line(function (t) { return prj(Math.cos(t) * rr2, lt, Math.sin(t) * rr2); }); });
        for (var mj = 0; mj < 4; mj++) { var mo = mj * Math.PI / 4; line(function (t) { return prj(Math.cos(t) * Math.cos(mo), Math.sin(t), Math.cos(t) * Math.sin(mo)); }); }
        var pr = st.p.map(function (q) { var x1 = q.x * cy + q.z * sy, z1 = -q.x * sy + q.z * cy, y1 = q.y * cx2 - z1 * sx, z2 = q.y * sx + z1 * cx2; return { x: ox + x1 * R, y: oy + y1 * R, z: z2 }; }).sort(function (a, b) { return a.z - b.z; });
        pr.forEach(function (q) { ico(g, 2, q.x, q.y, 14 + (q.z + 1) * 13, (0.1 + (q.z + 1) * 0.45) * k); });
      }
      if (cur === 3) {
        st.next -= dt; if (st.next < 0 && !RM) { var c0 = st.p[Math.floor(Math.random() * st.p.length)]; if (c0 && c0.s > 44) divide(c0); st.next = st.p.length < 40 ? 0.6 : 1.8; }
        for (i = 0; i < st.p.length; i++) {
          p = st.p[i]; p.age += dt; p.s += (p.ts - p.s) * dt * 0.8;
          for (j = i + 1; j < st.p.length; j++) { var o = st.p[j], ddx = p.x - o.x, ddy = p.y - o.y, dd = Math.hypot(ddx, ddy) || 1, min = (p.s + o.s) * 0.62; if (dd < min) { var push = (min - dd) * 0.5; p.vx += ddx / dd * push; p.vy += ddy / dd * push; o.vx -= ddx / dd * push; o.vy -= ddy / dd * push; } }
          p.vx += (FW / 2 - p.x) * 0.03 * dt; p.vy += (FH / 2 - p.y) * 0.03 * dt;
          if (m.in) { var mdx = p.x - m.x, mdy = p.y - m.y, md = Math.hypot(mdx, mdy); if (md < 120) { p.vx += mdx / md * 200 * dt; p.vy += mdy / md * 200 * dt; } }
          p.vx *= 0.9; p.vy *= 0.9; p.x += p.vx * dt; p.y += p.vy * dt;
        }
        g.lineWidth = 1;
        for (i = 0; i < st.p.length; i++) for (j = i + 1; j < st.p.length; j++) { var a1 = st.p[i], b1 = st.p[j], dl = Math.hypot(a1.x - b1.x, a1.y - b1.y), lim = (a1.s + b1.s) * 0.9; if (dl < lim) { g.strokeStyle = "rgba(244,241,234," + (1 - dl / lim) * 0.25 + ")"; g.beginPath(); g.moveTo(a1.x, a1.y); g.lineTo(b1.x, b1.y); g.stroke(); } }
        st.p.forEach(function (q) { ico(g, 3, q.x, q.y, q.s, 0.9 * k, Math.sin(T * 0.4 + q.x * 0.01) * 0.2); });
      }
      if (cur === 4) {
        var tx = m.in ? m.x : FW / 2, ty = m.in ? m.y : FH / 2; st.cx += (tx - st.cx) * dt * 1.5; st.cy += (ty - st.cy) * dt * 1.5;
        var base = Math.min(FW, H) * 0.06;
        for (i = 0; i < st.p.length; i++) {
          p = st.p[i]; var dir = p.ring % 2 ? 1 : -1, an = p.a0 + T * dir * (0.5 / p.ring + 0.05), rad = p.ring * base * (0.6 + 0.4 * k);
          var pulse = Math.max(0, Math.sin(T * 2.2 - p.ring * 0.7)), sz = 10 + pulse * 18 + (9 - p.ring) * 1.5;
          var twist = (FW / 2 - st.cx) * 0.0008 * p.ring, X = st.cx + Math.cos(an + twist) * rad + (FW / 2 - st.cx) * p.ring * 0.06, Y = st.cy + Math.sin(an + twist) * rad + (FH / 2 - st.cy) * p.ring * 0.06;
          ico(g, 4, X, Y, sz, (0.15 + pulse * 0.75) * (1 - p.ring / 12) * k, an);
        }
        ico(g, 4, st.cx, st.cy, 70 + Math.sin(T * 2.2) * 12, 0.95 * k, T * 0.3);
        st.bursts = st.bursts.filter(function (b) { b.t += dt; return b.t < 1.4; });
        st.bursts.forEach(function (b) { for (var q = 0; q < 18; q++) { var aa = (q / 18) * Math.PI * 2 + b.r, rr = ease(b.t / 1.4) * 320; ico(g, 4, b.x + Math.cos(aa) * rr, b.y + Math.sin(aa) * rr, 26 * (1 - b.t / 1.4) + 8, 1 - b.t / 1.4, aa); } });
      }
      if (cur === 5) {
        var S5 = st.sp * 0.78, U = UNIT * S5;
        var scatter = function (tile, amt, del) { tile.pc.forEach(function (q) { var ax = Math.random() < 0.5, dir2 = Math.random() < 0.5 ? -1 : 1, steps = 1 + Math.floor(Math.random() * amt); q.tx = ax ? dir2 * steps : 0; q.ty = ax ? 0 : dir2 * steps; q.del = (del || 0) + Math.random() * 0.12; }); };
        var home = function (tile, del) { tile.pc.forEach(function (q) { q.tx = 0; q.ty = 0; q.del = (del || 0) + Math.random() * 0.12; }); };
        st.next -= dt; if (st.next < 0 && !RM) { var tl = st.p[Math.floor(Math.random() * st.p.length)]; if (tl && !tl.hov) { scatter(tl, 1); setTimeout(function () { if (!tl.hov) home(tl); }, 1400); } st.next = 0.9; }
        st.waves = st.waves.filter(function (w) { w.t += dt; return w.t < 3; });
        for (i = 0; i < st.p.length; i++) {
          p = st.p[i]; var hd = m.in ? Math.hypot(p.x - m.x, p.y - m.y) : 1e9, inside = hd < st.sp * 0.75;
          if (inside && !p.hov) { p.hov = true; scatter(p, 2); } else if (!inside && p.hov) { p.hov = false; home(p, 0.15); }
          var act = 0;
          for (j = 0; j < p.pc.length; j++) {
            var q = p.pc[j], pcs = PIECES[j]; if (q.del > 0) { q.del -= dt; } else { var kx = Math.min(1, dt * 8); if (Math.abs(q.tx - q.ox) > 0.002) q.ox += (q.tx - q.ox) * kx; else { q.ox = q.tx; q.oy += (q.ty - q.oy) * kx; } }
            act = Math.max(act, Math.abs(q.ox) + Math.abs(q.oy));
            var px = p.x + pcs.x * S5 + q.ox * U, py = p.y + pcs.y * S5 + q.oy * U;
            g.globalAlpha = (0.28 + Math.min(0.72, (Math.abs(q.ox) + Math.abs(q.oy)) * 0.5)) * k; g.drawImage(pcs.c, px, py, pcs.w * S5, pcs.h * S5);
          }
          if (act > 0.05) { g.globalAlpha = 0.12 * k; g.strokeStyle = "#f4f1ea"; g.lineWidth = 1; g.strokeRect(Math.round(p.x - S5 / 2) + 0.5, Math.round(p.y - S5 * 0.53) + 0.5, Math.round(S5), Math.round(S5 * 1.06)); }
        }
        g.globalAlpha = 1;
      }
      raf = requestAnimationFrame(frame);
    }
    function show(i, quiet) {
      cur = (i + 6) % 6; var c = ICONS[cur];
      L.body.querySelectorAll(".ix__strip button").forEach(function (b) { var on = +b.dataset.i === cur; b.classList.toggle("on", on); b.setAttribute("aria-current", on); });
      function fill() {
        panel.querySelector(".ix__num").textContent = "0" + (cur + 1) + " / 06";
        panel.querySelector(".ix__t").innerHTML = title(c.t);
        panel.querySelector(".ix__p").innerHTML = c.p.map(function (x) { return "<p>" + x + "</p>"; }).join("");
        panel.querySelector(".ix__h").textContent = (matchMedia("(pointer:coarse)").matches && TOUCH[c.hint]) || c.hint; panel.scrollTop = 0; panel.classList.remove("swap");
      }
      if (quiet || RM) fill(); else { panel.classList.add("swap"); setTimeout(fill, 260); }
      init();
    }
    function pos(e) { var r = cv.getBoundingClientRect(); m.x = e.clientX - r.left; m.y = e.clientY - r.top; m.in = true; }
    cv.addEventListener("pointermove", function (e) { pos(e); if (m.down && cur === 2) { var d = (e.clientX - m.lx) * 0.008, dv = (e.clientY - m.ly) * 0.008; st.ry += d; st.rv = d / 0.016; st.rx -= dv; st.xv = -dv / 0.016; } m.lx = e.clientX; m.ly = e.clientY; });
    cv.addEventListener("pointerdown", function (e) {
      pos(e); m.lx = e.clientX; m.ly = e.clientY; m.down = true; cv.setPointerCapture(e.pointerId);
      if (cur === 3) st.p.slice().forEach(function (c) { if (Math.hypot(c.x - m.x, c.y - m.y) < 260 && c.s > 30) divide(c); });
      if (cur === 4) st.bursts.push({ x: m.x, y: m.y, t: 0, r: Math.random() * 6 });
      if (cur === 5) st.p.forEach(function (t) { var dl = Math.hypot(t.x - m.x, t.y - m.y) / 900; t.pc.forEach(function (q) { var ax = Math.random() < 0.5, dir = Math.random() < 0.5 ? -1 : 1, s5 = 1 + Math.floor(Math.random() * 3); q.tx = ax ? dir * s5 : 0; q.ty = ax ? 0 : dir * s5; q.del = dl + Math.random() * 0.1; }); setTimeout(function () { if (!t.hov) t.pc.forEach(function (q) { q.tx = 0; q.ty = 0; q.del = Math.random() * 0.2; }); }, 1500 + dl * 1000); });
    });
    cv.addEventListener("pointerup", function () { m.down = false; });
    cv.addEventListener("pointercancel", function () { m.in = false; m.down = false; });
    cv.addEventListener("pointerleave", function () { m.in = false; m.down = false; m.x = m.y = -1e4; });
    cv.style.touchAction = "none";
    L.body.querySelectorAll(".ix__strip button").forEach(function (b) { b.addEventListener("click", function () { show(+b.dataset.i); }); });
    L.body.querySelector(".ix__pv").addEventListener("click", function () { show(cur - 1); });
    L.body.querySelector(".ix__nx").addEventListener("click", function () { show(cur + 1); });
    L.onKey = function (e) { if (e.key === "ArrowRight") show(cur + 1); if (e.key === "ArrowLeft") show(cur - 1); };
    window.addEventListener("resize", size);
    function stop() { cancelAnimationFrame(raf); window.removeEventListener("resize", size); }
    function drawStrip() { L.body.querySelectorAll(".ix__ic").forEach(function (c, i) { var x = c.getContext("2d"), b = BB[i], sc = Math.min(80 / b.w, 80 / b.h); x.clearRect(0, 0, 92, 92); x.drawImage(sprite, b.x, b.y, b.w, b.h, 46 - b.w * sc / 2, 46 - b.h * sc / 2, b.w * sc, b.h * sc); }); }
    if (ready) drawStrip(); else onReady.push(drawStrip);
    size(); show(cur, true); raf = requestAnimationFrame(frame);
  }
  E._icons = function (start, from) {
    if (RM || !ready || !from || !from.getBoundingClientRect) { openIcons(start); return; }
    var i = start || 0, r = from.getBoundingClientRect(), vw = innerWidth, vh = innerHeight, x0 = r.left + r.width / 2, y0 = r.top + r.height / 2;
    var cx = vw < 900 ? vw / 2 : vw * 0.32, cy = vw < 900 ? vh * 0.34 : vh / 2 + 32, big = Math.min(260, vw * 0.4);
    var ov = document.createElement("canvas"), dpr = Math.min(2, devicePixelRatio || 1); ov.className = "ix-zoom"; ov.width = vw * dpr; ov.height = vh * dpr;
    document.body.appendChild(ov); document.documentElement.classList.add("egl-open"); from.style.visibility = "hidden";
    var g = ov.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.imageSmoothingQuality = "high";
    var t0 = performance.now(), opened = false, done = false, A = 700, B = 1500;
    function io(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function out(t) { return 1 - Math.pow(1 - t, 3); }
    function frame(now) {
      var ms = now - t0; g.clearRect(0, 0, vw, vh);
      var a = Math.min(1, ms / A), e = io(a);
      g.globalAlpha = Math.min(1, ms / 450) * (ms > B - 400 ? Math.max(0, (B - ms) / 400) : 1); g.fillStyle = "#100f0d"; g.fillRect(0, 0, vw, vh); g.globalAlpha = 1;
      var x = x0 + (cx - x0) * e, y = y0 + (cy - y0) * e - Math.sin(e * Math.PI) * vh * 0.08, s = r.width * 0.7 + (big - r.width * 0.7) * e;
      if (ms < A) ico(g, i, x, y, s, 1, (1 - e) * -0.4);
      else {
        var b = Math.min(1, (ms - A) / (B - A)), ob = out(b), fade = 1 - b;
        ico(g, i, cx, cy, big * (1 + ob * 0.35), Math.max(0, 1 - b * 1.8));
        for (var ring = 1; ring <= 3; ring++) {
          var n = ring * 8, rr = ob * ring * Math.min(vw, vh) * 0.22, sz = big * (0.34 - ring * 0.06) * (1 - b * 0.4);
          for (var q = 0; q < n; q++) { var an = (q / n) * Math.PI * 2 + ring * 0.4 + ob * 0.6 * (ring % 2 ? 1 : -1); ico(g, i, cx + Math.cos(an) * rr, cy + Math.sin(an) * rr, sz, fade * Math.min(1, b * 4) * (1 - ring * 0.18)); }
        }
        if (!opened) { opened = true; openIcons(i); }
      }
      if (ms < B) requestAnimationFrame(frame); else finish();
    }
    function finish() { if (done) return; done = true; ov.remove(); from.style.visibility = ""; }
    requestAnimationFrame(frame);
    setTimeout(function () { if (!opened) { opened = true; openIcons(i); } }, A + 60);
    setTimeout(finish, B + 400);
  };
}

/* ===================== 04 MAGIC MIRROR ===================== */
function installMirror(E) {
  var RM = E.RM;
  function lut(stops) {
    var a = new Uint8ClampedArray(768);
    for (var i = 0; i < 256; i++) { var f = (i / 255) * (stops.length - 1), k = Math.min(stops.length - 2, Math.floor(f)), u = f - k; for (var c = 0; c < 3; c++) a[i * 3 + c] = stops[k][c] + (stops[k + 1][c] - stops[k][c]) * u; }
    return a;
  }
  var IR = lut([[6, 4, 18], [36, 10, 86], [140, 20, 128], [228, 56, 64], [255, 140, 30], [255, 226, 110], [255, 255, 240]]);
  var CH = lut([[10, 12, 16], [64, 70, 82], [205, 210, 218], [88, 96, 110], [246, 248, 250], [36, 40, 48], [170, 178, 192], [255, 255, 255]]);
  var MODES = ["Infrared", "Chrome", "Particles", "Motion blur"];

  function openMirror(origin) {
    var stream = null, raf = 0, mode = 0, sample = null, prev = null, first = true, T0 = performance.now();
    var L = E.layer({ label: "Magic Mirror", cls: "egl--mirror", mid: "Nothing is recorded or sent", onClose: stop });
    L.body.innerHTML =
      '<div class="mm__intro"><canvas class="mm__bgp" aria-hidden="true"></canvas><h2>Magic Mirror.</h2>' +
      "<p>Your camera, seen four ways. The image stays on your device.</p>" +
      '<div class="mm__acts"><button type="button" class="btn mm__go">Turn on camera</button></div>' +
      '<p class="mm__err mono" hidden></p></div>' +
      '<div class="mm__stage" hidden><canvas class="mm__cv" aria-label="Mirror view"></canvas>' +
      '<div class="mm__modes" role="tablist" aria-label="Mirror modes">' + MODES.map(function (n, i) { return '<button type="button" role="tab" data-m="' + i + '">' + (i + 1) + " · " + n + "</button>"; }).join("") + "</div>" +
      '<div class="mm__side"><button type="button" class="mm__still">Save still</button><span class="mono mm__src"></span></div></div>';
    var $ = function (s) { return L.body.querySelector(s); };
    var bgt = tunnel($(".mm__bgp"), !!origin);
    if (origin && !RM) L.el.querySelectorAll(".mm__intro>h2,.mm__intro>p,.mm__acts,.egl__bar").forEach(function (el, i) { el.animate([{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }], { duration: 1000, delay: 350 + i * 90, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" }); });
    var cv = $(".mm__cv"), g = cv.getContext("2d"), src = document.createElement("canvas"), sg = src.getContext("2d", { willReadFrequently: true });
    var video = document.createElement("video"); video.playsInline = true; video.muted = true;

    function setMode(i) { mode = i; first = true; L.body.querySelectorAll(".mm__modes button").forEach(function (b) { b.classList.toggle("on", +b.dataset.m === i); b.setAttribute("aria-selected", +b.dataset.m === i); }); }
    function size() { var r = cv.getBoundingClientRect(); cv.width = Math.round(r.width); cv.height = Math.round(r.height); first = true; }
    function start(label) {
      $(".mm__intro").hidden = true; $(".mm__stage").hidden = false; $(".mm__src").textContent = label;
      bgt.stop();
      size(); setMode(0); window.addEventListener("resize", size); raf = requestAnimationFrame(frame);
      setTimeout(function () { var b = $(".mm__modes button"); if (b) b.focus(); }, 50);
    }
    function srcDims() { return sample ? [sample.naturalWidth, sample.naturalHeight] : [video.videoWidth || 640, video.videoHeight || 480]; }
    function cover(sw, sh, dw, dh) { var s = Math.max(dw / sw, dh / sh); return [(dw - sw * s) / 2, (dh - sh * s) / 2, sw * s, sh * s]; }
    function drawSrc(ctx, w, h) {
      var d = srcDims(), c = cover(d[0], d[1], w, h), t = (performance.now() - T0) / 1000;
      ctx.save(); ctx.translate(w, 0); ctx.scale(-1, 1);
      if (sample) { var z = 1.06 + Math.sin(t * 0.7) * 0.05, ox = Math.sin(t * 0.9) * w * 0.04, oy = Math.cos(t * 0.6) * h * 0.03; ctx.translate(w / 2 + ox, h / 2 + oy); ctx.scale(z, z); ctx.translate(-w / 2, -h / 2); ctx.drawImage(sample, c[0], c[1], c[2], c[3]); }
      else ctx.drawImage(video, c[0], c[1], c[2], c[3]);
      ctx.restore();
    }
    /* brand Color Mode palette, used for motion trails and particle sparks */
    var PAL = [[242, 165, 142], [240, 208, 138], [169, 199, 154], [147, 209, 200], [169, 184, 240], [212, 168, 222]];
    function pal(u) { u = ((u % 6) + 6) % 6; var k = Math.floor(u), f = u - k, a = PAL[k], b = PAL[(k + 1) % 6]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; }
    /* auto levels: stretch the 2nd–98th percentile of luminance to full range, smoothed across frames */
    var lvLo = 0, lvHi = 255, hist = new Uint32Array(256);
    function levels(lum, n) {
      hist.fill(0); for (var i = 0; i < n; i++) hist[lum[i] | 0]++;
      var lo = 0, hi = 255, acc = 0, cut = n * 0.02;
      for (i = 0; i < 256; i++) { acc += hist[i]; if (acc > cut) { lo = i; break; } }
      acc = 0; for (i = 255; i >= 0; i--) { acc += hist[i]; if (acc > cut) { hi = i; break; } }
      if (hi - lo < 40) { var m = (hi + lo) / 2; lo = m - 20; hi = m + 20; }
      var k = first ? 1 : 0.12; lvLo += (lo - lvLo) * k; lvHi += (hi - lvHi) * k;
    }
    function lev(l) { var v = (l - lvLo) / Math.max(1, lvHi - lvLo); return v < 0 ? 0 : v > 1 ? 1 : v; }
    /* motion blur buffers */
    var gcv = document.createElement("canvas"), gg = gcv.getContext("2d");
    var tcv = document.createElement("canvas"), tg = tcv.getContext("2d");
    var mcv = document.createElement("canvas"), mg = mcv.getContext("2d", { willReadFrequently: true }), prevM = null;
    /* particle sparks */
    var sparks = [], lastT = performance.now();
    function frame() {
      var W = cv.width, H = cv.height; if (!W) { raf = requestAnimationFrame(frame); return; }
      var nowT = performance.now(), t = (nowT - T0) / 1000, dt = Math.min(0.05, (nowT - lastT) / 1000); lastT = nowT;
      if (mode === 3) {
        /* motion blur: the image ghosts in grayscale; color appears only in the motion trails */
        if (gcv.width !== W || gcv.height !== H) { gcv.width = tcv.width = W; gcv.height = tcv.height = H; first = true; }
        if (first) { gg.fillStyle = "#000"; gg.fillRect(0, 0, W, H); tg.clearRect(0, 0, W, H); prevM = null; }
        gg.save(); gg.globalAlpha = first ? 1 : RM ? 0.5 : 0.12; gg.filter = "grayscale(1) contrast(1.1) brightness(1.05)"; drawSrc(gg, W, H); gg.restore();
        var mw = 160, mh = Math.max(1, Math.round(mw * H / W));
        if (mcv.width !== mw || mcv.height !== mh) { mcv.width = mw; mcv.height = mh; prevM = null; }
        drawSrc(mg, mw, mh);
        var mi = mg.getImageData(0, 0, mw, mh), md = mi.data, mn = mw * mh, ml = new Float32Array(mn);
        for (var i = 0, j = 0; i < mn; i++, j += 4) {
          var l = md[j] * 0.299 + md[j + 1] * 0.587 + md[j + 2] * 0.114; ml[i] = l;
          var dv = prevM ? Math.abs(l - prevM[i]) : 0, a = dv < 10 ? 0 : Math.min(1, (dv - 10) / 45);
          var c = pal(t * 0.35 + (i % mw) / mw * 1.2);
          md[j] = c[0]; md[j + 1] = c[1]; md[j + 2] = c[2]; md[j + 3] = a * 255;
        }
        prevM = ml; mg.putImageData(mi, 0, 0);
        tg.save();
        tg.globalCompositeOperation = "destination-out"; tg.fillStyle = "rgba(0,0,0," + (RM ? 0.25 : 0.06) + ")"; tg.fillRect(0, 0, W, H);
        tg.globalCompositeOperation = "source-over"; tg.imageSmoothingEnabled = true; tg.filter = "blur(3px)"; tg.drawImage(mcv, 0, 0, W, H);
        tg.restore();
        g.drawImage(gcv, 0, 0);
        g.globalCompositeOperation = "screen"; g.drawImage(tcv, 0, 0); g.globalCompositeOperation = "source-over";
        first = false;
      } else {
        var sw = mode === 2 ? 120 : mode === 1 ? 180 : 260, sh = Math.round(sw * H / W);
        if (src.width !== sw || src.height !== sh) { src.width = sw; src.height = sh; prev = null; }
        drawSrc(sg, sw, sh);
        var img = sg.getImageData(0, 0, sw, sh), d = img.data, n = sw * sh, lum = new Float32Array(n);
        for (i = 0, j = 0; i < n; i++, j += 4) lum[i] = d[j] * 0.299 + d[j + 1] * 0.587 + d[j + 2] * 0.114;
        if (mode === 0) {
          /* infrared: auto-levelled so the false-colour table uses its full range */
          levels(lum, n);
          for (i = 0, j = 0; i < n; i++, j += 4) {
            var v = Math.pow(lev(lum[i]), 0.8) * 255, k = (v | 0) * 3; d[j] = IR[k]; d[j + 1] = IR[k + 1]; d[j + 2] = IR[k + 2];
          }
          sg.putImageData(img, 0, 0);
          g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.drawImage(src, 0, 0, W, H);
          first = false;
        } else if (mode === 1) {
          for (i = 0, j = 0; i < n; i++, j += 4) {
            var v1 = (Math.sin((lum[i] / 255) * Math.PI * 3.2 + (RM ? 0 : t * 0.8)) * 0.5 + 0.5) * 255, k1 = (v1 | 0) * 3; d[j] = CH[k1]; d[j + 1] = CH[k1 + 1]; d[j + 2] = CH[k1 + 2];
          }
          sg.putImageData(img, 0, 0);
          g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.drawImage(src, 0, 0, W, H);
        } else {
          /* particles: auto-levelled dot field; movement throws off sparks in the brand palette */
          levels(lum, n);
          g.fillStyle = "#0b0a09"; g.fillRect(0, 0, W, H);
          var cs = W / sw;
          for (var y = 0; y < sh; y++) for (var x = 0; x < sw; x++) {
            var q = y * sw + x, b = Math.pow(lev(lum[q]), 0.7), mv = prev ? Math.min(1, Math.abs(lum[q] - prev[q]) / 36) : 0;
            if (b < 0.06 && mv < 0.1) continue;
            var cx = (x + 0.5) * cs, cy = (y + 0.5) * cs;
            if (mv > 0.25) {
              var pc = pal(t * 0.4 + x / sw * 2);
              g.fillStyle = "rgba(" + (pc[0] | 0) + "," + (pc[1] | 0) + "," + (pc[2] | 0) + "," + (0.55 + mv * 0.45) + ")";
              if (!RM && sparks.length < 1800 && Math.random() < mv * 0.22) sparks.push({ x: cx, y: cy, vx: (Math.random() - 0.5) * 160 * mv, vy: -30 - Math.random() * 140 * mv, life: 1, dec: 0.6 + Math.random() * 0.7, c: pc });
            } else g.fillStyle = "rgba(244,241,234," + (0.35 + b * 0.65) + ")";
            g.beginPath(); g.arc(cx, cy, Math.max(0.8, b * cs * 0.56 + mv * cs * 0.2), 0, 6.283); g.fill();
          }
          if (sparks.length) {
            g.globalCompositeOperation = "lighter";
            sparks = sparks.filter(function (s) {
              s.life -= s.dec * dt; if (s.life <= 0) return false;
              s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= 0.985; s.vy -= 25 * dt;
              g.fillStyle = "rgba(" + (s.c[0] | 0) + "," + (s.c[1] | 0) + "," + (s.c[2] | 0) + "," + s.life + ")";
              g.beginPath(); g.arc(s.x, s.y, 1 + s.life * cs * 0.35, 0, 6.283); g.fill();
              return true;
            });
            g.globalCompositeOperation = "source-over";
          }
          prev = lum; first = false;
        }
      }
      raf = requestAnimationFrame(frame);
    }
    function err(m) { var e = $(".mm__err"); e.textContent = m; e.hidden = false; }
    $(".mm__go").addEventListener("click", function () {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { err("This browser can't open the camera."); return; }
      navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false })
        .then(function (s) { if (L.closed) { s.getTracks().forEach(function (t) { t.stop(); }); return; } stream = s; video.srcObject = s; video.play(); start("Live camera"); })
        .catch(function () { err("Camera blocked or unavailable. Allow camera access in your browser settings and try again."); });
    });
    L.body.querySelectorAll(".mm__modes button").forEach(function (b) { b.addEventListener("click", function () { setMode(+b.dataset.m); }); });
    $(".mm__still").addEventListener("click", function () { cv.toBlob(function (bl) { var a = document.createElement("a"); a.href = URL.createObjectURL(bl); a.download = "phntm-mirror-" + MODES[mode].toLowerCase().replace(" ", "-") + ".png"; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000); E.toast("Still saved."); }); });
    L.onKey = function (e) { var n = parseInt(e.key, 10); if (n >= 1 && n <= 4 && !$(".mm__stage").hidden) setMode(n - 1); };
    function stop() { bgt.stop(); cancelAnimationFrame(raf); window.removeEventListener("resize", size); if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; video.srcObject = null; }
  }
  /* background: a single portal, centred and covering the screen, slowly turning and breathing */
  function tunnel(cv, intro) {
    var g = cv.getContext("2d"), dpr = Math.min(2, devicePixelRatio || 1), W = 0, H = 0, raf, last = performance.now(), T = 0;
    function size() { var r = cv.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.imageSmoothingQuality = "high"; }
    function frame(now) {
      var dt = Math.min(0.05, (now - last) / 1000); last = now; T += dt;
      g.clearRect(0, 0, W, H);
      if (PORTAL) {
        var rest = Math.hypot(W, H) * 1.05, k = intro && !RM ? Math.min(1, T / 1.8) : 1, e = 1 - Math.pow(1 - k, 3);
        var s = rest * (1 + (1 - e) * 2.2) * (1 + (RM ? 0 : Math.sin(T * 0.35) * 0.025));
        g.save(); g.translate(W / 2, H / 2); g.rotate((RM ? 0 : T * 0.04) + (1 - e) * 0.8); g.globalAlpha = intro ? Math.min(1, T / 0.6) : 1;
        g.drawImage(PORTAL, -s / 2, -s / 2, s, s); g.restore(); g.globalAlpha = 1;
      }
      raf = requestAnimationFrame(frame);
    }
    size(); window.addEventListener("resize", size); raf = requestAnimationFrame(frame);
    return { stop: function () { cancelAnimationFrame(raf); window.removeEventListener("resize", size); } };
  }
  var PORTAL = null, loading = false;
  function loadPortal() {
    if (PORTAL || loading) return; loading = true;
    var im = new Image(); im.onload = function () { var c = document.createElement("canvas"); c.width = c.height = 1520; c.getContext("2d").drawImage(im, 0, 0, 1520, 1520); PORTAL = c; }; im.src = PORTAL_SRC;
  }
  E.preload = loadPortal;
  E._mirror = function (from) {
    loadPortal();
    if (RM || !PORTAL || !from || !from.getBoundingClientRect) { openMirror(null); return; }
    var r = from.getBoundingClientRect(), vw = innerWidth, vh = innerHeight, x0 = r.left + r.width / 2, y0 = r.top + r.height / 2, d0 = Math.max(1, r.width);
    var portalEl = from.querySelector(".fo-portal") || from;
    var pr = portalEl.getBoundingClientRect(); x0 = pr.left + pr.width / 2; y0 = pr.top + pr.height / 2; d0 = Math.max(1, pr.width);
    var dEnd = Math.hypot(vw, vh) / 0.11, rot0 = 0;
    var img = from.querySelector("img"); if (img) { var mtx = getComputedStyle(img).transform; if (mtx && mtx !== "none") { var v = mtx.split("(")[1].split(","); rot0 = Math.atan2(+v[1], +v[0]); } else { var rt = getComputedStyle(img).rotate; if (rt && rt !== "none") rot0 = parseFloat(rt) * Math.PI / 180; } }
    var ov = document.createElement("canvas"), dpr = Math.min(2, devicePixelRatio || 1); ov.className = "mm-zoom"; ov.width = vw * dpr; ov.height = vh * dpr;
    document.body.appendChild(ov); document.documentElement.classList.add("egl-open"); portalEl.style.visibility = "hidden";
    var g = ov.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.imageSmoothingQuality = "high";
    var DUR = 1700, t0 = performance.now(), opened = false;
    function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function frame(now) {
      var t = Math.min(1, (now - t0) / DUR), mv = ease(Math.min(1, t / 0.55)), zm = Math.pow(t, 2.6);
      var x = x0 + (vw / 2 - x0) * mv, y = y0 + (vh / 2 - y0) * mv, d = d0 * Math.pow(dEnd / d0, zm) * (1 + mv * 1.4 * (1 - zm));
      g.clearRect(0, 0, vw, vh);
      g.globalAlpha = Math.min(1, t / 0.45); g.fillStyle = "#000"; g.fillRect(0, 0, vw, vh);
      g.globalAlpha = 1 - Math.max(0, (t - 0.82) / 0.18);
      g.save(); g.translate(x, y); g.rotate(rot0 + t * 1.4); g.drawImage(PORTAL, -d / 2, -d / 2, d, d); g.restore(); g.globalAlpha = 1;
      if (t >= 0.9 && !opened) { opened = true; openMirror({ x: vw / 2, y: vh / 2, r: 48 }); }
      if (t < 1) requestAnimationFrame(frame);
      else { ov.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, easing: "ease-out", fill: "forwards" }).onfinish = function () { ov.remove(); portalEl.style.visibility = ""; }; }
    }
    requestAnimationFrame(frame);
    setTimeout(function () { if (!opened) { opened = true; openMirror({ x: vw / 2, y: vh / 2, r: 48 }); } }, DUR * 0.9 + 80);
    setTimeout(function () { if (ov.isConnected) { ov.remove(); portalEl.style.visibility = ""; } }, DUR + 900);
  };
}

/* ===================== 05 FREQUENCIES ===================== */
function installFreq(E) {
  var RM = E.RM;
  var HAIR = "#2b2925", GRAY = "#8d897e", MINT = "#9fe3c4", MAG = "#ff7ad1", CYAN = "#6fd3ff";

  function openFreq() {
    var L = E.layer({ label: "Frequencies", cls: "egl--freq", mid: "Phase · Waveform · Spectrum", onClose: stop });
    L.body.innerHTML =
      '<div class="fq"><div class="fq__head"><h2>Frequencies.</h2>' +
      '<div class="fq__seg" role="radiogroup" aria-label="Source"><button type="button" data-s="demo" class="on" aria-checked="true">Demo set</button><button type="button" data-s="mic" aria-checked="false">Listen (mic)</button><button type="button" data-s="file" aria-checked="false">Load a track</button></div>' +
      '<input type="file" accept="audio/*" hidden class="fq__file">' +
      '<button type="button" class="fq__play">Play</button><span class="mono fq__tc">00:00.00</span></div>' +
      '<div class="fq__grid">' +
      '<section class="fq__p fq__p--phase"><header class="mono"><span>Phase analysis</span><span>L · R</span></header><canvas></canvas></section>' +
      '<section class="fq__p fq__p--wave"><header class="mono"><span>Waveform</span><span class="fq__lvl">−∞ dB</span></header><canvas></canvas></section>' +
      '<section class="fq__p fq__p--spec"><header class="mono"><span>Frequency analysis</span><span>20 Hz · 20 kHz</span></header><canvas></canvas></section></div>' +
      '<p class="fq__note mono">Spotify and SoundCloud players don\'t share their audio with the page, so they can\'t drive a visualizer directly. This reacts to a built-in demo set, your microphone, or a track you load.</p></div>';
    var $ = function (s) { return L.body.querySelector(s); };
    var cvs = [".fq__p--phase", ".fq__p--wave", ".fq__p--spec"].map(function (s) { var c = $(s + " canvas"); return { c: c, g: c.getContext("2d") }; });
    var ac = null, master, an, aL, aR, srcKind = "demo", playing = false, raf = 0, t0 = 0, acc = 0;
    var sched = 0, nextT = 0, step = 0, mic = null, micNode = null, fileEl = null, fileNode = null, fileURL = null;
    var hist = [], peakHold = new Float32Array(512), noise = null;

    function sizeAll() { cvs.forEach(function (o) { var r = o.c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); o.c.width = r.width * d; o.c.height = r.height * d; o.g.setTransform(d, 0, 0, d, 0, 0); o.w = r.width; o.h = r.height; }); }
    function graph() {
      if (ac) return;
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain(); master.gain.value = 0.55;
      an = ac.createAnalyser(); an.fftSize = 2048; an.smoothingTimeConstant = 0.78;
      var sp = ac.createChannelSplitter(2); aL = ac.createAnalyser(); aR = ac.createAnalyser(); aL.fftSize = aR.fftSize = 1024;
      master.connect(an); master.connect(sp); sp.connect(aL, 0); sp.connect(aR, 1);
      var b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = b.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; noise = b;
    }
    /* demo set: a small synth loop, scheduled ahead */
    var BASS = [55, 0, 55, 0, 65.4, 0, 55, 49, 55, 0, 55, 0, 73.4, 0, 65.4, 0], CH = [[220, 261.6, 329.6], [174.6, 220, 261.6], [130.8, 196, 261.6], [196, 246.9, 293.7]];
    function env(node, t, a, d, v) { node.gain.setValueAtTime(0.0001, t); node.gain.exponentialRampToValueAtTime(v, t + a); node.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
    function hit(t, f, pan, q, dur, v) { var s = ac.createBufferSource(); s.buffer = noise; var fl = ac.createBiquadFilter(); fl.type = q ? "bandpass" : "highpass"; fl.frequency.value = f; var gn = ac.createGain(); env(gn, t, 0.002, dur, v); var p = ac.createStereoPanner(); p.pan.value = pan; s.connect(fl); fl.connect(gn); gn.connect(p); p.connect(master); s.start(t); s.stop(t + dur + 0.05); }
    function play(s, t) {
      var spb = 60 / 118 / 4;
      if (s % 4 === 0) { var o = ac.createOscillator(), k = ac.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14); env(k, t, 0.003, 0.38, 0.9); o.connect(k); k.connect(master); o.start(t); o.stop(t + 0.45); }
      if (s % 2 === 1) hit(t, 7000, (s % 4 === 1 ? -0.45 : 0.45), false, s % 8 === 7 ? 0.18 : 0.045, 0.22);
      if (s % 8 === 4) hit(t, 1500, 0, true, 0.16, 0.5);
      var bf = BASS[s % 16];
      if (bf) { var bo = ac.createOscillator(); bo.type = "sawtooth"; bo.frequency.value = bf; var lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.setValueAtTime(900, t); lp.frequency.exponentialRampToValueAtTime(140, t + 0.2); var bg = ac.createGain(); env(bg, t, 0.004, 0.22, 0.32); bo.connect(lp); lp.connect(bg); bg.connect(master); bo.start(t); bo.stop(t + 0.3); }
      if (s % 16 === 0) {
        var ch = CH[(s / 16) % 4], dur = spb * 16;
        ch.forEach(function (f, i) { [-1, 1].forEach(function (side) { var po = ac.createOscillator(); po.type = "sawtooth"; po.frequency.value = f * (1 + side * 0.004); po.detune.value = side * 7; var pf = ac.createBiquadFilter(); pf.type = "lowpass"; pf.frequency.value = 1300; var pg = ac.createGain(); pg.gain.setValueAtTime(0.0001, t); pg.gain.linearRampToValueAtTime(0.035, t + dur * 0.35); pg.gain.linearRampToValueAtTime(0.0001, t + dur); var pn = ac.createStereoPanner(); pn.pan.value = side * (0.4 + i * 0.15); po.connect(pf); pf.connect(pg); pg.connect(pn); pn.connect(master); po.start(t); po.stop(t + dur + 0.05); }); });
      }
    }
    function tick() { var spb = 60 / 118 / 4; while (nextT < ac.currentTime + 0.12) { play(step, nextT); nextT += spb; step = (step + 1) % 64; } }

    function disconnectSrc() {
      clearInterval(sched); sched = 0;
      if (micNode) { micNode.disconnect(); micNode = null; } if (mic) { mic.getTracks().forEach(function (t) { t.stop(); }); mic = null; }
      if (fileEl) fileEl.pause();
    }
    function startSrc() {
      graph(); if (ac.state === "suspended") ac.resume();
      if (srcKind === "demo") { master.connect(ac.destination); nextT = ac.currentTime + 0.05; step = 0; sched = setInterval(tick, 25); go(); }
      if (srcKind === "mic") {
        try { master.disconnect(ac.destination); } catch (e) {}
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { E.toast("Microphone blocked or unavailable."); setPlay(false); return; }
        navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false } }).then(function (s) {
          if (L.closed) { s.getTracks().forEach(function (t) { t.stop(); }); return; }
          mic = s; micNode = ac.createMediaStreamSource(s); micNode.connect(master); go(); E.toast("Listening. Play something out loud.");
        }).catch(function () { E.toast("Microphone blocked or unavailable."); setPlay(false); });
      }
      if (srcKind === "file") {
        if (!fileEl) { $(".fq__file").click(); setPlay(false); return; }
        master.connect(ac.destination); fileEl.play(); go();
      }
    }
    function go() { playing = true; setPlay(true); }
    function setPlay(on) { playing = on; $(".fq__play").textContent = on ? "Stop" : "Play"; $(".fq__play").classList.toggle("is-on", on); if (on) t0 = performance.now() - acc; }
    function stopSrc() { disconnectSrc(); if (ac) { try { master.disconnect(ac.destination); } catch (e) {} } acc = playing ? performance.now() - t0 : acc; setPlay(false); }

    $(".fq__play").addEventListener("click", function () { if (playing) stopSrc(); else startSrc(); });
    L.body.querySelectorAll(".fq__seg button").forEach(function (b) {
      b.addEventListener("click", function () {
        var was = playing; stopSrc(); acc = 0; srcKind = b.dataset.s;
        L.body.querySelectorAll(".fq__seg button").forEach(function (x) { x.classList.toggle("on", x === b); x.setAttribute("aria-checked", x === b); });
        if (srcKind === "file" && !fileEl) { $(".fq__file").click(); return; }
        if (was || srcKind === "mic") startSrc();
      });
    });
    $(".fq__file").addEventListener("change", function (e) {
      var f = e.target.files[0]; if (!f) return; graph();
      if (fileURL) URL.revokeObjectURL(fileURL); fileURL = URL.createObjectURL(f);
      if (!fileEl) { fileEl = new Audio(); fileEl.loop = true; fileNode = ac.createMediaElementSource(fileEl); fileNode.connect(master); }
      fileEl.src = fileURL; srcKind = "file"; startSrc(); E.toast(f.name);
    });

    /* drawing */
    function grid(o, nx, ny, diag) {
      var g = o.g, w = o.w, h = o.h; g.strokeStyle = HAIR; g.lineWidth = 1; g.beginPath();
      for (var i = 1; i < nx; i++) { var x = Math.round(w * i / nx) + 0.5; g.moveTo(x, 0); g.lineTo(x, h); }
      for (var j = 1; j < ny; j++) { var y = Math.round(h * j / ny) + 0.5; g.moveTo(0, y); g.lineTo(w, y); }
      g.stroke();
      if (diag) { g.strokeStyle = "rgba(244,241,234,.14)"; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, h); g.moveTo(w, 0); g.lineTo(0, h); g.stroke(); }
    }
    var td = new Float32Array(2048), tl = new Float32Array(1024), tr = new Float32Array(1024), fd = new Uint8Array(1024);
    function frame() {
      var live = playing && ac;
      if (live) { an.getFloatTimeDomainData(td); aL.getFloatTimeDomainData(tl); aR.getFloatTimeDomainData(tr); an.getByteFrequencyData(fd); if (srcKind === "mic") for (var q = 0; q < 1024; q++) tr[q] = tl[(q + 14) % 1024]; }
      /* phase */
      var P = cvs[0], g = P.g, w = P.w, h = P.h;
      g.fillStyle = RM ? "#0b0a09" : "rgba(11,10,9,.22)"; g.fillRect(0, 0, w, h); grid(P, 10, 10, true);
      if (live) {
        var cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.46, hue = (performance.now() / 40) % 360;
        g.lineWidth = 1.1; g.globalCompositeOperation = "lighter";
        for (var seg = 0; seg < 4; seg++) {
          g.strokeStyle = "hsla(" + ((hue + seg * 70) % 360) + ",70%,72%,.55)"; g.beginPath();
          for (var i = seg * 256; i < seg * 256 + 256; i++) { var x = cx + tl[i] * R * 1.6, y = cy - tr[i] * R * 1.6; i === seg * 256 ? g.moveTo(x, y) : g.lineTo(x, y); }
          g.stroke();
        }
        g.globalCompositeOperation = "source-over";
      }
      /* waveform history */
      var Wv = cvs[1]; g = Wv.g; w = Wv.w; h = Wv.h;
      g.fillStyle = "#0b0a09"; g.fillRect(0, 0, w, h); grid(Wv, 12, 8, false);
      var pk = 0, rms = 0; if (live) { for (var k = 0; k < 2048; k++) { var a = Math.abs(td[k]); if (a > pk) pk = a; rms += td[k] * td[k]; } rms = Math.sqrt(rms / 2048); }
      hist.push([pk, rms]); var cols = Math.floor(w / 3); while (hist.length > cols) hist.shift();
      var mid = h / 2, x0 = w - hist.length * 3;
      for (var c = 0; c < hist.length; c++) {
        var e = hist[c], hp = Math.min(1, e[0] * 1.5) * h * 0.44, hr = Math.min(1, e[1] * 3.2) * h * 0.44;
        g.fillStyle = "rgba(159,227,196,.35)"; g.fillRect(x0 + c * 3, mid - hp, 2, hp * 2);
        g.fillStyle = MINT; g.fillRect(x0 + c * 3, mid - hr, 2, hr * 2);
      }
      g.strokeStyle = "rgba(244,241,234,.75)"; g.lineWidth = 1; g.beginPath();
      for (var s2 = 0; s2 < 512; s2++) { var xx = (s2 / 511) * w, yy = mid - (live ? td[s2 * 4] : 0) * h * 0.4; s2 ? g.lineTo(xx, yy) : g.moveTo(xx, yy); }
      g.stroke();
      g.fillStyle = GRAY; g.font = "10px 'Space Mono', monospace"; ["+1.0", "+0.5", "0", "−0.5", "−1.0"].forEach(function (t, i) { g.fillText(t, w - 46, 14 + i * (h - 20) / 4 + (i ? 4 : 18)); });
      $(".fq__lvl").textContent = live && rms > 0.0001 ? (20 * Math.log10(rms)).toFixed(1) + " dB" : "−∞ dB";
      /* spectrum */
      var S = cvs[2]; g = S.g; w = S.w; h = S.h;
      g.fillStyle = "#0b0a09"; g.fillRect(0, 0, w, h); grid(S, 10, 6, false);
      var ny = ac ? ac.sampleRate / 2 : 24000, lo = Math.log10(20), hi = Math.log10(20000);
      var fx = function (f) { return ((Math.log10(f) - lo) / (hi - lo)) * w; };
      g.fillStyle = GRAY; [100, 1000, 10000].forEach(function (f) { g.fillText(f >= 1000 ? f / 1000 + "k" : f, fx(f) + 4, h - 8); });
      g.lineWidth = 1.4; g.strokeStyle = MAG; g.beginPath();
      var b, f, X, Y;
      for (b = 1; b < 512; b++) {
        f = (b * ny) / 1024; if (f < 20) continue;
        var v = live ? fd[b] / 255 : 0; peakHold[b] = Math.max(v, peakHold[b] - 0.006);
        X = fx(f); Y = h - 24 - v * (h - 44); b === 1 || f < 22 ? g.moveTo(X, Y) : g.lineTo(X, Y);
      }
      g.stroke(); g.strokeStyle = CYAN; g.globalAlpha = 0.7; g.beginPath();
      for (b = 1; b < 512; b++) { f = (b * ny) / 1024; if (f < 20) continue; X = fx(f); Y = h - 24 - peakHold[b] * (h - 44); f < 22 ? g.moveTo(X, Y) : g.lineTo(X, Y); }
      g.stroke(); g.globalAlpha = 1;
      if (!live) { g.fillStyle = GRAY; g.fillText("Press play", 14, 40); }
      /* timecode */
      if (playing) { var el = (performance.now() - t0) / 1000; $(".fq__tc").textContent = String(Math.floor(el / 60)).padStart(2, "0") + ":" + String(Math.floor(el % 60)).padStart(2, "0") + "." + String(Math.floor((el * 100) % 100)).padStart(2, "0"); }
      raf = requestAnimationFrame(frame);
    }
    L.onKey = function (e) { if (e.code === "Space" && e.target.tagName !== "BUTTON") { e.preventDefault(); $(".fq__play").click(); } };
    window.addEventListener("resize", sizeAll);
    function stop() { cancelAnimationFrame(raf); window.removeEventListener("resize", sizeAll); disconnectSrc(); if (fileURL) URL.revokeObjectURL(fileURL); if (ac) ac.close(); }
    sizeAll(); raf = requestAnimationFrame(frame);
  }
  E._freq = function (from) {
    if (RM || !from || !from.getBoundingClientRect) { openFreq(); return; }
    var r = from.getBoundingClientRect(), vw = innerWidth, vh = innerHeight, x0 = r.left + r.width / 2, y0 = r.top + r.height / 2, cy = vh / 2;
    var ov = document.createElement("canvas"), dpr = Math.min(2, devicePixelRatio || 1); ov.className = "ix-zoom"; ov.width = vw * dpr; ov.height = vh * dpr;
    document.body.appendChild(ov); document.documentElement.classList.add("egl-open");
    var g = ov.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    var t0 = performance.now(), opened = false, done = false, A = 520, B = 1150, C = 1600;
    function io(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function wave(x, t, amp, ph) {
      var u = x / vw, env = Math.sin(Math.PI * u);
      return amp * env * (Math.sin(u * 22 + t * 9 + ph) * 0.55 + Math.sin(u * 61 - t * 13 + ph * 2) * 0.28 + Math.sin(u * 140 + t * 21) * 0.17);
    }
    function frame(now) {
      var ms = now - t0, t = ms / 1000; g.clearRect(0, 0, vw, vh);
      g.globalAlpha = Math.min(1, ms / 420) * (ms > C - 420 ? Math.max(0, (C - ms) / 420) : 1); g.fillStyle = "#100f0d"; g.fillRect(0, 0, vw, vh); g.globalAlpha = 1;
      var a = io(Math.min(1, ms / A)), y = y0 + (cy - y0) * a, Ln = vw * a, xl = x0 - Ln * (x0 / vw), xr = xl + Ln;
      var amp = ms < A ? 0 : ms < B ? io((ms - A) / (B - A)) * vh * 0.32 : vh * 0.32 * (1 - io(Math.min(1, (ms - B) / (C - B))));
      var lines = [[1, 0, 0.95], [0.7, 1.7, 0.45], [0.45, 3.1, 0.25]];
      g.strokeStyle = "#f4f1ea"; g.lineJoin = "round";
      lines.forEach(function (ln) {
        g.globalAlpha = ln[2] * (ms > C - 300 ? Math.max(0, (C - ms) / 300) : 1); g.lineWidth = ln === lines[0] ? 1.6 : 1; g.beginPath();
        for (var x = xl; x <= xr; x += 3) { var yy = y + wave(x, t, amp * ln[0], ln[1]); x === xl ? g.moveTo(x, yy) : g.lineTo(x, yy); }
        g.stroke();
      });
      g.globalAlpha = 1;
      if (ms >= B && !opened) { opened = true; openFreq(); }
      if (ms < C) requestAnimationFrame(frame); else finish();
    }
    function finish() { if (done) return; done = true; ov.remove(); }
    requestAnimationFrame(frame);
    setTimeout(function () { if (!opened) { opened = true; openFreq(); } }, B + 60);
    setTimeout(finish, C + 400);
  };
}
