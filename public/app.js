// Lune demo — page behaviour: Doha clock and theme, real moon phase,
// price card, booking slip, the live AI chat (streamed from /api/chat),
// the owner's phone, and the English/Arabic switch.

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const TZ = "Asia/Qatar";

// ---------- words ----------
const T = {
  en: {
    band: "DEMO · Lune is a made-up salon. The front desk is a real AI receptionist by NOVARYX. Prices and names are samples.",
    nav1: "One night", nav2: "Prices", nav3: "Questions", nav4: "Visit",
    live: "Live", day: "Day", night: "Night", book: "Book a visit", modeLabel: "Day or night look",
    itsNow: "It's", inDoha: "in Doha.", openNow: "We're open.", closedNow: "We're closed, the desk isn't.",
    h1a: "Still", h1b: "open", h1c: "at 2", h1d: "am.",
    lede: "Our front desk answers prices, finds a free time and books you in, in English or Arabic, at any hour.",
    askNow: "Ask the front desk", seePrices: "See prices", chip: "Booked at 1:47 am · brow lamination",
    deskName: "Lune front desk", deskSub: "AI receptionist · replies in seconds", demoTag: "DEMO",
    msgLabel: "Message the front desk", placeholder: "Ask about prices, times or bookings…", send: "Send",
    credit: "Receptionist by NOVARYX", ownerPhone: "The salon owner's phone",
    ownerSub: "Owner's phone · alerts from the desk", ownerCap: "Every booking and every \"can I talk to a person\" lands here.",
    nightH: "One night at Lune.", nightP: "The salon closes at 10. The questions don't. Scroll through one night at a front desk that never sleeps. (Sample night.)", skyCap: "Doha, a sample night",
    pricesH: "The price card.", pricesP: "Tap a treatment to see the next free times. Prices in QAR. Sample prices for the demo.",
    cardSub: "West Bay, Doha · QAR", reviewsH: "What clients say.",
    reviewSlot: "Real Google reviews go here when a salon goes live. We never write fake ones.",
    faqH: "Questions, answered.", visitH: "Come and see us.", addrLab: "Address", hoursLab: "Hours",
    askWay: "Ask the way in chat", map: "Map goes here (the salon's Google Maps pin)",
    footH: "Goodnight from Lune. The desk stays", footUp: "up.", askBar: "Ask Lune anything…",
    visitLab: "Visit", deskLab: "Front desk", awake: "Awake now ·", followLab: "Follow",
    ig: "Instagram (sample link)", tt: "TikTok (sample link)", wa: "WhatsApp: ask the desk",
    tonight: "Tonight over Doha:", footDemo: "A demo salon. Photos are AI-generated. Prices, names and the night above are samples.",
    askLune: "Ask Lune",
    hello: "Hi, I'm Lune's front desk. Ask me about prices, free times or booking, in English or Arabic.",
    sugg: ["What's free tonight?", "How much is brow lamination?", "Book a gel manicure tomorrow", "Can I talk to a person?"],
    checking: "Checking the calendar", booking: "Booking it", thinking: "Typing",
    bookedTitle: "Booked", min: "min", from: "from",
    slipFor: "Next free times", slipNone: "Nothing free that day. Try another.", slipAsk: "Book this in chat",
    slipMsg: (s, d, t) => `I'd like to book ${s} on ${d} at ${t}.`,
    today: "Today", tomorrow: "Tomorrow", closedDay: "closed",
    nNew: "New booking", nHand: "Needs a person", nSample: "sample",
    handoffNote: "The team has been alerted. (Demo: no one will actually reply.)",
    errBusy: "The desk is busy for a moment. Try again in a few seconds.",
    errLimit: "That's a lot of messages for a demo. Try again in a few minutes.",
    errNet: "The connection dropped. Try again.",
    offline: "Live AI isn't switched on for this copy of the demo, so this is a scripted answer. See README to switch it on.",
    offlineDaily: "The demo's live AI has reached its limit for today, so these are scripted answers. It's back tomorrow.",
    moons: ["New moon", "Waxing crescent", "First quarter", "Waxing gibbous", "Full moon", "Waning gibbous", "Last quarter", "Waning crescent"],
    hoursText: (h) => `Sat–Thu ${h.sat[0]}–${h.sat[1]} · Fri ${h.fri[0]}–${h.fri[1]}`,
  },
  ar: {
    band: "نسخة تجريبية · لون صالون غير حقيقي. موظف الاستقبال ذكاء اصطناعي حقيقي من NOVARYX. الأسعار والأسماء أمثلة.",
    nav1: "ليلة واحدة", nav2: "الأسعار", nav3: "أسئلة", nav4: "الزيارة",
    live: "مباشر", day: "نهار", night: "ليل", book: "احجزي موعداً", modeLabel: "مظهر النهار أو الليل",
    itsNow: "الساعة", inDoha: "في الدوحة.", openNow: "نحن مفتوحون.", closedNow: "الصالون مغلق، والاستقبال لا.",
    h1a: "ما", h1b: "زلنا", h1c: "نرد الساعة", h1d: "٢ فجراً.",
    lede: "يجيب الاستقبال عن الأسعار، ويجد موعداً متاحاً ويحجزه لكِ، بالعربية أو الإنجليزية، في أي ساعة.",
    askNow: "اسألي الاستقبال", seePrices: "الأسعار", chip: "حُجز الساعة ١:٤٧ فجراً · لامينيشن الحواجب",
    deskName: "استقبال لون", deskSub: "موظف استقبال ذكي · يرد خلال ثوانٍ", demoTag: "تجريبي",
    msgLabel: "راسلي الاستقبال", placeholder: "اسألي عن الأسعار أو المواعيد أو الحجز…", send: "إرسال",
    credit: "الاستقبال من NOVARYX", ownerPhone: "هاتف صاحبة الصالون",
    ownerSub: "هاتف المالكة · تنبيهات من الاستقبال", ownerCap: "كل حجز وكل طلب للتحدث مع شخص يصل إلى هنا.",
    nightH: "ليلة في لون.", nightP: "يغلق الصالون الساعة العاشرة، لكن الأسئلة لا تتوقف. مرّري عبر ليلة واحدة مع استقبال لا ينام. (ليلة نموذجية.)", skyCap: "الدوحة، ليلة نموذجية",
    pricesH: "قائمة الأسعار.", pricesP: "اضغطي على خدمة لتري أقرب المواعيد المتاحة. الأسعار بالريال القطري، وهي أمثلة.",
    cardSub: "الخليج الغربي، الدوحة · ر.ق", reviewsH: "آراء العميلات.",
    reviewSlot: "تظهر هنا تقييمات Google الحقيقية عند إطلاق الصالون. لا نكتب تقييمات مزيفة أبداً.",
    faqH: "أسئلة وأجوبة.", visitH: "زورينا.", addrLab: "العنوان", hoursLab: "ساعات العمل",
    askWay: "اسألي عن الطريق في المحادثة", map: "هنا تظهر خريطة الصالون",
    footH: "تصبحين على خير من لون. الاستقبال", footUp: "مستيقظ.", askBar: "اسألي لون أي شيء…",
    visitLab: "الزيارة", deskLab: "الاستقبال", awake: "مستيقظ الآن ·", followLab: "تابعينا",
    ig: "إنستغرام (رابط تجريبي)", tt: "تيك توك (رابط تجريبي)", wa: "واتساب: اسألي الاستقبال",
    tonight: "القمر الليلة فوق الدوحة:", footDemo: "صالون تجريبي. الصور مولدة بالذكاء الاصطناعي. الأسعار والأسماء والليلة أعلاه أمثلة.",
    askLune: "اسألي لون",
    hello: "أهلاً، أنا استقبال لون. اسأليني عن الأسعار أو المواعيد المتاحة أو الحجز، بالعربية أو الإنجليزية.",
    sugg: ["ما المتاح الليلة؟", "كم سعر لامينيشن الحواجب؟", "أريد حجز مانيكير جل بكرة", "أريد التحدث مع شخص"],
    checking: "أبحث في التقويم", booking: "أحجز الموعد", thinking: "يكتب",
    bookedTitle: "تم الحجز", min: "د", from: "من",
    slipFor: "أقرب المواعيد المتاحة", slipNone: "لا مواعيد متاحة في هذا اليوم. جربي يوماً آخر.", slipAsk: "احجزي في المحادثة",
    slipMsg: (s, d, t) => `أريد حجز ${s} يوم ${d} الساعة ${t}.`,
    today: "اليوم", tomorrow: "غداً", closedDay: "مغلق",
    nNew: "حجز جديد", nHand: "يحتاج شخصاً", nSample: "مثال",
    handoffNote: "تم تنبيه الفريق. (تجريبي: لن يرد أحد فعلياً.)",
    errBusy: "الاستقبال مشغول لحظة. حاولي بعد ثوانٍ.",
    errLimit: "رسائل كثيرة لنسخة تجريبية. حاولي بعد دقائق.",
    errNet: "انقطع الاتصال. حاولي مرة أخرى.",
    offline: "الذكاء الاصطناعي غير مفعّل في هذه النسخة، لذا هذا رد مكتوب مسبقاً.",
    offlineDaily: "وصل الذكاء الاصطناعي في هذه النسخة التجريبية إلى حده اليومي، لذا هذه ردود مكتوبة مسبقاً. يعود غداً.",
    moons: ["محاق", "هلال متزايد", "تربيع أول", "أحدب متزايد", "بدر", "أحدب متناقص", "تربيع أخير", "هلال متناقص"],
    hoursText: (h) => `السبت–الخميس ${h.sat[0]}–${h.sat[1]} · الجمعة ${h.fri[0]}–${h.fri[1]}`,
  },
};

