import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";

/* ---------- data (all fictional) ---------- */
const STAYS = [
  { id: "garden", name: "The Garden Room", sleeps: 2, rate: 95, tag: "Quiet and private", blurb: "A private terrace, a deep bath and a garden that wakes up before you do.", feats: ["King bed", "Deep soaking bath", "Private terrace", "Breakfast basket"], art: 0 },
  { id: "loft", name: "The Loft", sleeps: 4, rate: 140, tag: "Room to spread out", blurb: "Two floors, a small kitchen and a long window facing the hills.", feats: ["Two bedrooms", "Small kitchen", "Hill-view window", "Reading nook"], art: 1 },
  { id: "cottage", name: "The Cottage", sleeps: 6, rate: 210, tag: "Gather everyone", blurb: "Your own cottage with a fire pit, a long table and space for the whole family.", feats: ["Three bedrooms", "Fire pit and long table", "Full kitchen", "Private garden"], art: 2 },
];

const XP = [
  { id: "walk", name: "Sunrise walk", when: "Daily, 05:45", len: "2 hours", price: "Included", text: "A guided walk to the viewpoint while the valley is still blue, with hot coffee waiting at the top." },
  { id: "cook", name: "Cooking evening", when: "Thu and Sat, 17:30", len: "3 hours", price: "$38 per guest", text: "Cook a local supper with our chef, then eat it together at the long table." },
  { id: "picnic", name: "River picnic", when: "On request", len: "Half day", price: "$24 per guest", text: "A packed basket, a blanket and a quiet spot by the water that we will point you to." },
  { id: "stars", name: "Stargazing", when: "Fridays, after dark", len: "90 minutes", price: "Included", text: "Lie back, look up and learn a few constellations. Blankets and cocoa provided." },
];

const STEPS = [
  { t: "Before you come", d: "A week ahead we send directions, parking details and a short checklist, so nothing is a surprise." },
  { t: "When you arrive", d: "Check in from 14:00. Someone meets you at the gate with a welcome drink and a quick tour." },
  { t: "While you stay", d: "Message us any time. Fresh linen, firewood and breakfast baskets arrive without you asking." },
  { t: "When you leave", d: "Check out by 11:00, or ask for a late option. We handle the rest." },
];

const FAQ = [
  ["Can I bring children?", "Yes. The Loft and The Cottage are set up for families, and we can add a cot or a booster seat if you tell us in advance."],
  ["Is breakfast included?", "A breakfast basket is included in The Garden Room. In the other stays it can be added for a small fee."],
  ["What is your cancellation policy?", "In a real project this is where the lodge's own policy would sit. For this concept, no bookings are taken."],
  ["Do you allow pets?", "Dogs are welcome in The Cottage by arrangement. Please ask before you book."],
];

const REVIEWS = [
  ["We arrived tired and left rested. The little touches made it.", "Sample guest, The Garden Room"],
  ["The long table by the fire pit was the best part of our trip.", "Sample guest, The Cottage"],
  ["Easy to book, easier to stay. We are already planning a return.", "Sample guest, The Loft"],
];

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DOW = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const CLEANING = 25;

/* ---------- date helpers ---------- */
const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const sameDay = (a, b) => a && b && a.getTime() === b.getTime();
const fmt = (d) => d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
const TODAY = startOfDay(new Date());

/* deterministic "booked" nights so the concept feels real but never changes between visits */
function isBooked(stayId, d) {
  const key = stayId + d.getFullYear() + "-" + d.getMonth() + "-" + d.getDate();
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) % 100 < 22;
}
function rangeFree(stayId, a, b) {
  for (let d = a; d < b; d = addDays(d, 1)) if (isBooked(stayId, d)) return false;
  return true;
}
function quote(stay, a, b) {
  if (!a || !b) return null;
  let sub = 0, nights = 0, weekend = 0;
  for (let d = a; d < b; d = addDays(d, 1)) {
    const wk = d.getDay() === 5 || d.getDay() === 6;
    sub += stay.rate * (wk ? 1.15 : 1);
    if (wk) weekend++;
    nights++;
  }
  const discount = nights >= 3 ? sub * 0.08 : 0;
  return { nights, weekend, sub: Math.round(sub), discount: Math.round(discount), total: Math.round(sub - discount + CLEANING) };
}

