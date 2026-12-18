// Private per-business demo (/d/<slug>): the business's public menu on the left,
// the live AI front desk on the right. Chat code adapted from app.js.

const $ = (s, el = document) => el.querySelector(s);
let TZ = "Asia/Qatar";
const SLUG = location.pathname.split("/")[2];
const api = (p) => `${p}${p.includes("?") ? "&" : "?"}b=${encodeURIComponent(SLUG)}`;
const AR_RE = /[؀-ۿ]/;

const T = {
  en: {
    band: (s) => `PRIVATE DEMO · Made by NOVARYX to show ${s.name} what an AI front desk could look like. Not run by or affiliated with ${s.name}. Prices are from public listings and may be out of date; bookings go to a demo calendar.`,
    kicker: "Private demo · AI front desk",
    introH: "Your front desk, <em>awake</em> at 1 am.",
    intro: (s) => `This assistant knows only ${s.name}'s public prices and hours. It answers ${s.lang === "en" ? "questions" : "in English or Arabic"}, shows the price list, books a time and hands over to your team when a customer wants a person.`,
    tries: ["How much is a Moroccan bath?", "Are you open tonight?", "بكم المساج؟", "Can I talk to someone?"],
    menuH: "Prices used by the assistant", hoursH: "Hours",
    src: (s) => `Source: ${(s.prices_source || "public listings").replace(/\.+$/, "")}. Prices in ${s.currency || "QAR"}. If anything is wrong, it is fixed in minutes.`,
    desk: (s) => `${s.name} front desk`, deskSub: "AI receptionist · demo", credit: "Receptionist by NOVARYX",
    placeholder: "Ask about prices, times or bookings…",
    hello: (s) => `Hi, welcome to ${s.name}. Ask me about prices, opening hours or a booking${s.lang === "en" ? "" : ", in English or Arabic"}.`,
    sugg: (s) => s.lang === "en" ? ["See the prices", s.copy?.book || "Book an appointment", "Can I talk to someone?"] : ["See the prices", "Book a treatment", "مرحبا، ما هي الأسعار؟"],
    checking: "Checking the calendar", booking: "Booking it", thinking: "Typing",
    handoffNote: "The team would be alerted here. (Demo: no one will actually reply.)",
    errBusy: "The desk is busy for a moment. Try again in a few seconds.",
    errLimit: "That's a lot of messages for a demo. Try again in a few minutes.",
    errNet: "The connection dropped. Try again.",
    offline: "The live AI is resting right now, so this is a scripted answer.",
    foot: "Built by Rehan at NOVARYX, Doha · novaryxstudio.com · This page is private and not indexed.",
  },
  ar: {
    band: (s) => `نسخة تجريبية خاصة · صممتها NOVARYX لتُري ${s.name_ar || s.name} كيف يمكن أن يعمل موظف استقبال بالذكاء الاصطناعي. لا تديرها ${s.name_ar || s.name} ولا ترتبط بها. الأسعار من مصادر عامة وقد لا تكون محدثة، والحجوزات تذهب إلى تقويم تجريبي.`,
    kicker: "نسخة تجريبية خاصة · استقبال ذكي",
    introH: "استقبالك <em>مستيقظ</em> في الواحدة صباحاً.",
    intro: (s) => `يعرف هذا المساعد أسعار ${s.name_ar || s.name} وساعات العمل المعلنة فقط. يرد بالعربية أو الإنجليزية، ويعرض الأسعار، ويحجز الموعد، ويحوّل المحادثة لفريقك عند الطلب.`,
    tries: ["بكم الحمام المغربي؟", "هل أنتم مفتوحون الليلة؟", "How much is a massage?", "أريد التحدث مع شخص"],
    menuH: "الأسعار التي يستخدمها المساعد", hoursH: "ساعات العمل",
    src: (s) => `المصدر: ${s.prices_source || "مصادر عامة"}. الأسعار بالريال القطري.`,
    desk: (s) => `استقبال ${s.name_ar || s.name}`, deskSub: "موظف استقبال ذكي · تجريبي", credit: "الاستقبال من NOVARYX",
    placeholder: "اسألي عن الأسعار أو المواعيد أو الحجز…",
    hello: (s) => `أهلاً بكِ في ${s.name_ar || s.name}. اسأليني عن الأسعار أو ساعات العمل أو الحجز.`,
    sugg: ["عرض الأسعار", "أريد حجز موعد", "What are your prices?"],
    checking: "أبحث في التقويم", booking: "أحجز الموعد", thinking: "يكتب",
    handoffNote: "هنا يتم تنبيه الفريق. (تجريبي: لن يرد أحد فعلياً.)",
    errBusy: "الاستقبال مشغول لحظة. حاولي بعد ثوانٍ.",
    errLimit: "رسائل كثيرة لنسخة تجريبية. حاولي بعد دقائق.",
    errNet: "انقطع الاتصال. حاولي مرة أخرى.",
    offline: "الذكاء الاصطناعي في استراحة الآن، لذا هذا رد مكتوب مسبقاً.",
    foot: "من إعداد ريحان في NOVARYX، الدوحة · novaryxstudio.com · هذه الصفحة خاصة.",
  },
};