// Sample night (marked as sample on the page).
const NIGHT = [
  { t: "10:02 pm", ta: "١٠:٠٢ م", kind: "answer", tag: "Answered, slot offered", tagA: "تمت الإجابة وعرض موعد",
    q: "Are you still open? I need a blow-dry before a dinner tomorrow at 7.", a: "We've just closed for tonight, but Lina has a blow-dry free tomorrow at 5:30 pm, ready by 6:15. Shall I book it?",
    qa: "هل ما زلتم مفتوحين؟ أحتاج تصفيف شعر قبل عشاء بكرة الساعة ٧.", aa: "أغلقنا للتو الليلة، لكن لينا متاحة بكرة الساعة ٥:٣٠ مساءً، وتنتهين قبل ٦:١٥. أحجزه لكِ؟" },
  { t: "11:20 pm", ta: "١١:٢٠ م", ar: true, kind: "answer", tag: "Answered in Arabic", tagA: "تمت الإجابة بالعربية",
    q: "كم سعر رموش الكلاسيك؟ وكم تستغرق؟", a: "تركيب الرموش الكلاسيك بـ ٢٥٠ ريالاً ويستغرق ٩٠ دقيقة. أقرب موعد بكرة الساعة ١١ صباحاً مع مايا.",
    qa: "كم سعر رموش الكلاسيك؟ وكم تستغرق؟", aa: "تركيب الرموش الكلاسيك بـ ٢٥٠ ريالاً ويستغرق ٩٠ دقيقة. أقرب موعد بكرة الساعة ١١ صباحاً مع مايا." },
  { t: "12:40 am", ta: "١٢:٤٠ ص", kind: "hand", tag: "Passed to the team", tagA: "أُرسل للفريق",
    q: "Do you do keratin?", a: "Keratin isn't on our menu. I've passed your question to the team, and they'll reply here in the morning.",
    qa: "هل عندكم كيراتين؟", aa: "الكيراتين ليس ضمن خدماتنا. أرسلت سؤالك للفريق وسيردون هنا صباحاً." },
  { t: "1:47 am", ta: "١:٤٧ ص", kind: "booked", tag: "Booked · 200 QAR", tagA: "تم الحجز · ٢٠٠ ريال",
    q: "Brow lamination on Thursday after work?", a: "Booked: brow lamination, Thursday 6:15 pm with Sara, 200 QAR. You'll get a WhatsApp reminder the day before.",
    qa: "لامينيشن حواجب يوم الخميس بعد الدوام؟", aa: "تم الحجز: لامينيشن الحواجب، الخميس ٦:١٥ مساءً مع سارة، ٢٠٠ ريال. سيصلك تذكير على واتساب قبلها بيوم." },
  { t: "3:10 am", ta: "٣:١٠ ص", kind: "booked", tag: "Moved, no call needed", tagA: "تم تغيير الموعد بلا اتصال",
    q: "Can I move my 11 am facial tomorrow to the afternoon?", a: "Done: your hydrating facial is now tomorrow at 3 pm with Lina. Same price, 300 QAR.",
    qa: "ممكن أغيّر موعد تنظيف البشرة بكرة من ١١ الصبح للعصر؟", aa: "تم: موعد تنظيف البشرة المرطب أصبح بكرة الساعة ٣ عصراً مع لينا. بنفس السعر، ٣٠٠ ريال." },
];