/* ---------- WebGL hero (soft morning light on water) ---------- */
const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;
const FRAG = `#version 300 es
precision highp float;
out vec4 o; uniform vec2 r; uniform float t; uniform vec2 m;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float a=.5, s=0.; for(int i=0;i<5;i++){ s+=a*n(p); p=p*2.02+vec2(3.1,1.7); a*=.5; } return s; }
void main(){
  vec2 uv = gl_FragCoord.xy / r; vec2 q = uv; q.x *= r.x / r.y;
  q += (m - .5) * .04;
  float horizon = .46;
  vec3 skyTop = vec3(.96,.90,.80), skyLow = vec3(.99,.80,.55), deep = vec3(.30,.23,.17);
  vec3 col = mix(skyLow, skyTop, smoothstep(horizon, 1., uv.y));
  /* sun */
  vec2 sp = vec2(.5 * r.x / r.y + (m.x - .5) * .05, horizon + .04);
  float d = length(q - sp);
  col += vec3(1.,.78,.45) * (.35 * exp(-d * 5.) + .25 * exp(-d * 14.));
  col = mix(col, vec3(1.,.95,.80), 1. - smoothstep(.068, .075, d));
  /* hills */
  float hill = horizon + .05 + .045 * fbm(vec2(q.x * 2.2, 1.7)) + .02 * sin(q.x * 3. + .6);
  float hill2 = horizon + .015 + .05 * fbm(vec2(q.x * 3.1 + 9., 4.2));
  col = mix(col, vec3(.74,.60,.46), (1. - smoothstep(hill - .004, hill + .004, uv.y)) * .75);
  col = mix(col, vec3(.55,.42,.31), 1. - smoothstep(hill2 - .004, hill2 + .004, uv.y));
  /* water */
  if (uv.y < horizon) {
    float k = (horizon - uv.y) / horizon;
    vec2 w = vec2(q.x * (6. + 20. * k), uv.y * 60. + t * .35);
    float ripple = fbm(w + fbm(w * .6 + t * .12) * 2.);
    vec3 water = mix(vec3(.93,.74,.50), deep, pow(k, .8) * .9);
    float glint = smoothstep(.62, .95, ripple) * exp(-abs(q.x - sp.x) * (4. + 10. * k)) * (1. - k * .6);
    water += vec3(1.,.85,.55) * glint * 1.1;
    col = mix(water, col, 0.);
  }
  col = mix(col, col * vec3(1.02,.98,.93), .5);
  col *= 1. - .22 * pow(length(uv - .5) * 1.25, 2.);
  o = vec4(col, 1.);
}`;

function Hero3D() {
  const ref = useRef(null);
  const [ok, setOk] = useState(true);
  useEffect(() => {
    const cv = ref.current;
    const gl = cv && cv.getContext("webgl2", { antialias: false, powerPreference: "low-power" });
    if (!gl) { setOk(false); return; }
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { setOk(false); return; }
    gl.useProgram(pr);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(pr, "r"), uT = gl.getUniformLocation(pr, "t"), uM = gl.getUniformLocation(pr, "m");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let mx = .5, my = .5, tx = .5, ty = .5, raf = 0, visible = true, start = performance.now();
    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(2, Math.floor(cv.clientWidth * dpr)), hgt = Math.max(2, Math.floor(cv.clientHeight * dpr));
      if (cv.width !== w || cv.height !== hgt) { cv.width = w; cv.height = hgt; }
      gl.viewport(0, 0, cv.width, cv.height);
    };
    const draw = (now) => {
      size();
      mx += (tx - mx) * .06; my += (ty - my) * .06;
      gl.uniform2f(uR, cv.width, cv.height);
      gl.uniform1f(uT, reduce ? 4 : (now - start) / 1000);
      gl.uniform2f(uM, mx, my);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = (now) => { if (visible && !document.hidden) draw(now); raf = requestAnimationFrame(loop); };
    const onMove = (e) => { const b = cv.getBoundingClientRect(); tx = (e.clientX - b.left) / b.width; ty = 1 - (e.clientY - b.top) / b.height; };
    const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; });
    io.observe(cv);
    window.addEventListener("pointermove", onMove, { passive: true });
    const onResize = () => draw(performance.now());
    window.addEventListener("resize", onResize);
    draw(performance.now());
    if (!reduce) raf = requestAnimationFrame(loop);
    document.documentElement.setAttribute("data-webgl", "1");
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("pointermove", onMove); window.removeEventListener("resize", onResize); };
  }, []);
  return ok ? <canvas ref={ref} className="hero__gl" aria-hidden="true" /> : <div className="hero__fallback" aria-hidden="true" />;
}