let salon, lang = "en", busy = false, offline = false;
const history = [];
const t = (k) => T[lang][k] ?? T.en[k];
const tf = (k) => { const v = t(k); return typeof v === "function" ? v(salon) : v; };
const log = () => $("#log");
const priceText = (sv, ar) => `${sv.from ? (ar ? "من " : "from ") : ""}${sv.price}`;
const CUR_LOCALE = { GBP: "en-GB", USD: "en-US", CAD: "en-CA", AUD: "en-AU" };
// Price with its currency: "95 QAR" for Doha demos, "£95" / "from $120" elsewhere, or the price note when unpublished.
function money(sv, ar) {
  if (sv.price == null) return sv.price_note || (ar ? "حسب التقييم" : "Quote");
  const cur = salon.currency || "QAR";
  if (cur === "QAR") return `${priceText(sv, ar)} QAR`;
  const n = new Intl.NumberFormat(CUR_LOCALE[cur] || "en-GB", { style: "currency", currency: cur, maximumFractionDigits: sv.price % 1 ? 2 : 0 }).format(sv.price);
  return `${sv.from ? "from " : ""}${n}`;
}
const noun = () => salon.copy?.noun || "treatment";

function dohaParts(d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", weekday: "short", hourCycle: "h23", hour: "2-digit" }).formatToParts(d).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, wd: p.weekday.toLowerCase().slice(0, 3) };
}

// ---------- page ----------
function renderPage() {
  const ar = lang === "ar";
  document.documentElement.lang = lang;
  document.documentElement.dir = ar ? "rtl" : "ltr";
  $("#band").textContent = tf("band");
  $("#kicker").textContent = tf("kicker");
  $("#name").textContent = salon.name;
  $("#name-ar").textContent = salon.name_ar && salon.name_ar !== salon.name ? salon.name_ar : "";
  $("#area").textContent = ar ? salon.area_ar || salon.area : salon.area;
  $("#intro-h").innerHTML = t("introH");
  $("#intro").textContent = tf("intro");
  $("#menu-h").textContent = tf("menuH");
  $("#hours-h").textContent = tf("hoursH");
  $("#hours").textContent = (ar ? salon.hours_text_ar : salon.hours_text) || salon.hours_text || "";
  $("#src").textContent = tf("src");
  $("#desk").textContent = tf("desk");
  $("#desk-sub").textContent = tf("deskSub");
  $("#credit").textContent = tf("credit");
  $("#initial").textContent = salon.name.trim()[0];
  $("#msg").placeholder = tf("placeholder");
  $("#foot").textContent = tf("foot");
  $("#lang").hidden = salon.lang === "en";
  $("#lang").textContent = ar ? "English" : "عربي";
  $("#lang").lang = ar ? "en" : "ar";
  document.title = `${salon.name} · private demo by NOVARYX`;

  const tries = $("#try");
  tries.innerHTML = "";
  for (const q of salon.try?.[lang] || t("tries")) {
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.type = "button"; b.textContent = q;
    b.addEventListener("click", () => send(q));
    li.appendChild(b); tries.appendChild(li);
  }

  const menu = $("#menu");
  menu.innerHTML = "";
  for (const c of salon.categories) {
    const items = salon.services.filter((x) => x.category === c.id);
    if (!items.length) continue;
    const h = document.createElement("div");
    h.className = "d-cat"; h.textContent = ar ? c.name_ar || c.name : c.name;
    menu.appendChild(h);
    for (const sv of items) {
      const r = document.createElement("div");
      r.className = "d-row";
      r.innerHTML = `<span class="n"></span><span class="lead" aria-hidden="true"></span><span class="p"></span>`;
      r.querySelector(".n").textContent = ar ? sv.name_ar || sv.name : sv.name;
      r.querySelector(".p").textContent = money(sv, ar);
      menu.appendChild(r);
    }
  }
  renderSuggest();
}