let salon = null;
let lang = localStorage.getItem("lune-lang") || "en";
let mode = "auto";
let offline = false;
const history = []; // { role, content } sent to the server
let busy = false;

const t = (k) => T[lang][k] ?? T.en[k];

// ---------- time, theme, moon ----------
function dohaParts(d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", weekday: "short", hourCycle: "h23" }).formatToParts(d).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, h: +p.hour, m: +p.minute, wd: p.weekday.toLowerCase().slice(0, 3) };
}
function fmtTime(d = new Date()) {
  return new Intl.DateTimeFormat(lang === "ar" ? "ar-QA" : "en-GB", { timeZone: TZ, hour: "numeric", minute: "2-digit", hour12: lang !== "ar" ? true : true }).format(d);
}
function isOpen() {
  if (!salon) return false;
  const n = dohaParts();
  const h = salon.hours[n.wd];
  if (!h) return false;
  const mins = n.h * 60 + n.m;
  const [oh, om] = h[0].split(":").map(Number), [ch, cm] = h[1].split(":").map(Number);
  return mins >= oh * 60 + om && mins < ch * 60 + cm;
}
function applyTheme() {
  const n = dohaParts();
  const dark = mode === "night" || (mode === "auto" && (n.h >= 17 || n.h < 6));
  document.documentElement.dataset.theme = dark ? "night" : "day";
  $('meta[name="theme-color"]').content = dark ? "#15121A" : "#F5F1EC";
  $$(".seg button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === mode)));
}
function tick() {
  const s = fmtTime();
  $$(".clock").forEach((el) => (el.textContent = s));
  $$(".status").forEach((el) => (el.textContent = isOpen() ? t("openNow") : t("closedNow")));
  applyTheme();
}
function moon() {
  const SYN = 29.530588853;
  const ref = Date.UTC(2000, 0, 6, 18, 14);
  const p = ((((Date.now() - ref) / 86400000) % SYN) + SYN) % SYN / SYN;
  const k = (1 - Math.cos(2 * Math.PI * p)) / 2; // lit fraction
  const cx = p < 0.5 ? 12 - 21 * k : 12 + 21 * k;
  $$(".moon-shadow").forEach((c) => c.setAttribute("cx", cx.toFixed(2)));
  const idx = Math.round(p * 8) % 8;
  $$(".moon-name").forEach((el) => (el.textContent = `${t("moons")[idx]}, ${Math.round(k * 100)}%`));
}

// ---------- language ----------
function applyLang() {
  const html = document.documentElement;
  html.lang = lang;
  html.dir = lang === "ar" ? "rtl" : "ltr";
  $$("[data-i18n]").forEach((el) => { const v = t(el.dataset.i18n); if (typeof v === "string") el.textContent = v; });
  $$("[data-i18n-ph]").forEach((el) => (el.placeholder = t(el.dataset.i18nPh)));
  $$("[data-i18n-label]").forEach((el) => el.setAttribute("aria-label", t(el.dataset.i18nLabel)));
  $("#lang").textContent = lang === "ar" ? "English" : "عربي";
  $("#lang").lang = lang === "ar" ? "en" : "ar";
  localStorage.setItem("lune-lang", lang);
  if (salon) { renderMenu(); renderFaq(); renderInfo(); renderSuggest(); document.fonts.ready.then(renderRiver); }
  renderNight(); night.reset?.();
  tick(); moon();
}

// ---------- sections from salon.json ----------
const price = (s) => `${s.from ? t("from") + " " : ""}${s.price}`;
const sName = (s) => (lang === "ar" ? s.name_ar : s.name);
let picked = null;

function renderMenu() {
  const menu = $("#menu");
  menu.innerHTML = "";
  for (const c of salon.categories) {
    const box = document.createElement("div");
    box.className = "cat";
    box.innerHTML = `<div class="cat-name">${lang === "ar" ? c.name_ar : c.name}</div>`;
    for (const s of salon.services.filter((x) => x.category === c.id)) {
      const b = document.createElement("button");
      b.type = "button"; b.className = "svc"; b.dataset.id = s.id;
      b.setAttribute("aria-pressed", String(picked === s.id));
      b.innerHTML = `<span class="n"></span><span class="d"></span><span class="lead" aria-hidden="true"></span><span class="p"></span>`;
      b.querySelector(".n").textContent = sName(s);
      b.querySelector(".d").textContent = `${s.minutes} ${t("min")}`;
      b.querySelector(".p").textContent = price(s);
      b.addEventListener("click", () => pick(s.id));
      box.appendChild(b);
    }
    menu.appendChild(box);
  }
  if (picked) renderSlip();
}

function nextDays(n = 4) {
  const out = [];
  const base = new Date();
  for (let i = 0; out.length < n && i < 10; i++) {
    const d = new Date(base.getTime() + i * 86400000);
    const p = dohaParts(d);
    out.push({ date: p.date, label: i === 0 ? t("today") : i === 1 ? t("tomorrow") : new Intl.DateTimeFormat(lang === "ar" ? "ar-QA" : "en-GB", { timeZone: TZ, weekday: "long" }).format(d), open: !!salon.hours[p.wd] });
  }
  return out;
}
let slipDay = 0, slipTimes = [], slipTime = null;
function pick(id) {
  picked = id; slipDay = 0; slipTime = null;
  $$(".svc").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.id === id)));
  loadSlots();
}
async function loadSlots() {
  const day = nextDays()[slipDay];
  slipTimes = null; renderSlip();
  try {
    const r = await fetch(`/api/slots?service=${encodeURIComponent(picked)}&date=${day.date}`);
    const j = await r.json();
    slipTimes = (j.slots || []).slice(0, 6);
  } catch { slipTimes = []; }
  renderSlip();
}
function renderSlip() {
  const s = salon.services.find((x) => x.id === picked);
  const col = $("#slip-col");
  if (!s) { col.innerHTML = ""; return; }
  const days = nextDays();
  col.innerHTML = `<div class="slip"><small>${t("slipFor")}</small><strong></strong><span class="meta"></span>
    <div class="suggest days"></div><div class="suggest times"></div>
    <button type="button" class="btn btn-primary ask-slip" disabled></button></div>`;
  col.querySelector("strong").textContent = sName(s);
  col.querySelector(".meta").textContent = `${s.minutes} ${t("min")} · ${price(s)} QAR`;
  const dEl = col.querySelector(".days");
  days.forEach((d, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = d.open ? d.label : `${d.label} · ${t("closedDay")}`;
    b.setAttribute("aria-pressed", String(i === slipDay));
    if (i === slipDay) { b.style.background = "var(--accent)"; b.style.color = "var(--on-accent)"; }
    b.addEventListener("click", () => { slipDay = i; slipTime = null; loadSlots(); });
    dEl.appendChild(b);
  });
  const tEl = col.querySelector(".times");
  if (slipTimes === null) tEl.innerHTML = `<div class="typing"><i></i><i></i><i></i></div>`;
  else if (!slipTimes.length) tEl.textContent = t("slipNone");
  else slipTimes.forEach((x) => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = `${x.time} · ${x.staff_name}`;
    if (slipTime === x.time) { b.style.background = "var(--accent)"; b.style.color = "var(--on-accent)"; }
    b.addEventListener("click", () => { slipTime = x.time; renderSlip(); });
    tEl.appendChild(b);
  });
  const go = col.querySelector(".ask-slip");
  go.textContent = t("slipAsk");
  go.disabled = !slipTime;
  go.addEventListener("click", () => {
    const d = days[slipDay];
    send(t("slipMsg")(sName(s), `${d.label} (${d.date})`, slipTime));
    $("#chat").scrollIntoView({ behavior: "smooth", block: "center" });
  });
}

