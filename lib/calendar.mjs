// Demo calendar: made-up busy times per staff member and day, plus bookings
// made in this server's lifetime. In a real client build this file is
// replaced by the salon's booking tool (for example Fresha).

const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const STEP = 15; // minutes per calendar cell

export function createCalendar(salon) {
  const bookings = []; // { id, serviceId, date, time, staffId, name, createdAt }

  const toMin = (hhmm) => {
    const [h, m] = hhmm.split(":").map(Number);
    return h * 60 + m;
  };
  const toHHMM = (min) =>
    `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;

  function nowInSalon() {
    const parts = Object.fromEntries(
      new Intl.DateTimeFormat("en-CA", {
        timeZone: salon.timezone,
        year: "numeric", month: "2-digit", day: "2-digit",
        hour: "2-digit", minute: "2-digit", hourCycle: "h23",
      }).formatToParts(new Date()).map((p) => [p.type, p.value]),
    );
    return { date: `${parts.year}-${parts.month}-${parts.day}`, minutes: Number(parts.hour) * 60 + Number(parts.minute) };
  }

  function dayKey(date) {
    return DAY_KEYS[new Date(`${date}T12:00:00Z`).getUTCDay()];
  }

  // Small deterministic hash so the same day always shows the same busy times.
  function seeded(str) {
    let h = 2166136261;
    for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return () => {
      h = Math.imul(h ^ (h >>> 15), 2246822507);
      h = Math.imul(h ^ (h >>> 13), 3266489909);
      return ((h ^= h >>> 16) >>> 0) / 4294967296;
    };
  }

  function busyCells(staffId, date) {
    const hours = salon.hours[dayKey(date)];
    if (!hours) return new Set();
    const open = toMin(hours[0]);
    const close = toMin(hours[1]);
    const rand = seeded(`${staffId}:${date}`);
    const busy = new Set();
    for (let t = open; t < close; ) {
      if (rand() < 0.3) {
        const len = (2 + Math.floor(rand() * 5)) * STEP;
        for (let x = t; x < t + len; x += STEP) busy.add(x);
        t += len;
      } else {
        t += STEP * (1 + Math.floor(rand() * 3));
      }
    }
    for (const b of bookings) {
      if (b.staffId !== staffId || b.date !== date) continue;
      const svc = salon.services.find((s) => s.id === b.serviceId);
      const start = toMin(b.time);
      for (let x = start; x < start + svc.minutes; x += STEP) busy.add(x);
    }
    return busy;
  }

  function isFree(staffId, date, startMin, minutes) {
    const hours = salon.hours[dayKey(date)];
    if (!hours) return false;
    if (startMin < toMin(hours[0]) || startMin + minutes > toMin(hours[1])) return false;
    const now = nowInSalon();
    if (date < now.date || (date === now.date && startMin < now.minutes + 30)) return false;
    const busy = busyCells(staffId, date);
    for (let x = startMin; x < startMin + minutes; x += STEP) if (busy.has(x)) return false;
    return true;
  }

  function staffFor(service) {
    return salon.staff.filter((p) => p.skills.includes(service.skill));
  }

  function availability(serviceId, date, afterTime) {
    const service = salon.services.find((s) => s.id === serviceId);
    if (!service) return { error: "Unknown service id." };
    const hours = salon.hours[dayKey(date)];
    if (!hours) return { date, open: false, slots: [] };
    const from = Math.max(toMin(hours[0]), afterTime ? toMin(afterTime) : 0);
    const slots = [];
    for (let t = from; t + service.minutes <= toMin(hours[1]) && slots.length < 8; t += STEP) {
      if (t % 15 !== 0) continue;
      const person = staffFor(service).find((p) => isFree(p.id, date, t, service.minutes));
      if (person) {
        slots.push({ time: toHHMM(t), staff_id: person.id, staff_name: person.name });
        t += 30; // spread suggestions out a little
      }
    }
    return { date, weekday: dayKey(date), open: true, opening_hours: hours, service: service.name, minutes: service.minutes, slots };
  }

  function book({ serviceId, date, time, staffId, name }) {
    const service = salon.services.find((s) => s.id === serviceId);
    const person = salon.staff.find((p) => p.id === staffId);
    if (!service || !person) return { ok: false, error: "Unknown service or staff member." };
    if (!person.skills.includes(service.skill)) return { ok: false, error: `${person.name} does not do this service.` };
    if (!isFree(staffId, date, toMin(time), service.minutes)) {
      return { ok: false, error: "That time is no longer free. Check availability again." };
    }
    const booking = {
      id: `LN-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
      serviceId, service: service.name, service_ar: service.name_ar,
      date, time, staffId, staff: person.name, name,
      price: service.price, from: !!service.from, minutes: service.minutes,
      createdAt: new Date().toISOString(),
    };
    bookings.push(booking);
    if (bookings.length > 500) bookings.shift();
    return { ok: true, booking, note: "Demo booking: saved in the demo calendar only." };
  }

  return { availability, book, nowInSalon, dayKey };
}