// ---------- chat ----------
function bubble(cls, text) {
  const el = document.createElement("div");
  el.className = `msg ${cls}`;
  el.textContent = text || "";
  if (AR_RE.test(text || "")) { el.classList.add("ar-text"); el.dir = "rtl"; }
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

function fmt(hhmm, ar) {
  const [h, m] = hhmm.split(":").map(Number);
  return new Intl.DateTimeFormat(ar ? "ar-QA" : "en-GB", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "UTC" }).format(new Date(Date.UTC(2000, 0, 1, h, m)));
}
function bookedCard(b, ar) {
  const el = document.createElement("div");
  el.className = "booked";
  el.innerHTML = `<small></small><strong></strong><span></span>`;
  el.querySelector("small").textContent = `${ar ? "تم الحجز" : "Booked"} · ${b.id} · DEMO`;
  el.querySelector("strong").textContent = ar ? b.service_ar || b.service : b.service;
  const day = new Intl.DateTimeFormat(ar ? "ar-QA" : "en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${b.date}T12:00:00Z`));
  el.querySelector("span").textContent = `${day} · ${fmt(b.time, ar)} · ${b.staff} · ${money({ price: b.price, from: b.from, price_note: salon.services.find((x) => x.id === b.serviceId)?.price_note }, ar)}`;
  log().appendChild(el);
  log().scrollTop = log().scrollHeight;
}
function renderSuggest() {
  const box = $("#suggest");
  box.innerHTML = "";
  if (history.length > 2 || $(".book-card:not(.done)")) return;
  for (const s of tf("sugg")) {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = s;
    b.addEventListener("click", () => send(s));
    box.appendChild(b);
  }
}
function chatMenu(category, ar) {
  const el = document.createElement("div");
  el.className = "chat-menu";
  if (ar) el.dir = "rtl";
  for (const c of salon.categories.filter((c) => !category || c.id === category)) {
    const items = salon.services.filter((x) => x.category === c.id);
    if (!items.length) continue;
    const h = document.createElement("div");
    h.className = "cm-cat" + (ar ? " ar" : "");
    h.textContent = ar ? c.name_ar || c.name : c.name;
    el.appendChild(h);
    for (const sv of items) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "cm-row" + (ar ? " ar" : "");
      b.innerHTML = `<span class="n"></span><span class="lead" aria-hidden="true"></span><span class="p"></span>`;
      b.querySelector(".n").textContent = ar ? sv.name_ar || sv.name : sv.name;
      b.querySelector(".p").textContent = salon.currency && salon.currency !== "QAR" ? money(sv, ar) : priceText(sv, ar);
      b.addEventListener("click", () => {
        if (busy) return;
        const msg = ar ? `أريد حجز ${sv.name_ar || sv.name}` : `I'd like to book ${sv.name}`;
        bubble("me", msg);
        history.push({ role: "user", content: msg }, { role: "assistant", content: `[Booking card shown: ${sv.id}]` });
        bookingCard(sv.id, ar);
      });
      el.appendChild(b);
    }
  }
  const foot = document.createElement("small");
  foot.textContent = ar ? "الأسعار بالريال القطري · اضغطي على خدمة للحجز" : `Prices in ${salon.currency || "QAR"} · tap a ${noun()} to book`;
  el.appendChild(foot);
  log().appendChild(el);
  log().scrollTop = log().scrollHeight;
}
function bookingCard(serviceId, ar) {
  const sv = salon.services.find((x) => x.id === serviceId);
  if (!sv) return;
  $("#suggest").innerHTML = "";
  const L = ar
    ? { book: "احجزي", day: "اختاري اليوم", time: "اختاري الوقت", name: "اسمك الأول", go: "تأكيد الحجز", none: "لا مواعيد متاحة في هذا اليوم. جربي يوماً آخر.", closed: "مغلق", today: "اليوم", tomorrow: "غداً", gone: "حُجز هذا الوقت للتو. اختاري وقتاً آخر.", fail: "تعذر الحجز. حاولي مرة أخرى.", min: "دقيقة" }
    : { book: "Book", day: "Pick a day", time: "Pick a time", name: "Your first name", go: "Confirm booking", none: "Nothing free that day. Try another.", closed: "closed", today: "Today", tomorrow: "Tomorrow", gone: "That time was just taken. Pick another.", fail: "Couldn't book that. Try again.", min: "min" };
  const loc = ar ? "ar-QA" : "en-GB";
  const days = [];
  for (let i = 0; days.length < 6 && i < 8; i++) {
    const d = new Date(Date.now() + i * 86400000);
    const p = dohaParts(d);
    days.push({
      date: p.date,
      top: i === 0 ? L.today : i === 1 ? L.tomorrow : new Intl.DateTimeFormat(loc, { timeZone: TZ, weekday: "short" }).format(d),
      sub: new Intl.DateTimeFormat(loc, { timeZone: TZ, day: "numeric", month: "short" }).format(d),
      open: !!salon.hours[p.wd],
    });
  }
  const state = { day: days.findIndex((d) => d.open), slot: null, slots: null, auto: true };
  const el = document.createElement("form");
  el.className = "book-card";
  if (ar) el.dir = "rtl";
  el.innerHTML = `<div class="bc-head"><small></small><strong></strong><span class="meta"></span></div>
    <div class="bc-lab bc-l1"></div><div class="bc-days"></div>
    <div class="bc-lab bc-l2"></div><div class="bc-times" aria-live="polite"></div>
    <label class="bc-lab bc-l3"></label><div class="bc-name"><input maxlength="40" autocomplete="given-name" required><button type="submit" class="btn btn-primary"></button></div>
    <p class="bc-msg" aria-live="polite"></p>`;
  const id = "bc-" + Math.random().toString(36).slice(2, 7);
  el.querySelector("small").textContent = `${L.book} · DEMO`;
  el.querySelector("strong").textContent = ar ? sv.name_ar || sv.name : sv.name;
  el.querySelector(".meta").textContent = `${sv.est ? "" : `${sv.minutes} ${L.min} · `}${money(sv, ar)}`;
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
      b.type = "button"; b.className = "bc-chip bc-day"; b.disabled = !d.open;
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
      b.textContent = `${fmt(sl.time, ar)} · ${sl.staff_name}`;
      b.addEventListener("click", () => { state.slot = sl; drawTimes(); input.focus(); });
      box.appendChild(b);
    }
    ready();
  }
  async function loadTimes() {
    state.slots = null; drawTimes();
    try {
      const j = await fetch(api(`/api/slots?service=${encodeURIComponent(sv.id)}&date=${days[state.day].date}`)).then((r) => r.json());
      state.slots = (j.slots || []).slice(0, 8);
    } catch { state.slots = []; }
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
      r = await fetch(api("/api/book"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ service: sv.id, date: d.date, time: state.slot.time, staff: state.slot.staff_id, name }) });
    } catch { msg.textContent = L.fail; ready(); return; }
    const j = await r.json().catch(() => ({}));
    if (!j.ok) { msg.textContent = r.status === 409 ? L.gone : L.fail; state.slot = null; loadTimes(); return; }
    el.classList.add("done");
    el.querySelectorAll("button, input").forEach((x) => (x.disabled = true));
    bookedCard(j.booking, ar);
    const when = `${d.top} ${d.sub}${ar ? "،" : ","} ${fmt(state.slot.time, ar)}`;
    const text = ar
      ? `تم الحجز يا ${name}: ${sv.name_ar || sv.name}، ${when}. هذا حجز تجريبي فقط.`
      : `You're booked, ${name}: ${sv.name}, ${when}. (Demo booking: nothing is sent to the real business.)`;
    bubble("ai", text);
    history.push({ role: "user", content: `[Booked with the booking card: ${sv.name}, ${d.date} ${state.slot.time}, name ${name}]` }, { role: "assistant", content: text });
  });
  drawDays();
  log().appendChild(el);
  log().scrollTop = log().scrollHeight;
  if (state.day >= 0) loadTimes();
}