function renderFaq() {
  const box = $("#faq");
  box.innerHTML = "";
  salon.faq.forEach((f, i) => {
    const d = document.createElement("details");
    if (i === 0) d.open = true;
    d.className = "reveal in";
    d.innerHTML = "<summary></summary><p></p>";
    d.querySelector("summary").textContent = lang === "ar" ? f.q_ar : f.q;
    d.querySelector("p").textContent = lang === "ar" ? f.a_ar : f.a;
    box.appendChild(d);
  });
}
function renderInfo() {
  const addr = `${salon.address}, ${lang === "ar" ? salon.area_ar : salon.area}`;
  $("#addr").textContent = addr; $("#f-addr").textContent = addr;
  $("#hours-line").textContent = t("hoursText")(salon.hours);
  $("#f-hours").textContent = t("hoursText")(salon.hours);
}
// The moving bar: two lines of services flowing along a breathing wave.
const river = { raf: 0, a: null, b: null };
function wave(x0, x1, base, amp, half) {
  let d = `M${x0} ${base - amp}`, y = base - amp;
  for (let x = x0; x < x1; x += half) {
    const ny = y < base ? base + amp : base - amp;
    d += ` C${x + half / 2} ${y} ${x + half / 2} ${ny} ${x + half} ${ny}`;
    y = ny;
  }
  return d;
}
function renderRiver() {
  cancelAnimationFrame(river.raf);
  const other = lang === "ar" ? "en" : "ar";
  const nameIn = (s, l) => (l === "ar" ? s.name_ar : s.name);
  const esc = (x) => x.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
  const repA = salon.services.map((s) => `<tspan>${esc(nameIn(s, lang))}</tspan><tspan class="pr"> ${esc(price(s))}</tspan><tspan class="sep">  ●  </tspan>`).join("");
  const repB = salon.services.map((s) => `<tspan>${esc(nameIn(s, other))}</tspan><tspan class="sep">  ·  </tspan>`).join("");
  const ta = $("#ta"), tb = $("#tb");
  ta.parentNode.classList.toggle("ar", lang === "ar");
  tb.parentNode.classList.toggle("ar", other === "ar");
  // Measure one repetition on a straight line, then lay enough copies along the wave.
  const measure = (el, rep) => { $("#pa").setAttribute("d", "M0 0 H100000"); $("#pb").setAttribute("d", "M0 0 H100000"); el.innerHTML = rep; return el.getComputedTextLength(); };
  const LA = measure(ta, repA), LB = measure(tb, repB);
  const lines = [
    { el: ta, path: $("#pa"), guide: $("#ga"), L: LA, rep: repA, base: 120, amp: 30, half: 380, speed: 38, dir: -1 },
    { el: tb, path: $("#pb"), guide: $("#gb"), L: LB, rep: repB, base: 235, amp: 22, half: 460, speed: 26, dir: 1 },
  ];
  for (const ln of lines) {
    ln.x0 = -Math.ceil(ln.L + 200);
    const copies = Math.ceil((1740 - ln.x0) * 1.2 / ln.L) + 1;
    ln.el.innerHTML = ln.rep.repeat(copies);
  }
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const t0 = performance.now();
  const frame = (now) => {
    const t = (now - t0) / 1000;
    for (const [i, ln] of lines.entries()) {
      const amp = ln.amp * (0.7 + 0.3 * Math.sin(t * 0.5 + i * 2));
      const d = wave(ln.x0, 1740, ln.base, amp, ln.half);
      ln.path.setAttribute("d", d);
      ln.guide.setAttribute("d", wave(-200, 1740, ln.base + 18, amp, ln.half));
      const run = (t * ln.speed) % ln.L;
      ln.el.setAttribute("startOffset", ln.dir < 0 ? ln.L - run : run);
    }
    if (!still) river.raf = requestAnimationFrame(frame);
  };
  frame(t0);
}

