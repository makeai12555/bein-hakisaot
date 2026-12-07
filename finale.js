/* שקף סיום: "אף נער לא צריך ליפול בין הכיסאות" – אנימציה בשלבים.
   נטען לפני הסקריפט הראשי של index.html ומוסיף את עצמו כשקף האחרון. */
(function () {
  const stage = document.getElementById("stage");
  if (!stage) return;

  const css = `
  .finale { background:var(--paper); }
  .finale .ft { position:absolute; right:140px; left:140px; top:84px; font-family:'Rubik','DejaVu Sans',sans-serif; font-size:84px; font-weight:700; line-height:1.08; color:var(--ink); text-align:right; }
  .finale .fq { position:absolute; right:140px; left:140px; top:214px; font-family:'Rubik','DejaVu Sans',sans-serif; font-size:50px; font-weight:600; line-height:1.25; color:var(--coral-text); text-align:right; opacity:0; transform:translateY(-24px); transition:opacity .6s ease, transform .6s ease; }
  .finale .fq.show { opacity:1; transform:none; }
  .finale .fcard { position:absolute; top:330px; width:440px; margin-left:-220px; background:var(--card); border:2px solid var(--line); border-top:10px solid var(--coral); border-radius:28px; padding:26px 32px; text-align:right; opacity:0; transform:translateY(30px) scale(.96); transition:opacity .6s ease, transform .6s cubic-bezier(.3,1.4,.5,1); }
  .finale .fcard.show { opacity:1; transform:none; }
  .finale .fcard b { display:block; font-family:'Rubik',sans-serif; font-size:40px; color:var(--coral-text); line-height:1; }
  .finale .fcard h3 { font-family:'Rubik',sans-serif; font-size:50px; font-weight:700; color:var(--ink); margin-top:10px; }
  .finale .fcard p { font-size:31px; line-height:1.3; color:var(--body); margin-top:6px; }
  .finale .fsum { position:absolute; left:50%; top:594px; transform:translate(-50%, 20px); background:var(--ink); color:var(--paper); border-radius:999px; padding:20px 56px; font-family:'Rubik',sans-serif; font-size:46px; font-weight:700; white-space:nowrap; opacity:0; transition:opacity .7s ease, transform .7s ease; }
  .finale .fsum.show { opacity:1; transform:translate(-50%, 0); }
  .finale .fscene { position:absolute; left:0; right:0; bottom:0; height:420px; }
  .finale .ffloor { position:absolute; left:80px; right:80px; bottom:56px; height:4px; background:var(--line); border-radius:2px; }
  .finale .fchair { position:absolute; bottom:60px; width:260px; height:330px; margin-left:-130px; }
  .finale .fbridge { position:absolute; height:14px; bottom:274px; background:var(--coral-light); border-radius:7px; transform:scaleX(0); transform-origin:right center; transition:transform .7s cubic-bezier(.5,0,.2,1); }
  .finale .fbridge.show { transform:scaleX(1); }
  .finale .fball { position:absolute; left:0; bottom:0; width:76px; height:76px; border-radius:50%;
    background:radial-gradient(circle at 35% 30%, #F9A07F 0 18%, var(--coral) 55%, #B9411F 100%); will-change:transform; }
  .finale .fring { position:absolute; width:150px; height:150px; margin-left:-75px; bottom:237px; border-radius:50%; border:6px solid var(--coral); opacity:0; }
  .finale .fring.go { animation:fring 1.4s ease-out 2; }
  @keyframes fring { from { transform:scale(.4); opacity:.9; } to { transform:scale(1.5); opacity:0; } }
  `;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  // chair centers on the 1920 stage (right → left, Hebrew reading order)
  const C = [1500, 960, 420];
  const SEAT = 274;            // ball bottom when sitting on a seat (scene px)
  const FLOOR = 60;            // ball bottom on the floor
  const R = 38;                // ball radius
  const CHAIR = '<svg viewBox="0 0 260 330" width="260" height="330" aria-hidden="true"><rect x="196" y="0" width="22" height="200" rx="8" fill="#15203B"/><rect x="20" y="116" width="216" height="26" rx="10" fill="#15203B"/><rect x="34" y="142" width="18" height="188" rx="7" fill="#15203B"/><rect x="196" y="142" width="18" height="188" rx="7" fill="#15203B"/><rect x="58" y="226" width="150" height="12" rx="6" fill="#4A5A8C"/></svg>';

  const sec = document.createElement("section");
  sec.className = "slide finale";
  sec.dataset.n = "8";
  sec.innerHTML =
    '<h2 class="ft">אף נער לא צריך ליפול בין הכיסאות.</h2>' +
    '<p class="fq"></p>' +
    '<div class="fcard" style="left:' + C[0] + 'px"><b>01</b><h3>מה קיים?</h3><p>מענים עדכניים</p></div>' +
    '<div class="fcard" style="left:' + C[1] + 'px"><b>02</b><h3>איך מפנים?</h3><p>דרך ברורה ופשוטה וטופס אינטייק משותף</p></div>' +
    '<div class="fcard" style="left:' + C[2] + 'px"><b>03</b><h3>מי הכתובת?</h3><p>אנשי קשר מעודכנים</p></div>' +
    '<p class="fsum">מידע מעודכן הוא חלק מהמענה הטיפולי.</p>' +
    '<div class="fscene">' +
      '<div class="ffloor"></div>' +
      C.map(c => '<div class="fchair" style="left:' + c + 'px">' + CHAIR + '</div>').join("") +
      '<div class="fbridge" style="left:' + (C[1] + 106) + 'px; width:' + (C[0] - C[1] - 216) + 'px"></div>' +
      '<div class="fbridge" style="left:' + (C[2] + 106) + 'px; width:' + (C[1] - C[2] - 216) + 'px"></div>' +
      '<div class="fring" style="left:' + (C[2] - 20) + 'px"></div>' +
      '<div class="fball"></div>' +
    '</div>';
  stage.appendChild(sec);

  const $ = (s) => sec.querySelector(s);
  const ball = $(".fball"), q = $(".fq"), cards = sec.querySelectorAll(".fcard"), bridges = sec.querySelectorAll(".fbridge"), sum = $(".fsum"), ring = $(".fring");
  const Q1 = "מה צריך לקרות כדי שהכדור לא ייפול ונצליח לתת מענה?";
  const Q2 = "כדי שזה לא יקרה, כולנו צריכים לדעת:";
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ball center x on a chair seat (a bit in front of the backrest)
  const onChair = (i) => C[i] - 20;
  let bx = onChair(0), by = SEAT, phase = -1, timers = [], anim = null;

  function tf(x, y) { return "translate(" + (x - R) + "px," + (-y) + "px) rotate(" + (x / R) + "rad)"; }
  function place(x, y) { bx = x; by = y; if (anim) { anim.cancel(); anim = null; } ball.style.transform = tf(x, y); }
  function roll(points, dur, easing) {
    if (anim) anim.cancel();
    const frames = points.map(p => ({ transform: tf(p[0], p[1]), offset: p[2] }));
    const last = points[points.length - 1];
    bx = last[0]; by = last[1];
    if (reduce) { place(bx, by); return; }
    anim = ball.animate(frames, { duration: dur, easing: easing || "linear", fill: "forwards" });
  }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }

  function intro() {
    clearTimers();
    phase = 0;
    q.classList.remove("show"); q.textContent = Q1;
    cards.forEach(c => c.classList.remove("show"));
    bridges.forEach(b => b.classList.remove("show"));
    sum.classList.remove("show"); ring.classList.remove("go");
    ball.style.opacity = "1";
    const start = C[0] + 40, edge = C[0] - 112, gap = (C[0] - 130 + C[1] + 130) / 2;
    place(start, SEAT);
    later(() => roll([
      [start, SEAT, 0],
      [edge, SEAT, .34],
      [gap + 10, FLOOR, .56],
      [gap - 6, FLOOR + 90, .68],
      [gap - 16, FLOOR, .79],
      [gap - 22, FLOOR + 34, .87],
      [gap - 26, FLOOR, .94],
      [gap - 28, FLOOR, 1]
    ], 2700, "ease-in-out"), 500);
    // the ball has fallen – hold a beat, then ask
    later(() => q.classList.add("show"), 500 + 2700 + 1000);
  }

  function step(p) {
    clearTimers();
    phase = p;
    if (p >= 1) {
      q.textContent = Q2; q.classList.add("show");
      cards[0].classList.add("show");
    }
    if (p === 1) {
      // ball back onto the first chair: we know what exists
      ball.style.transition = "opacity .35s"; ball.style.opacity = "0";
      later(() => { place(onChair(0), SEAT); ball.style.opacity = "1"; }, 380);
    }
    if (p >= 2) { cards[1].classList.add("show"); bridges[0].classList.add("show"); }
    if (p === 2) later(() => roll([[bx, SEAT, 0], [onChair(1), SEAT, 1]], 1300, "ease-in-out"), 650);
    if (p >= 3) { cards[2].classList.add("show"); bridges[1].classList.add("show"); }
    if (p === 3) {
      later(() => roll([[bx, SEAT, 0], [onChair(2), SEAT, 1]], 1300, "ease-in-out"), 650);
      later(() => { ring.classList.remove("go"); void ring.offsetWidth; ring.classList.add("go"); }, 2000);
    }
    if (p >= 4) sum.classList.add("show");
  }
  // jump straight to a phase (when stepping backwards)
  function snap(p) {
    clearTimers();
    phase = p;
    q.textContent = p >= 1 ? Q2 : Q1;
    q.classList.toggle("show", true);
    cards.forEach((c, i) => c.classList.toggle("show", p >= i + 1));
    bridges.forEach((b, i) => b.classList.toggle("show", p >= i + 2));
    sum.classList.toggle("show", p >= 4);
    ball.style.opacity = "1";
    if (p === 0) place((C[0] - 130 + C[1] + 130) / 2 - 28, FLOOR);
    else place(onChair(Math.min(p, 3) - 1), SEAT);
  }

  const isOn = () => sec.classList.contains("on");
  new MutationObserver(() => {
    if (isOn() && phase === -1) intro();
    if (!isOn() && phase !== -1) { clearTimers(); phase = -1; }
  }).observe(sec, { attributes: true, attributeFilter: ["class"] });

  // take over next/prev while there are steps left on this slide
  function wantNext() { return isOn() && phase >= 0 && phase < 4; }
  function wantPrev() { return isOn() && phase > 0; }
  document.addEventListener("keydown", (e) => {
    if (!isOn()) return;
    const nextKeys = ["ArrowLeft", "PageDown", "ArrowDown", " ", "Enter"], prevKeys = ["ArrowRight", "PageUp", "ArrowUp", "Backspace"];
    if (nextKeys.includes(e.key) && wantNext()) { e.preventDefault(); e.stopImmediatePropagation(); step(phase + 1); }
    else if (prevKeys.includes(e.key) && wantPrev()) { e.preventDefault(); e.stopImmediatePropagation(); snap(phase - 1); }
  }, true);
  document.addEventListener("click", (e) => {
    const t = e.target && e.target.closest ? e.target : null;
    if (!t) return;
    if (t.closest("#next") && wantNext()) { e.stopImmediatePropagation(); e.preventDefault(); step(phase + 1); }
    else if (t.closest("#prev") && wantPrev()) { e.stopImmediatePropagation(); e.preventDefault(); snap(phase - 1); }
  }, true);
  sec.addEventListener("click", () => { if (wantNext()) step(phase + 1); });
})();