async function send(text) {
  text = (text || "").trim();
  if (!text || busy) return;
  busy = true;
  $("#composer button").disabled = true;
  bubble("me", text);
  history.push({ role: "user", content: text });
  $("#suggest").innerHTML = "";
  typing(t("thinking"));
  try {
    if (offline) await scripted(text);
    else await live();
  } finally {
    stopTyping();
    busy = false;
    $("#composer button").disabled = false;
    renderSuggest();
  }
}

async function live() {
  let res;
  try {
    res = await fetch(api("/api/chat"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: history }) });
  } catch { stopTyping(); bubble("note", t("errNet")); history.pop(); return; }
  if (res.status === 429) { stopTyping(); bubble("note", t("errLimit")); history.pop(); return; }
  if (!res.ok || !res.body) { stopTyping(); bubble("note", t("errNet")); history.pop(); return; }
  const lastAr = () => AR_RE.test(history[history.length - 1].content);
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
        if (AR_RE.test(cur.textContent)) { cur.classList.add("ar-text"); cur.dir = "rtl"; }
        reply += ev.text;
        log().scrollTop = log().scrollHeight;
      } else if (ev.type === "break") {
        if (cur) cur.textContent = cur.textContent.trim();
        cur = null; reply += "\n";
      } else if (ev.type === "status") {
        if (ev.key === "refusal") { stopTyping(); bubble("note", t("errBusy")); }
        else { cur = null; typing(t(ev.key)); }
      } else if (ev.type === "booking") {
        stopTyping(); bookedCard(ev.booking, lastAr()); cur = null;
      } else if (ev.type === "prices") {
        stopTyping(); if (cur) cur.textContent = cur.textContent.trim(); cur = null;
        chatMenu(ev.category, lastAr());
        reply += `[Price card shown: ${ev.category || "all services"}]\n`;
      } else if (ev.type === "bookcard") {
        stopTyping(); if (cur) cur.textContent = cur.textContent.trim(); cur = null;
        bookingCard(ev.service, lastAr());
        reply += `[Booking card shown: ${ev.service}]\n`;
      } else if (ev.type === "handoff") {
        bubble("note", t("handoffNote"));
      } else if (ev.type === "error") {
        failed = ev.code;
      }
    }
  }
  stopTyping();
  if ((failed === "auth" || failed === "daily") && !reply) {
    offline = true;
    await scripted(history[history.length - 1].content, true);
    return;
  }
  if (failed && !reply) { bubble("note", t("errBusy")); history.pop(); return; }
  history.push({ role: "assistant", content: reply.trim() || "…" });
}