function renderNight() {
  const box = $("#timeline");
  box.innerHTML = "";
  NIGHT.forEach((e, i) => {
    const el = document.createElement("article");
    el.className = "hour";
    el.style.setProperty("--lift", `${Math.round(-Math.sin((i / (NIGHT.length - 1)) * Math.PI) * 56)}px`);
    el.innerHTML = `<time></time><div class="q"></div><div class="a"></div><span class="tag"><span class="dot"></span><span></span></span>`;
    el.querySelector("time").textContent = lang === "ar" ? e.ta : e.t;
    el.querySelector(".q").textContent = lang === "ar" ? e.qa : e.q;
    el.querySelector(".a").textContent = lang === "ar" ? e.aa : e.a;
    el.querySelector(".tag span:last-child").textContent = lang === "ar" ? e.tagA : e.tag;
    if (e.kind === "booked") el.querySelector(".tag").classList.add("tag-booked");
    if (lang === "ar" || e.ar) el.querySelectorAll(".q,.a").forEach((x) => { x.classList.add("ar"); x.dir = "rtl"; });
    box.appendChild(el);
  });
  const sum = document.createElement("div");
  sum.className = "summary";
  sum.innerHTML = lang === "ar"
    ? `<strong class="big">بينما كنتِ نائمة</strong><div class="stats"><div><b>٤</b><span>أسئلة أُجيبت</span></div><div><b>٢</b><span>حجز أو تغيير</span></div><div><b>١</b><span>سؤال للفريق</span></div><div><b>٠</b><span>رسائل فائتة</span></div></div><span>ليلة نموذجية، ليست أرقاماً حقيقية.</span>`
    : `<strong class="big">While you slept</strong><div class="stats"><div><b>4</b><span>questions answered</span></div><div><b>2</b><span>bookings made or moved</span></div><div><b>1</b><span>passed to the team</span></div><div><b>0</b><span>messages missed</span></div></div><span>A sample night, not real figures.</span>`;
  box.appendChild(sum);
  night.layout?.();
}

// The night as a scroll story: vertical scroll moves the night sideways,
// the moon crosses the sky and the big clock follows the card in focus.
const night = {};
function setupNight() {
  const pin = $(".night-pin"), sticky = $(".night-sticky"), track = $("#timeline"), moonEl = $("#sky-moon"), sky = $(".sky");
  const flat = matchMedia("(max-width: 760px), (prefers-reduced-motion: reduce)");
  const stars = $("#stars");
  for (let i = 0; i < 46; i++) {
    const s = document.createElement("i");
    s.style.left = `${(i * 37.7) % 100}%`; s.style.top = `${(i * 23.3 + (i % 5) * 7) % 70}%`;
    s.style.animationDelay = `${(i % 9) * 0.45}s`;
    if (i % 4 === 0) s.style.width = s.style.height = "4px";
    stars.appendChild(s);
  }
  const extra = () => Math.max(0, track.scrollWidth - innerWidth);
  night.layout = () => { pin.style.height = flat.matches ? "" : `${sticky.offsetHeight + extra()}px`; update(); };
  function progress() {
    if (flat.matches) { const max = track.scrollWidth - track.clientWidth; return max > 0 ? Math.abs(track.scrollLeft) / max : 0; }
    const max = pin.offsetHeight - sticky.offsetHeight;
    return max > 0 ? Math.min(1, Math.max(0, -pin.getBoundingClientRect().top / max)) : 0;
  }
  let last = -1;
  function update() {
    const p = progress();
    const rtl = document.documentElement.dir === "rtl";
    if (!flat.matches) track.style.transform = `translate3d(${(rtl ? 1 : -1) * p * extra()}px,0,0)`;
    else track.style.transform = "";
    const w = sky.clientWidth, h = sky.clientHeight;
    const x = rtl ? 1 - p : p;
    moonEl.style.left = `${(0.04 + 0.92 * x) * w}px`;
    moonEl.style.top = `${(0.08 + 0.92 * (80 - 240 * x * (1 - x)) / 100) * h}px`;
    const cards = $$(".hour", track);
    const idx = Math.min(cards.length - 1, Math.round(p * cards.length - 0.35));
    if (idx !== last) {
      cards.forEach((c, i) => c.classList.toggle("on", i === Math.max(0, idx)));
      const e = NIGHT[Math.max(0, idx)];
      $("#sky-time").textContent = lang === "ar" ? e.ta : e.t;
      last = idx;
    }
  }
  night.reset = () => { last = -1; update(); };
  addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
  track.addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
  addEventListener("resize", night.layout);
  flat.addEventListener("change", night.layout);
  night.layout();
}

// ---------- owner's phone ----------
function note(title, body, isNew = true, tag) {
  const box = $("#notes");
  const el = document.createElement("div");
  el.className = "note" + (isNew ? " new" : "");
  el.innerHTML = `<div class="note-top"><span>Lune · ${tag || fmtTime()}</span><span></span></div><strong></strong><span class="body"></span>`;
  el.querySelector("strong").textContent = title;
  el.querySelector(".body").textContent = body;
  box.prepend(el);
  $$(".note", box).slice(1).forEach((n) => n.classList.remove("new"));
  $$(".note", box).slice(4).forEach((n) => n.remove());
}
function seedNotes() {
  $("#notes").innerHTML = "";
  note(`${t("nNew")} (${t("nSample")})`, lang === "ar" ? "سلمى · لامينيشن الحواجب · الخميس ٦:١٥ م" : "Salma · Brow lamination · Thu 6:15 pm", false, "1:47 am");
  note(`${t("nHand")} (${t("nSample")})`, lang === "ar" ? "سؤال عن الكيراتين" : "Asked about keratin, not on the menu", false, "12:40 am");
}