/* ---------- little illustrations for each stay ---------- */
function StayArt({ n }) {
  const c = [
    { sky: "#f1d9b4", a: "#c98f55", b: "#7e5a3a", c: "#4b3a2b" },
    { sky: "#e8dcc6", a: "#a9885e", b: "#6c5238", c: "#3b2e22" },
    { sky: "#f4cf9f", a: "#bd7d4a", b: "#74482c", c: "#43291a" },
  ][n];
  return (
    <svg viewBox="0 0 400 260" role="img" aria-label="Illustration of the stay" preserveAspectRatio="xMidYMid slice">
      <rect width="400" height="260" fill={c.sky} />
      <circle cx={n === 1 ? 300 : 90} cy="78" r="30" fill="#fff3d6" opacity=".9" />
      <path d="M0 170 Q70 120 140 160 T290 150 T400 165 V260 H0Z" fill={c.a} opacity=".7" />
      <path d="M0 195 Q90 150 190 185 T400 180 V260 H0Z" fill={c.b} />
      {n === 0 && <g fill={c.c}><rect x="150" y="150" width="110" height="60" /><path d="M140 152 L205 112 L270 152Z" /><rect x="190" y="178" width="24" height="32" fill="#f1d9b4" /><rect x="224" y="168" width="22" height="18" fill="#ffe7b0" /></g>}
      {n === 1 && <g fill={c.c}><rect x="120" y="120" width="150" height="92" /><rect x="120" y="108" width="150" height="14" fill="#2c2118" /><rect x="140" y="138" width="30" height="22" fill="#ffe7b0" /><rect x="186" y="138" width="30" height="22" fill="#ffe7b0" /><rect x="232" y="138" width="24" height="22" fill="#ffe7b0" /><rect x="170" y="176" width="26" height="36" fill="#f1d9b4" /></g>}
      {n === 2 && <g fill={c.c}><path d="M100 212 V158 L170 112 L240 158 V212Z" /><rect x="240" y="170" width="70" height="42" /><path d="M232 172 L275 142 L318 172Z" /><rect x="150" y="170" width="28" height="42" fill="#f4cf9f" /><circle cx="345" cy="205" r="10" fill="#ffb84f" /><circle cx="345" cy="205" r="5" fill="#fff1c9" /></g>}
      <path d="M0 225 Q100 210 200 225 T400 222 V260 H0Z" fill={c.c} opacity=".55" />
    </svg>
  );
}

/* ---------- calendar ---------- */
function Calendar({ stay, from, to, onPick }) {
  const [view, setView] = useState(new Date(TODAY.getFullYear(), TODAY.getMonth(), 1));
  const first = new Date(view.getFullYear(), view.getMonth(), 1);
  const lead = (first.getDay() + 6) % 7;
  const days = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < lead; i++) cells.push(null);
  for (let i = 1; i <= days; i++) cells.push(new Date(view.getFullYear(), view.getMonth(), i));
  const canPrev = view > new Date(TODAY.getFullYear(), TODAY.getMonth(), 1);
  const maxView = new Date(TODAY.getFullYear(), TODAY.getMonth() + 11, 1);
  return (
    <div className="cal" role="group" aria-label={"Choose dates, " + MONTHS[view.getMonth()] + " " + view.getFullYear()}>
      <div className="cal__head">
        <button type="button" className="icon-btn" aria-label="Previous month" disabled={!canPrev} onClick={() => setView(new Date(view.getFullYear(), view.getMonth() - 1, 1))}>‹</button>
        <strong>{MONTHS[view.getMonth()]} {view.getFullYear()}</strong>
        <button type="button" className="icon-btn" aria-label="Next month" disabled={view >= maxView} onClick={() => setView(new Date(view.getFullYear(), view.getMonth() + 1, 1))}>›</button>
      </div>
      <div className="cal__grid">
        {DOW.map((d) => <span key={d} className="cal__dow" aria-hidden="true">{d}</span>)}
        {cells.map((d, i) => {
          if (!d) return <span key={"e" + i} />;
          const past = d < TODAY;
          const booked = !past && isBooked(stay.id, d);
          const inRange = from && to && d > from && d < to;
          const edge = sameDay(d, from) || sameDay(d, to);
          const cls = "cal__day" + (booked ? " is-booked" : "") + (inRange ? " is-range" : "") + (edge ? " is-edge" : "");
          return (
            <button key={i} type="button" className={cls} disabled={past || (booked && !(from && !to))}
              aria-pressed={edge} aria-label={fmt(d) + (booked ? ", booked" : "")}
              onClick={() => onPick(d)}>{d.getDate()}</button>
          );
        })}
      </div>
      <p className="cal__legend"><i className="dot dot--free" /> Free <i className="dot dot--booked" /> Booked <i className="dot dot--sel" /> Your dates</p>
    </div>
  );
}

