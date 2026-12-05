// Public (no login) endpoints used by the marketing site.
//
//   POST /api/public/demo-requests   "Book a demo" form
//
// Abuse protection: honeypot field, strict validation, length caps, and a small per-IP
// limit (5 requests / hour, in memory — fine for one server; use a shared store if you scale out).
const express = require("express");
const db = require("../models");
const sendEmail = require("../utils/sendEmail");

const router = express.Router();

const hits = new Map(); // ip -> [timestamps]
const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const limited = (ip) => {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) { hits.set(ip, recent); return true; }
  recent.push(now);
  hits.set(ip, recent);
  return false;
};
setInterval(() => { // keep the map from growing forever
  const now = Date.now();
  for (const [ip, ts] of hits) if (!ts.some((t) => now - t < WINDOW_MS)) hits.delete(ip);
}, WINDOW_MS).unref();

const clean = (v, max) => (typeof v === "string" ? v.trim().replace(/\s+/g, " ").slice(0, max) : "");
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[0-9][0-9\s-]{7,19}$/;

router.post("/demo-requests", async (req, res) => {
  try {
    const body = req.body || {};
    // Honeypot: real people never see this field. Pretend success so bots learn nothing.
    if (body.website) return res.status(201).json({ message: "Thank you. We will contact you shortly." });

    const data = {
      name: clean(body.name, 120),
      school_name: clean(body.school_name, 160),
      email: clean(body.email, 160).toLowerCase(),
      phone: clean(body.phone, 32),
      region: clean(body.region, 80) || null,
      role: clean(body.role, 80) || null,
      student_count: clean(body.student_count, 32) || null,
      message: typeof body.message === "string" ? body.message.trim().slice(0, 1000) || null : null,
    };
    if (!data.name || !data.school_name) return res.status(400).json({ message: "Please enter your name and your school's name." });
    if (!EMAIL_RE.test(data.email)) return res.status(400).json({ message: "Please enter a valid email address." });
    if (!PHONE_RE.test(data.phone)) return res.status(400).json({ message: "Please enter a valid phone number." });

    if (limited(req.ip)) return res.status(429).json({ message: "Too many requests. Please try again later." });

    const row = await db.demo_request.create({ ...data, ip: String(req.ip || "").slice(0, 64) });

    // Tell the requester we got it (best effort, from info@myschool.co.tz via EMAIL_FROM).
    const escH = (x) => String(x ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    sendEmail(
      data.email,
      "We received your MYSCHOOL demo request",
      `Hello ${data.name},\n\nThank you for asking for a MYSCHOOL demo for ${data.school_name}. We have received your request and will contact you shortly.\n\nMYSCHOOL\ninfo@myschool.co.tz\nhttps://myschool.co.tz`,
      `<p>Hello ${escH(data.name)},</p><p>Thank you for asking for a MYSCHOOL demo for <b>${escH(data.school_name)}</b>. We have received your request and will contact you shortly.</p><p>MYSCHOOL<br>info@myschool.co.tz<br><a href="https://myschool.co.tz">myschool.co.tz</a></p>`
    ).catch((e) => console.error("demo acknowledgement failed:", e.message));

    // Tell the team. A mail failure must never lose the request, it is already saved.
    const notify = process.env.DEMO_NOTIFY_EMAIL;
    if (notify) {
      const esc = (s) => String(s ?? "-").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
      sendEmail(
        notify,
        `New demo request: ${data.school_name}`,
        `New demo request from ${data.school_name}: ${data.name}, ${data.phone}, ${data.email}`,
        `<p><b>${esc(data.name)}</b> (${esc(data.role)}) from <b>${esc(data.school_name)}</b>, ${esc(data.region)}</p>` +
          `<p>Phone: ${esc(data.phone)}<br>Email: ${esc(data.email)}<br>Students: ${esc(data.student_count)}</p>` +
          `<p>${esc(data.message)}</p>`
      ).catch((e) => console.error("demo notify failed:", e.message));
    }
    res.status(201).json({ message: "Thank you. We will contact you shortly.", id: row.id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not save your request. Please try again." });
  }
});

module.exports = router;