// ---------- chat ----------
const log = () => $("#log");
function bubble(cls, text) {
  const el = document.createElement("div");
  el.className = `msg ${cls}`;
  el.textContent = text || "";
  if (/[؀-ۿ]/.test(text || "")) { el.classList.add("ar-text"); el.dir = "rtl"; }
  log().appendChild(el);
  log().scrollTop = log().scrollHeight;
  return el;
}
function typing(label) {
  let el = $("#typing");
  if (!el) {
    el = document.createElement("div");
    el.id = "typing"; el.className = "typing";
    el.innerHTML = "<i></i><i></i><i></i><span></span>";
  }
  el.querySelector("span").textContent = label || "";
  log().appendChild(el);
  log().scrollTop = log().scrollHeight;
}
const stopTyping = () => $("#typing")?.remove();
function bookedCard(b, ar = lang === "ar") {
  const el = document.createElement("div");
  el.className = "booked";
  const svc = ar ? b.service_ar : b.service;
  el.innerHTML = `<small></small><strong></strong><span></span>`;
  el.querySelector("small").textContent = `${ar ? "تم الحجز" : "Booked"} · ${b.id} · DEMO`;
  el.querySelector("strong").textContent = svc;
  const loc = ar ? "ar-QA" : "en-GB";
  const [h, m] = b.time.split(":").map(Number);
  const day = new Intl.DateTimeFormat(loc, { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${b.date}T12:00:00Z`));
  const time = new Intl.DateTimeFormat(loc, { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "UTC" }).format(new Date(Date.UTC(2000, 0, 1, h, m)));
  const who = (ar && salon.staff.find((x) => x.id === b.staffId)?.name_ar) || b.staff;
  el.querySelector("span").textContent = `${day} · ${time} · ${who} · ${b.from ? (ar ? "من " : "from ") : ""}${b.price} QAR`;
  log().appendChild(el);
  log().scrollTop = log().scrollHeight;
  note(t("nNew"), `${b.name} · ${svc} · ${day} ${time}`);
}
function renderSuggest() {
  const box = $("#suggest");
  box.innerHTML = "";
  if (history.length > 2 || $(".book-card:not(.done)")) return;
  for (const s of t("sugg")) {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = s;
    b.addEventListener("click", () => send(s));
    box.appendChild(b);
  }
}
// A price card inside the chat. Each row books by sending a message.
function chatMenu(category, ar) {
  const el = document.createElement("div");
  el.className = "chat-menu";
  if (ar) el.dir = "rtl";
  const cats = salon.categories.filter((c) => !category || c.id === category);
  for (const c of cats) {
    const h = document.createElement("div");
    h.className = "cm-cat" + (ar ? " ar" : "");
    h.textContent = ar ? c.name_ar : c.name;
    el.appendChild(h);
    for (const sv of salon.services.filter((x) => x.category === c.id)) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "cm-row" + (ar ? " ar" : "");
      b.innerHTML = `<span class="n"></span><span class="lead" aria-hidden="true"></span><span class="p"></span>`;
      b.querySelector(".n").textContent = ar ? sv.name_ar : sv.name;
      b.querySelector(".p").textContent = `${sv.from ? (ar ? "من " : "from ") : ""}${sv.price}`;
      b.title = `${sv.minutes} min`;
      b.addEventListener("click", () => {
        if (busy) return;
        const msg = ar ? `أريد حجز ${sv.name_ar}` : `I'd like to book ${sv.name}`;
        bubble("me", msg);
        history.push({ role: "user", content: msg }, { role: "assistant", content: `[Booking card shown: ${sv.id}]` });
        bookingCard(sv.id, ar);
      });
      el.appendChild(b);
    }
  }
  const foot = document.createElement("small");
  foot.textContent = ar ? "الأسعار بالريال القطري · اضغطي على خدمة للحجز" : "Prices in QAR · tap a treatment to book";
  el.appendChild(foot);
  log().appendChild(el);
  log().scrollTop = log().scrollHeight;
}
// Booking card inside the chat: day -> free time -> first name -> confirm.
function bookingCard(serviceId, ar) {
  const sv = salon.services.find((x) => x.id === serviceId);
  if (!sv) return;
  $("#suggest").innerHTML = "";
  const L = ar
    ? { book: "احجزي", day: "اختاري اليوم", time: "اختاري الوقت", name: "اسمك الأول", go: "تأكيد الحجز", none: "لا مواعيد متاحة في هذا اليوم. جربي يوماً آخر.", closed: "مغلق", today: "اليوم", tomorrow: "غداً", gone: "حُجز هذا الوقت للتو. اختاري وقتاً آخر.", fail: "تعذر الحجز. حاولي مرة أخرى.", min: "دقيقة", from: "من " }
    : { book: "Book", day: "Pick a day", time: "Pick a time", name: "Your first name", go: "Confirm booking", none: "Nothing free that day. Try another.", closed: "closed", today: "Today", tomorrow: "Tomorrow", gone: "That time was just taken. Pick another.", fail: "Couldn't book that. Try again.", min: "min", from: "from " };
  const loc = ar ? "ar-QA" : "en-GB";
  const days = [];
  for (let i = 0; days.length < 6 && i < 8; i++) {
    const d = new Date(Date.now() + i * 86400000);
    const p = dohaParts(d);
    const wd = new Intl.DateTimeFormat(loc, { timeZone: TZ, weekday: "short" }).format(d);
    const dm = new Intl.DateTimeFormat(loc, { timeZone: TZ, day: "numeric", month: "short" }).format(d);
    days.push({ date: p.date, top: i === 0 ? L.today : i === 1 ? L.tomorrow : wd, sub: dm, open: !!salon.hours[p.wd] });
  }
  const staffName = (sl) => (ar && salon.staff.find((x) => x.id === sl.staff_id)?.name_ar) || sl.staff_name;
  const fmt = (hhmm) => {
    const [h, m] = hhmm.split(":").map(Number);
    return new Intl.DateTimeFormat(loc, { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "UTC" }).format(new Date(Date.UTC(2000, 0, 1, h, m)));
  };
  const state = { day: days.findIndex((d) => d.open), slot: null, slots: null, auto: true };

  const el = document.createElement("form");
  el.className = "book-card";
  if (ar) el.dir = "rtl";
  el.innerHTML = `<div class="bc-head"><small></small><strong></strong><span class="meta"></span></div>
    <div class="bc-lab bc-l1"></div><div class="bc-days"></div>
    <div class="bc-lab bc-l2"></div><div class="bc-times" aria-live="polite"></div>
    <label class="bc-lab bc-l3" for=""></label><div class="bc-name"><input maxlength="40" autocomplete="given-name" required><button type="submit" class="btn btn-primary"></button></div>
    <p class="bc-msg" aria-live="polite"></p>`;
  const id = "bc-" + Math.random().toString(36).slice(2, 7);
  el.querySelector("small").textContent = `${L.book} · DEMO`;
  el.querySelector("strong").textContent = ar ? sv.name_ar : sv.name;
  el.querySelector(".meta").textContent = `${sv.minutes} ${L.min} · ${sv.from ? L.from : ""}${sv.price} QAR`;
  el.querySelector(".bc-l1").textContent = L.day;
  el.querySelector(".bc-l2").textContent = L.time;
  el.querySelector(".bc-l3").textContent = L.name;
  el.querySelector(".bc-l3").htmlFor = id;
  const input = el.querySelector("input"); input.id = id;
  const go = el.querySelector("button[type=submit]"); go.textContent = L.go;
  const msg = el.querySelector(".bc-msg");
  const ready = () => { go.disabled = !(state.slot && input.value.trim()); };
  input.addEventListener("input", ready);

  function drawDays() {
    const box = el.querySelector(".bc-days");
    box.innerHTML = "";
    days.forEach((d, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "bc-chip bc-day";
      b.disabled = !d.open;
      b.setAttribute("aria-pressed", String(i === state.day));
      b.innerHTML = "<b></b><span></span>";
      b.querySelector("b").textContent = d.top;
      b.querySelector("span").textContent = d.open ? d.sub : L.closed;
      b.addEventListener("click", () => { state.auto = false; state.day = i; state.slot = null; drawDays(); loadTimes(); });
      box.appendChild(b);
    });
  }
  function drawTimes() {
    const box = el.querySelector(".bc-times");
    box.innerHTML = "";
    if (state.slots === null) { box.innerHTML = '<div class="typing"><i></i><i></i><i></i></div>'; ready(); return; }
    if (!state.slots.length) { box.textContent = L.none; ready(); return; }
    for (const sl of state.slots) {
      const b = document.createElement("button");
      b.type = "button"; b.className = "bc-chip";
      b.setAttribute("aria-pressed", String(state.slot?.time === sl.time));
      b.textContent = `${fmt(sl.time)} · ${staffName(sl)}`;
      b.addEventListener("click", () => { state.slot = sl; drawTimes(); input.focus(); });
      box.appendChild(b);
    }
    ready();
  }
  async function loadTimes() {
    state.slots = null; drawTimes();
    try {
      const j = await fetch(`/api/slots?service=${encodeURIComponent(sv.id)}&date=${days[state.day].date}`).then((r) => r.json());
      state.slots = (j.slots || []).slice(0, 8);
    } catch { state.slots = []; }
    // On first open, skip ahead to the first day that still has a free time.
    if (state.auto && !state.slots.length) {
      const next = days.findIndex((d, i) => i > state.day && d.open);
      if (next > 0) { state.day = next; drawDays(); return loadTimes(); }
    }
    state.auto = false;
    drawTimes();
  }
  el.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (go.disabled) return;
    go.disabled = true; msg.textContent = "";
    const name = input.value.trim();
    const d = days[state.day];
    let r;
    try {
      r = await fetch("/api/book", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ service: sv.id, date: d.date, time: state.slot.time, staff: state.slot.staff_id, name }) });
    } catch { msg.textContent = L.fail; ready(); return; }
    const j = await r.json().catch(() => ({}));
    if (!j.ok) { msg.textContent = r.status === 409 ? L.gone : L.fail; state.slot = null; loadTimes(); return; }
    el.classList.add("done");
    el.querySelectorAll("button, input").forEach((x) => (x.disabled = true));
    bookedCard(j.booking, ar);
    const when = `${d.top} ${d.sub}${ar ? "،" : ","} ${fmt(state.slot.time)}`;
    const text = ar
      ? `تم الحجز يا ${name}: ${sv.name_ar}، ${when} مع ${staffName(state.slot)}. سيصلك تذكير على واتساب قبل الموعد.`
      : `You're booked, ${name}: ${sv.name}, ${when} with ${state.slot.staff_name}. You'll get a WhatsApp reminder before your visit.`;
    bubble("ai", text);
    history.push({ role: "user", content: `[Booked with the booking card: ${sv.name}, ${d.date} ${state.slot.time}, ${state.slot.staff_name}, name ${name}]` }, { role: "assistant", content: text });
  });

  drawDays();
  log().appendChild(el);
  log().scrollTop = log().scrollHeight;
  if (state.day >= 0) loadTimes();
}
const beam = (on) => $("#beam").classList.toggle("live", on);

