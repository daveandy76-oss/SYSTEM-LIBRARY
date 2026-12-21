'use strict';
/* =========================================================
   Storage adapter

   Priority:
     1. Cloud KV (Upstash Redis / Vercel KV REST API) when the
        env vars are present — this is what makes the deployed
        site on Vercel share data between admin and students.
     2. Local JSON file (data/db.json) — used by `npm run dev`
        and as a safe fallback anywhere else.

   The whole library document lives under one key so reads and
   writes stay simple and consistent for a school-scale system.

   Sessions are NOT stored here: they are stateless HMAC-signed
   cookies (see "Sessions" below), because Vercel's filesystem is
   read-only and serverless instances don't share memory — any
   server-side session record would silently vanish, logging
   users straight back out to the sign-in page.
   ========================================================= */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { buildSeed } = require('./seed');

const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const USE_KV = Boolean(REDIS_URL && REDIS_TOKEN);

// v2 = fresh demo state (no loans, no logs, five demo students).
// Bumping the key makes the next deploy reseed from scratch without
// touching anything in Upstash by hand.
const KV_DB_KEY = 'sti-library:db:v4';
const FILE_PATH = path.join(process.cwd(), 'data', 'db.json');

/* ---------------- KV (cloud) ---------------- */
async function kv(cmd, args) {
    const response = await fetch(REDIS_URL, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${REDIS_TOKEN}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify([cmd, ...args])
    });
    if (!response.ok) {
        throw new Error(`KV ${cmd} failed with status ${response.status}`);
    }
    const data = await response.json();
    if (data.error) throw new Error(`KV error: ${data.error}`);
    return data.result;
}

async function kvGet(key) {
    const raw = await kv('GET', [key]);
    return raw ? JSON.parse(raw) : null;
}

async function kvSet(key, value) {
    await kv('SET', [key, JSON.stringify(value)]);
}

/* ---------------- File (local fallback) ---------------- */
async function fileReadDoc() {
    try {
        const raw = fs.readFileSync(FILE_PATH, 'utf8');
        const doc = JSON.parse(raw);
        return (doc && typeof doc === 'object') ? doc : null;
    } catch (e) {
        return null;
    }
}

/* Returns null on success, or the write Error (never throws) so
   callers can decide whether persistence is critical. */
async function fileWriteDoc(doc) {
    try {
        fs.mkdirSync(path.dirname(FILE_PATH), { recursive: true });
        const tmp = FILE_PATH + '.tmp';
        fs.writeFileSync(tmp, JSON.stringify(doc, null, 2));
        fs.renameSync(tmp, FILE_PATH);
        return null;
    } catch (err) {
        // Read-only filesystem (e.g. Vercel without a database configured).
        // Warn once so it's obvious why state isn't persisting.
        if (!fileWriteDoc._warned) {
            fileWriteDoc._warned = true;
            console.warn(
                '[sti-library] Could not write data/db.json (' + err.code + '). ' +
                'Configure UPSTASH_REDIS_REST_URL/TOKEN (or KV_REST_API_URL/TOKEN) ' +
                'for persistent storage. Writes will report an error to the client.'
            );
        }
        return err;
    }
}

/* ---------------- Public API ---------------- */

async function loadDB() {
    if (USE_KV) {
        let db = await kvGet(KV_DB_KEY);
        if (!db || !db.books) {
            db = buildSeed();
            await kvSet(KV_DB_KEY, db);
        }
        return db;
    }

    let doc = await fileReadDoc();
    if (!doc || !doc.db || !doc.db.books) {
        doc = { db: buildSeed(), sessions: {} };
        await fileWriteDoc(doc);
    }
    return doc.db;
}

const NO_DB_MESSAGE = 'Not saved: this deployment has no writable database. ' +
    'Add Upstash Redis from the Vercel Marketplace and redeploy (see README).';

/* Persist the library document. Throws a clear, user-facing error
   when storage is unavailable — a silent no-op would show a fake
   "success" alert while the change evaporates on the next request. */
async function saveDB(db) {
    if (USE_KV) {
        try {
            await kvSet(KV_DB_KEY, db);
        } catch (err) {
            throw new Error('Could not reach the database (' +
                (err && err.message ? err.message : 'network error') +
                '). Check UPSTASH_REDIS_REST_URL/TOKEN and redeploy.');
        }
        return;
    }
    const doc = (await fileReadDoc()) || {};
    doc.db = db;
    if (!doc.sessions) doc.sessions = {};
    const writeErr = await fileWriteDoc(doc);
    if (writeErr) throw new Error(NO_DB_MESSAGE);
}

/* Best-effort save for advisory background writes (the overdue
   sweep): never let a read endpoint fail just because the sweep
   couldn't be recorded. */
async function saveDBQuiet(db) {
    try {
        await saveDB(db);
    } catch (err) {
        /* ignore — sweep will retry on the next read */
    }
}

/* Mutate + persist in one shot. */
async function updateDB(mutator) {
    const db = await loadDB();
    const result = await mutator(db);
    await saveDB(db);
    return result;
}

/* ---------------- Sessions (stateless, signed cookie) ----------------

   The browser carries the session itself: base64url(payload) + '.'
   + HMAC-SHA256(payload, secret). No server-side record exists, so
   logins survive Vercel's read-only filesystem, cold starts and any
   number of separate serverless instances — every instance verifies
   the same signature.

   The payload holds role/userId/name/email plus an expiry stamp, so
   /api/auth/me answers straight from the cookie. Identity-sensitive
   decisions (login validation, suspended-account checks) happen in
   auth/login.js BEFORE a session is minted. */

const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const SESSION_SECRET = process.env.SESSION_SECRET ||
    process.env.LIBRARY_ADMIN_PASSWORD ||
    'sti-library-demo-secret';

