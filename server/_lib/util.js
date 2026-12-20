'use strict';
/* =========================================================
   Shared helpers for all API routes (Vercel Node functions)
   ========================================================= */
const store = require('./store');

const JSON_HEADERS = { 'Content-Type': 'application/json; charset=utf-8' };

function send(res, status, obj, extraHeaders) {
    res.statusCode = status;
    for (const [k, v] of Object.entries(JSON_HEADERS)) res.setHeader(k, v);
    if (extraHeaders) {
        for (const [k, v] of Object.entries(extraHeaders)) res.setHeader(k, v);
    }
    res.end(JSON.stringify(obj));
}

function fail(res, status, message) {
    send(res, status, { error: message });
}

/* Parse the JSON body. Vercel populates req.body; the local dev
   server pre-parses as well, but we handle raw streams too. */
async function readBody(req) {
    if (req.body !== undefined && req.body !== null) {
        if (typeof req.body === 'object') return req.body;
        try { return JSON.parse(req.body); } catch (e) { return {}; }
    }
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    if (chunks.length === 0) return {};
    const raw = Buffer.concat(chunks).toString('utf8');
    try { return JSON.parse(raw || '{}'); } catch (e) { return {}; }
}

function parseCookies(req) {
    const header = req.headers && req.headers.cookie;
    const out = {};
    if (!header) return out;
    header.split(';').forEach(pair => {
        const idx = pair.indexOf('=');
        if (idx === -1) return;
        const k = pair.slice(0, idx).trim();
        const v = pair.slice(idx + 1).trim();
        if (k) out[k] = decodeURIComponent(v);
    });
    return out;
}

const SESSION_COOKIE = 'sti_session';

function sessionCookie(token) {
    const maxAge = 60 * 60 * 24 * 30; // 30 days
    const secure = process.env.VERCEL ? '; Secure' : '';
    return `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

function clearSessionCookie() {
    return `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}

/* Returns the session for the request, or null. */
async function getSession(req) {
    const token = parseCookies(req)[SESSION_COOKIE];
    if (!token) return null;
    return store.getSession(token);
}

/* Guards: returns { session } on success, or null after sending an error. */
async function requireRole(req, res, role) {
    const session = await getSession(req);
    if (!session) {
        fail(res, 401, 'Not signed in.');
        return null;
    }
    if (role && session.role !== role) {
        fail(res, 403, 'Access denied.');
        return null;
    }
    return session;
}

function nowISO() {
    return new Date().toISOString();
}

function fmtDate(iso) {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso || '');
    return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
}

function fmtDateTime(d) {
    const date = (d instanceof Date) ? d : new Date(d);
    if (isNaN(date.getTime())) return String(d || '');
    return date.toLocaleString('en-US', {
        month: 'short', day: '2-digit', year: 'numeric',
        hour: 'numeric', minute: '2-digit'
    });
}

function addDays(dateInput, days) {
    const d = (dateInput instanceof Date) ? new Date(dateInput) : new Date(dateInput);
    d.setDate(d.getDate() + days);
    return d;
}

function daysBetween(a, b) {
    const msPerDay = 1000 * 60 * 60 * 24;
    return Math.round((a.getTime() - b.getTime()) / msPerDay);
}

function prettyNameFromEmail(localPart) {
    return String(localPart)
        .split(/[._\-]+/)
        .filter(Boolean)
        .map(w => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ') || 'Student';
}

module.exports = {
    send, fail, readBody, parseCookies, getSession, requireRole,
    sessionCookie, clearSessionCookie, SESSION_COOKIE,
    nowISO, fmtDate, fmtDateTime, addDays, daysBetween, prettyNameFromEmail
};