async function send(text) {
  text = (text || "").trim();
  if (!text || busy) return;
  busy = true;
  $("#composer button").disabled = true;
  bubble("me", text);
  history.push({ role: "user", content: text });
  $("#suggest").innerHTML = "";
  typing(t("thinking"));
  beam(true);
  try {
    if (offline) await scripted(text);
    else await live();
  } finally {
    stopTyping(); beam(false);
    busy = false;
    $("#composer button").disabled = false;
    renderSuggest();
  }
}

async function live() {
  let res;
  try {
    res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: history }) });
  } catch { stopTyping(); bubble("note", t("errNet")); history.pop(); return; }
  if (res.status === 429) { stopTyping(); bubble("note", t("errLimit")); history.pop(); return; }
  if (!res.ok || !res.body) { stopTyping(); bubble("note", t("errNet")); history.pop(); return; }

  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = "", cur = null, reply = "", failed = null;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let i;
    while ((i = buf.indexOf("\n\n")) >= 0) {
      const line = buf.slice(0, i); buf = buf.slice(i + 2);
      if (!line.startsWith("data: ")) continue;
      const ev = JSON.parse(line.slice(6));
      if (ev.type === "text") {
        if (!cur) { if (!ev.text.trim()) continue; stopTyping(); cur = bubble("ai", ""); }
        cur.textContent += ev.text;
        if (/[؀-ۿ]/.test(cur.textContent)) { cur.classList.add("ar-text"); cur.dir = "rtl"; }
        reply += ev.text;
        log().scrollTop = log().scrollHeight;
      } else if (ev.type === "break") {
        if (cur) cur.textContent = cur.textContent.trim();
        cur = null; reply += "\n";
      } else if (ev.type === "status") {
        if (ev.key === "refusal") { stopTyping(); bubble("note", t("errBusy")); }
        else { cur = null; typing(t(ev.key)); }
      } else if (ev.type === "booking") {
        stopTyping(); bookedCard(ev.booking); cur = null;
      } else if (ev.type === "prices") {
        stopTyping(); if (cur) cur.textContent = cur.textContent.trim(); cur = null;
        chatMenu(ev.category, /[\u0600-\u06FF]/.test(history[history.length - 1].content));
        reply += `[Price card shown: ${ev.category || "all services"}]\n`;
      } else if (ev.type === "bookcard") {
        stopTyping(); if (cur) cur.textContent = cur.textContent.trim(); cur = null;
        bookingCard(ev.service, /[\u0600-\u06FF]/.test(history[history.length - 1].content));
        reply += `[Booking card shown: ${ev.service}]\n`;
      } else if (ev.type === "handoff") {
        bubble("note", t("handoffNote"));
        note(t("nHand"), ev.reason);
      } else if (ev.type === "error") {
        failed = ev.code;
      }
    }
  }
  stopTyping();
  if ((failed === "auth" || failed === "daily") && !reply) {
    offline = true;
    await scripted(history[history.length - 1].content, failed);
    return;
  }
  if (failed && !reply) { bubble("note", t("errBusy")); history.pop(); return; }
  history.push({ role: "assistant", content: reply.trim() || "…" });
}