// Scripted answers from the menu, only when the live AI is unavailable.
async function scripted(text, first) {
  await new Promise((r) => setTimeout(r, 600));
  stopTyping();
  if (first) bubble("note", t("offline"));
  const ar = AR_RE.test(text);
  const low = text.toLowerCase();
  const svc = salon.services.find((s) => low.includes(s.name.toLowerCase().split(/[,(]/)[0].trim()) || (s.name_ar && text.includes(s.name_ar)));
  let out;
  if (svc) out = ar ? `${svc.name_ar || svc.name}: ${priceText(svc, true)} ريال.` : `${svc.name}: ${money(svc, false)}.`;
  else { chatMenu(null, ar); out = ar ? "هذه قائمة الأسعار. اضغطي على خدمة للحجز." : `Here's the price list. Tap a ${noun()} to book.`; }
  bubble("ai", out);
  history.push({ role: "assistant", content: out });
}

async function start() {
  const res = await fetch(`/d/${encodeURIComponent(SLUG)}/salon.json`);
  if (!res.ok) { document.body.textContent = "Demo not found."; return; }
  salon = await res.json();
  if (salon.timezone) TZ = salon.timezone;
  $("#lang").addEventListener("click", () => { lang = lang === "ar" ? "en" : "ar"; renderPage(); });
  $("#composer").addEventListener("submit", (e) => { e.preventDefault(); const v = $("#msg").value; $("#msg").value = ""; send(v); });
  renderPage();
  typing();
  setTimeout(() => { stopTyping(); bubble("ai", tf("hello")); renderSuggest(); }, 700);
}
start();