function sessionSignature(body) {
    return crypto.createHmac('sha256', SESSION_SECRET).update(body).digest();
}

async function createSession(session) {
    const now = Date.now();
    const payload = Object.assign({}, session, {
        iat: now,
        exp: now + SESSION_TTL_MS
    });
    const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
    return body + '.' + sessionSignature(body).toString('base64url');
}

async function getSession(token) {
    if (!token || typeof token !== 'string') return null;
    const dot = token.lastIndexOf('.');
    if (dot <= 0) return null;
    const body = token.slice(0, dot);
    const given = Buffer.from(token.slice(dot + 1), 'base64url');
    const expected = sessionSignature(body);
    if (given.length !== expected.length ||
        !crypto.timingSafeEqual(given, expected)) {
        return null; // tampered or forged cookie
    }
    let payload;
    try {
        payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    } catch (e) {
        return null;
    }
    if (!payload || typeof payload.exp !== 'number' || Date.now() >= payload.exp) {
        return null; // expired
    }
    if (!payload.role || !payload.userId) return null;
    return payload;
}

async function destroySession() {
    /* Stateless tokens can't be revoked from the server; logout
       clears the cookie (see clearSessionCookie in util.js), which
       signs this browser out. */
}

/* ---------------- Domain helpers ---------------- */

function nextId(db, prefix) {
    db.meta = db.meta || { seq: 0 };
    db.meta.seq = (db.meta.seq || 0) + 1;
    return prefix + db.meta.seq;
}

function getBook(db, isbn) {
    return db.books.find(b => b.isbn === isbn);
}

function getUser(db, id) {
    return db.users.find(u => u.id === id);
}

/* Copies that are physically out: active loans, pending returns
   and reservations already confirmed as "ready for pickup". */
function copiesOut(db, isbn) {
    const loans = db.borrowings.filter(b =>
        b.isbn === isbn && (b.status === 'active' || b.status === 'pending_return')).length;
    const holds = db.reservations.filter(r => r.isbn === isbn && r.status === 'ready').length;
    return loans + holds;
}

function availableOf(db, book) {
    const out = copiesOut(db, book.isbn);
    return Math.max(0, (book.total || 0) - out);
}

/* Decorate a book with live counter + the viewing student's status. */
function decorateBook(db, book, studentId) {
    const available = availableOf(db, book);
    const result = Object.assign({}, book, {
        available,
        out: copiesOut(db, book.isbn),
        status: available > 0 ? 'avail' : 'unavail'
    });

    if (studentId) {
        const mine = db.borrowings.filter(b => b.studentId === studentId && b.isbn === book.isbn);
        if (mine.some(b => b.status === 'pending_return')) {
            result.status = 'pending-return';
        } else if (mine.some(b => b.status === 'active')) {
            result.status = 'you-borrowed';
        } else {
            const res = db.reservations
                .filter(r => r.studentId === studentId && r.isbn === book.isbn)
                .sort((a, b2) => new Date(a.reservedOn) - new Date(b2.reservedOn))[0];
            if (res) {
                result.status = res.status === 'ready' ? 'ready-pickup' : 'in-queue';
                result.myReservationId = res.id;
            }
        }
        const myBorrowing = mine.find(b => b.status === 'active') || mine.find(b => b.status === 'pending_return');
        if (myBorrowing) result.myBorrowingId = myBorrowing.id;
    }

    return result;
}

function isOverdue(borrowing, reference) {
    const now = reference || new Date();
    return new Date(borrowing.dueDate) < now;
}

function overdueDays(borrowing, reference) {
    const now = reference || new Date();
    const ms = now.getTime() - new Date(borrowing.dueDate).getTime();
    return Math.max(0, Math.round(ms / (1000 * 60 * 60 * 24)));
}

function addLog(db, entry) {
    db.logs.unshift(Object.assign({
        id: nextId(db, 'l'),
        ts: new Date().toISOString(),
        studentId: null,
        studentName: 'Library Admin',
        isbn: null,
        bookTitle: '—',
        note: ''
    }, entry));
    // keep the log list bounded
    if (db.logs.length > 500) db.logs.length = 500;
}

/* Queue positions for a book's waitlist (oldest first). */
function queuePositionOf(db, reservation) {
    const sameBook = db.reservations
        .filter(r => r.isbn === reservation.isbn && r.status === 'requested')
        .sort((a, b) => new Date(a.reservedOn) - new Date(b.reservedOn));
    const idx = sameBook.findIndex(r => r.id === reservation.id);
    return idx === -1 ? null : idx + 1;
}

/* Flag every loan that has crossed its due date (once) so the
   admin Activity Log and dashboards stay truthful. Returns true
   when the database changed. */
function sweepOverdue(db) {
    const now = new Date();
    let changed = false;
    for (const loan of db.borrowings) {
        if (loan.status !== 'active' || loan.overdueLogged) continue;
        if (new Date(loan.dueDate) >= now) continue;
        loan.overdueLogged = true;
        changed = true;
        const user = getUser(db, loan.studentId);
        const book = getBook(db, loan.isbn);
        addLog(db, {
            studentId: loan.studentId,
            studentName: user ? user.name : 'Unknown student',
            action: 'overdue',
            isbn: loan.isbn,
            bookTitle: book ? book.title : loan.isbn,
            note: `${overdueDays(loan, now)} day(s) overdue`
        });
    }
    return changed;
}

module.exports = {
    USE_KV,
    loadDB, saveDB, saveDBQuiet, updateDB,
    createSession, getSession, destroySession,
    nextId, getBook, getUser, copiesOut, availableOf, decorateBook,
    isOverdue, overdueDays, addLog, queuePositionOf, sweepOverdue
};