/* ---------- booking panel ---------- */
function Booking({ stayId, setStayId, guests, setGuests }) {
  const stay = STAYS.find((s) => s.id === stayId);
  const [from, setFrom] = useState(null);
  const [to, setTo] = useState(null);
  const [note, setNote] = useState("");
  const [done, setDone] = useState(false);
  const [name, setName] = useState("");

  useEffect(() => { setFrom(null); setTo(null); setNote(""); setDone(false); }, [stayId]);
  useEffect(() => { if (guests > stay.sleeps) setGuests(stay.sleeps); }, [stayId]);

  const pick = (d) => {
    setDone(false);
    if (!from || (from && to)) { setFrom(d); setTo(null); setNote("Now choose your check-out day."); return; }
    if (d <= from) { setFrom(d); setNote("Now choose your check-out day."); return; }
    if (!rangeFree(stay.id, from, d)) { setFrom(d); setTo(null); setNote("Some of those nights are taken. Pick another range."); return; }
    setTo(d); setNote("");
  };
  const q = quote(stay, from, to);

  const submit = (e) => { e.preventDefault(); if (q) setDone(true); else setNote("Please choose your dates first."); };

  return (
    <div className="book" id="book">
      <div className="book__left">
        <h2 className="h2">Find your <em>stay</em></h2>
        <p className="lead">Pick a place, choose your nights and see the full price before you decide. Nothing is charged here: this is a concept.</p>
        <div className="seg" role="radiogroup" aria-label="Choose a stay">
          {STAYS.map((s) => (
            <button key={s.id} type="button" role="radio" aria-checked={s.id === stayId} className={s.id === stayId ? "is-on" : ""} onClick={() => setStayId(s.id)}>
              <strong>{s.name}</strong><span>Sleeps {s.sleeps} · ${s.rate}</span>
            </button>
          ))}
        </div>
        <Calendar stay={stay} from={from} to={to} onPick={pick} />
        <p className="note" role="status" aria-live="polite">{note || (from && to ? "Your dates are free. Review the price on the right." : "Choose a check-in day to begin.")}</p>
      </div>
      <form className="book__right" onSubmit={submit} noValidate>
        <h3>{stay.name}</h3>
        <p className="muted">{stay.tag}</p>
        <label className="field">Guests
          <select value={guests} onChange={(e) => setGuests(+e.target.value)}>
            {Array.from({ length: stay.sleeps }, (_, i) => <option key={i} value={i + 1}>{i + 1} {i ? "guests" : "guest"}</option>)}
          </select>
        </label>
        <dl className="dates">
          <div><dt>Check in</dt><dd>{from ? fmt(from) : "Choose a day"}</dd></div>
          <div><dt>Check out</dt><dd>{to ? fmt(to) : "Choose a day"}</dd></div>
        </dl>
        {q ? (
          <ul className="price" aria-live="polite">
            <li><span>${stay.rate} × {q.nights} {q.nights === 1 ? "night" : "nights"}{q.weekend ? " (Fri and Sat +15%)" : ""}</span><b>${q.sub}</b></li>
            {q.discount > 0 && <li className="good"><span>Stay 3 or more nights, 8% off</span><b>−${q.discount}</b></li>}
            <li><span>Cleaning</span><b>${CLEANING}</b></li>
            <li className="total"><span>Total</span><b>${q.total}</b></li>
          </ul>
        ) : <p className="muted pad">Choose your dates to see the price.</p>}
        <label className="field">Your name
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Optional" autoComplete="off" />
        </label>
        <button className="btn" type="submit">Request this stay</button>
        {done && <p className="done" role="status">Thank you{name ? ", " + name : ""}. This is a concept, so no booking was made and nothing was charged. A real site would confirm by email.</p>}
      </form>
    </div>
  );
}

