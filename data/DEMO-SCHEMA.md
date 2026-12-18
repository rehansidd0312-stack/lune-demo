# Demo file format (data/demos/<slug>.json)

One file per business. It is the ONLY source of facts the AI front desk may use. Everything must come from the business's own public pages (website, Google listing, Fresha/Treatwell/Booksy/Vagaro page, Yelp, Instagram bio). **Never invent a price, service, hour, staff name or policy.** If a price isn't published, set `"price": null` and a `price_note`.

```json
{
  "real_business": true,
  "lang": "en",                         // "en" = English only (no Arabic button). Doha demos omit this.
  "timezone": "Europe/London",          // IANA zone: Europe/London, America/New_York, America/Chicago, America/Toronto, Australia/Sydney, Australia/Melbourne
  "currency": "GBP",                    // GBP, USD, CAD, AUD
  "name": "South London Heating",
  "kind": "heating, boiler and plumbing company",   // short phrase used in "the front desk of X, a <kind> in <area>"
  "area": "Penge, South London",
  "address": "full public address, or the service area if they have no shop",
  "hours": { "sun": null, "mon": ["08:00","18:00"], "tue": ["08:00","18:00"], "wed": ["08:00","18:00"], "thu": ["08:00","18:00"], "fri": ["08:00","18:00"], "sat": ["09:00","14:00"] },
                                        // times customers can BOOK (appointments or visits). null = closed. Use their published hours; if none are published, use reasonable office hours and say so in notes_for_ai.
  "hours_text": "Mon–Fri 8 am–6 pm, Sat 9 am–2 pm. 24/7 emergency line.",
  "staff": [ { "id": "t1", "name": "Engineer 1", "skills": ["all"] }, { "id": "t2", "name": "Engineer 2", "skills": ["all"] } ],
                                        // placeholders only (Stylist 1, Technician 1, Barber 1, Engineer 1). Never real staff names.
  "copy": { "noun": "job", "nouns": "jobs", "book": "Book a visit" },
                                        // noun: what a customer books (treatment, appointment, cut, visit, job, service). Used in page text.
  "categories": [ { "id": "boilers", "name": "Boilers" } ],
  "services": [
    { "id": "boiler-service", "category": "boilers", "skill": "all", "name": "Annual boiler service", "minutes": 60, "price": 95, "from": false },
    { "id": "boiler-repair",  "category": "boilers", "skill": "all", "name": "Boiler repair visit",  "minutes": 60, "price": null, "price_note": "Quote after diagnosis" }
  ],
                                        // 6–20 services. minutes = a realistic slot length if not published (and set "est": true). "from": true when the price is a "from" price.
  "prices_source": "southlondonheating.co.uk pricing page, checked 18 Dec 2026",
  "notes_for_ai": [ "Gas Safe registered.", "Areas covered: ...", "24/7 emergency call-outs: ..." ],
                                        // 3–8 short true facts customers ask about: areas covered, guarantees, emergency service, parking, walk-ins, payment, brands, deposit/cancellation policy. Only what's published.
  "try": { "en": [ "How much is a boiler service?", "Can someone come out tomorrow?", "Do you cover Croydon?", "My boiler's leaking, can I talk to someone?" ] },
  "source_urls": [ "https://...", "https://..." ]
}
```

Slugs: lowercase letters, digits and hyphens, 2–40 characters.