// Scripted answers from salon.json, used only when the server has no Claude credentials.
async function scripted(text, first) {
  await new Promise((r) => setTimeout(r, 700));
  stopTyping();
  if (first) bubble("note", first === "daily" ? t("offlineDaily") : t("offline"));
  const ar = /[؀-ۿ]/.test(text);
  const low = text.toLowerCase();
  const svc = salon.services.find((s) => low.includes(s.name.toLowerCase().split(",")[0]) || text.includes(s.name_ar) || low.includes(s.id.replace("-", " ")));
  let out;
  if (/person|human|staff|شخص|موظف/.test(low)) {
    out = ar ? "أكيد. نبهت الفريق وسيرد عليكِ هنا." : "Of course. I've alerted the team and they'll reply here.";
    note(t("nHand"), text.slice(0, 80));
  } else if (svc) {
    out = ar ? `${svc.name_ar}: ${svc.from ? "من " : ""}${svc.price} ريال، ${svc.minutes} دقيقة. اختاري موعداً من قائمة الأسعار وسأحجزه.` : `${svc.name} is ${price(svc)} QAR and takes ${svc.minutes} minutes. Pick a time on the price card and I'll book it.`;
  } else if (/open|hour|close|time|tonight|free|متى|ساع|مفتوح|الليلة|متاح/.test(low)) {
    out = ar ? `ساعات العمل: ${T.ar.hoursText(salon.hours)}. اختاري خدمة من قائمة الأسعار لأريكِ المواعيد المتاحة.` : `We're open ${T.en.hoursText(salon.hours)}. Pick a treatment on the price card to see free times.`;
  } else {
    out = ar ? "أستطيع مساعدتك في أسعار لون ومواعيدها والحجز. ماذا تحبين أن تعرفي؟" : "I can help with Lune's prices, free times and bookings. What would you like to know?";
  }
  bubble("ai", out);
  history.push({ role: "assistant", content: out });
}

// ---------- motion helpers ----------
let io;
function observe() {
  if (CSS.supports("animation-timeline: view()")) return;
  io ||= new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.15 });
  $$(".reveal:not(.in), .ph:not(.in)").forEach((el) => io.observe(el));
}

// ---------- start ----------
async function start() {
  $$(".seg button").forEach((b) => b.addEventListener("click", () => { mode = b.dataset.mode; applyTheme(); }));
  $("#lang").addEventListener("click", () => { lang = lang === "ar" ? "en" : "ar"; applyLang(); seedNotes(); });
  $$("[data-ask]").forEach((a) => a.addEventListener("click", (e) => {
    e.preventDefault();
    $("#chat").scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => $("#msg").focus({ preventScroll: true }), 500);
  }));
  $("#composer").addEventListener("submit", (e) => { e.preventDefault(); const v = $("#msg").value; $("#msg").value = ""; send(v); });

  const float = $("#ask-float");
  new IntersectionObserver(([e]) => float.classList.toggle("hide", e.isIntersecting), { threshold: 0.3 }).observe($("#chat"));

  salon = await fetch("/salon.json").then((r) => r.json());
  setupNight();
  applyLang();
  seedNotes();
  typing();
  setTimeout(() => { stopTyping(); bubble("ai", t("hello")); renderSuggest(); }, 900);
  setInterval(tick, 30000);
  observe();
}
start();