/* ---------- page ---------- */
function Header({ open, setOpen }) {
  const [solid, setSolid] = useState(false);
  useEffect(() => { const f = () => setSolid(window.scrollY > 40); f(); window.addEventListener("scroll", f, { passive: true }); return () => window.removeEventListener("scroll", f); }, []);
  const links = [["Stays", "#stays"], ["Book", "#book"], ["Experiences", "#experiences"], ["Arrive", "#arrive"]];
  return (
    <header className={"hdr" + (solid || open ? " is-solid" : "")}>
      <a className="brand" href="#top" aria-label="Stay Easy, home"><span className="brand__mark" aria-hidden="true">S</span>Stay Easy</a>
      <nav className={"nav" + (open ? " is-open" : "")} aria-label="Main">
        {links.map(([t, h]) => <a key={h} href={h} onClick={() => setOpen(false)}>{t}</a>)}
        <a className="btn btn--sm" href="#book" onClick={() => setOpen(false)}>Check availability</a>
      </nav>
      <button className="burger" type="button" aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}><span /><span /></button>
    </header>
  );
}

function Reveal({ children, className = "" }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) { setOn(true); return; }
    const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: .12 });
    io.observe(el); return () => io.disconnect();
  }, []);
  return <div ref={ref} className={"rv " + className + (on ? " is-in" : "")}>{children}</div>;
}

function App() {
  const [open, setOpen] = useState(false);
  const [stayId, setStayId] = useState("garden");
  const [guests, setGuests] = useState(2);
  const [xp, setXp] = useState("walk");
  const [faq, setFaq] = useState(0);
  const [sent, setSent] = useState(false);
  const [filter, setFilter] = useState(0);
  const x = XP.find((e) => e.id === xp);
  const shown = useMemo(() => STAYS.filter((s) => s.sleeps >= filter), [filter]);

  const choose = (id) => { setStayId(id); document.getElementById("book").scrollIntoView({ behavior: "smooth" }); };

  return (
    <>
      <a className="skip" href="#stays">Skip to stays</a>
      <Header open={open} setOpen={setOpen} />
      <main id="top">
        <section className="hero">
          <Hero3D />
          <div className="hero__veil" />
          <div className="hero__in">
            <p className="eyebrow">Boutique stays · Your next escape</p>
            <h1>Arrive.<br /><em>Unwind.</em></h1>
            <p className="hero__lead">Three quiet places to stay, a handful of slow experiences and a booking that takes less than a minute.</p>
            <div className="hero__cta">
              <a className="btn" href="#book">Find your stay</a>
              <a className="btn btn--ghost" href="#stays">See the stays</a>
            </div>
          </div>
          <ul className="hero__facts" aria-label="At a glance">
            <li><b>3</b> places to stay</li><li><b>14:00</b> easy check-in</li><li><b>4</b> slow experiences</li>
          </ul>
        </section>

        <section className="sec" id="stays">
          <Reveal>
            <p className="eyebrow">Stays</p>
            <h2 className="h2">Three places to <em>settle in</em></h2>
            <div className="filters" role="group" aria-label="Filter stays by group size">
              {[[0, "All"], [3, "3 or more guests"], [5, "5 or more guests"]].map(([v, t]) => (
                <button key={v} type="button" aria-pressed={filter === v} onClick={() => setFilter(v)}>{t}</button>
              ))}
            </div>
          </Reveal>
          <div className="cards">
            {shown.map((s) => (
              <Reveal key={s.id} className="card-wrap">
                <article className="card">
                  <div className="card__art"><StayArt n={s.art} /><span className="card__tag">{s.tag}</span></div>
                  <div className="card__body">
                    <h3>{s.name}</h3>
                    <p className="muted">Sleeps {s.sleeps} · from <b>${s.rate}</b> a night</p>
                    <p>{s.blurb}</p>
                    <ul className="chips">{s.feats.map((f) => <li key={f}>{f}</li>)}</ul>
                    <button className="btn btn--line" type="button" onClick={() => choose(s.id)}>Check dates</button>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="sec sec--tint">
          <Reveal><Booking stayId={stayId} setStayId={setStayId} guests={guests} setGuests={setGuests} /></Reveal>
        </section>

        <section className="sec" id="experiences">
          <Reveal>
            <p className="eyebrow">Experiences</p>
            <h2 className="h2">Beyond <em>the room</em></h2>
            <div className="xp">
              <div className="xp__tabs" role="tablist" aria-label="Experiences">
                {XP.map((e) => (
                  <button key={e.id} role="tab" id={"tab-" + e.id} aria-selected={e.id === xp} aria-controls="xp-panel" className={e.id === xp ? "is-on" : ""} onClick={() => setXp(e.id)}>
                    <strong>{e.name}</strong><span>{e.when}</span>
                  </button>
                ))}
              </div>
              <div className="xp__panel" id="xp-panel" role="tabpanel" aria-labelledby={"tab-" + xp}>
                <h3>{x.name}</h3>
                <p className="lead">{x.text}</p>
                <dl className="facts"><div><dt>When</dt><dd>{x.when}</dd></div><div><dt>How long</dt><dd>{x.len}</dd></div><div><dt>Cost</dt><dd>{x.price}</dd></div></dl>
                <a className="btn btn--line" href="#book">Add to your stay</a>
              </div>
            </div>
          </Reveal>
        </section>

        <section className="sec sec--dark" id="arrive">
          <Reveal>
            <p className="eyebrow">Arrive</p>
            <h2 className="h2">An easy <em>arrival</em></h2>
            <ol className="steps">
              {STEPS.map((s, i) => <li key={s.t}><b>{String(i + 1).padStart(2, "0")}</b><div><strong>{s.t}</strong><p>{s.d}</p></div></li>)}
            </ol>
          </Reveal>
        </section>

        <section className="sec">
          <Reveal>
            <p className="eyebrow">Guests say</p>
            <h2 className="h2">Kind <em>words</em></h2>
            <div className="quotes">
              {REVIEWS.map(([q, who]) => <blockquote key={who}><p>“{q}”</p><cite>{who}</cite></blockquote>)}
            </div>
            <p className="note">Sample comments written for this concept. They are not from real guests.</p>
          </Reveal>
        </section>

        <section className="sec sec--tint">
          <Reveal className="two">
            <div>
              <p className="eyebrow">Questions</p>
              <h2 className="h2">Good to <em>know</em></h2>
              <div className="faq">
                {FAQ.map(([q, a], i) => (
                  <div key={q} className={"faq__i" + (faq === i ? " is-open" : "")}>
                    <h3><button type="button" aria-expanded={faq === i} onClick={() => setFaq(faq === i ? -1 : i)}>{q}<span aria-hidden="true">{faq === i ? "–" : "+"}</span></button></h3>
                    {faq === i && <p>{a}</p>}
                  </div>
                ))}
              </div>
            </div>
            <form className="enq" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
              <h3>Ask us anything</h3>
              <label className="field">Email<input type="email" required placeholder="you@example.com" /></label>
              <label className="field">Message<textarea rows="4" placeholder="Tell us about your trip" /></label>
              <button className="btn" type="submit">Send message</button>
              {sent && <p className="done" role="status">Thank you. This is a concept, so no message was sent.</p>}
            </form>
          </Reveal>
        </section>
      </main>

      <footer className="ftr">
        <div className="ftr__top">
          <a className="brand" href="#top"><span className="brand__mark" aria-hidden="true">S</span>Stay Easy</a>
          <p>Check in from 14:00 · Check out by 11:00 · Hillside Road, The Valley</p>
        </div>
        <p className="ftr__concept">Stay Easy is a fictional concept business created by Vintage Advertising to show what a Premium website can do. No rooms can be booked and nothing is charged.</p>
        <p className="ftr__fine">Concept by <a href="https://vintageadvertising.online/">Vintage Advertising</a></p>
      </footer>
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);
