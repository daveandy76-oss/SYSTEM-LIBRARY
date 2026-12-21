/* =========================================================
   Browser-like smoke test — loads every page in jsdom,
   runs its real scripts against the live dev server, and
   fails if a page errors or never finishes rendering.

   Run:  node scripts/smoke-test.mjs   (dev server must be up)
   ========================================================= */
import { JSDOM, VirtualConsole } from 'jsdom';

const BASE = 'http://localhost:3000';
const TIMEOUT = 12000;

async function login(role) {
    const res = await fetch(`${BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(role === 'student'
            ? { role: 'student', email: 'student1', password: 'x' }
            : { role: 'admin', email: 'library.admin', password: 'admin123' })
    });
    if (!res.ok) throw new Error(`login failed: ${res.status}`);
    const setCookie = res.headers.get('set-cookie') || '';
    return setCookie.split(';')[0];
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function loadPage({ path, cookie, expect }) {
    const errors = [];
    const navigations = [];

    const vc = new VirtualConsole();
    vc.on('jsdomError', (err) => {
        const msg = String(err && err.message || err);
        if (msg.includes('navigation')) { navigations.push(msg); return; }
        if (msg.includes('Could not load') || msg.includes('resource')) { return; }
        errors.push(`jsdomError: ${msg}${err && err.stack ? '\n' + String(err.stack).split('\n').slice(0, 4).join('\n') : ''}`);
    });
    vc.on('error', (...args) => errors.push('console.error: ' + args.join(' ')));

    const dom = new JSDOM(await (await fetch(BASE + path)).text(), {
        url: BASE + path,
        runScripts: 'dangerously',
        resources: 'usable',
        pretendToBeVisual: true,
        virtualConsole: vc,
        beforeParse(window) {
            window.fetch = (input, init = {}) => {
                const url = new URL(String(input), window.location.href);
                const headers = Object.assign({}, init.headers || {});
                if (cookie) headers['cookie'] = cookie;
                return fetch(url, Object.assign({}, init, { headers }));
            };
            window.alert = (msg) => { /* silent */ };
            window.confirm = () => true;
            window.prompt = () => null;
            window.scrollTo = () => {};
        }
    });

    const { window } = dom;
    const deadline = Date.now() + TIMEOUT;
    let ready = false;
    let lastError = null;

    while (Date.now() < deadline) {
        if (errors.length > 0) break;
        try {
            if (expect(window)) { ready = true; break; }
        } catch (e) {
            lastError = e;
        }
        await sleep(150);
    }

    await sleep(200);
    const result = { path, ready, errors, navigations, lastError: lastError && lastError.message };
    window.close();
    return result;
}

const STUDENT_COOKIE = await login('student');
const ADMIN_COOKIE = await login('admin');

/* Fresh seed starts with zero usage, but several page checks assert on
   real rendered data — so give the demo student one active loan first.
   The student flow is reserve-first, so walk the reservation through
   both admin confirmations (confirm-reserve → confirm-borrowed).
   Idempotent: skips when an active loan already exists. */
{
    const CLEAN = '978-0132350884';
    const dash = await (await fetch(`${BASE}/api/student/dashboard`, {
        headers: { cookie: STUDENT_COOKIE }
    })).json();
    const hasActive = (dash.borrowings || []).some(b => b.status === 'active');
    if (!hasActive) {
        const hasReservation = (dash.reservations || []).some(r =>
            r.isbn === CLEAN || (r.book && r.book.isbn === CLEAN));
        if (!hasReservation) {
            const r = await fetch(`${BASE}/api/student/borrow`, {
                method: 'POST',
                headers: { 'content-type': 'application/json', cookie: STUDENT_COOKIE },
                body: JSON.stringify({ isbn: CLEAN, action: 'reserve' })
            });
            if (!r.ok) throw new Error(`setup reserve failed: ${r.status} ${await r.text()}`);
        }
        const adminAct = async (action, wantStatus) => {
            const tx = await (await fetch(`${BASE}/api/admin/transactions`, {
                headers: { cookie: ADMIN_COOKIE }
            })).json();
            const row = (tx.transactions || []).find(t => t.isbn === CLEAN && t.status === wantStatus);
            if (!row) return;
            const res = await fetch(`${BASE}/api/admin/transactions/${row.id}`, {
                method: 'POST',
                headers: { 'content-type': 'application/json', cookie: ADMIN_COOKIE },
                body: JSON.stringify({ action })
            });
            if (!res.ok) throw new Error(`setup ${action} failed: ${res.status} ${await res.text()}`);
        };
        await adminAct('confirm-reserve', 'pending_reserve');
        await adminAct('confirm-pickup', 'pending_pickup');
        const after = await (await fetch(`${BASE}/api/student/dashboard`, {
            headers: { cookie: STUDENT_COOKIE }
        })).json();
        if (!(after.borrowings || []).some(b => b.isbn === CLEAN && b.status === 'active')) {
            throw new Error('setup: loan was not created by the admin confirmations');
        }
    }
}

const has = (sel) => (w) => w.document.querySelector(sel) !== null;
const textIs = (id, fn) => (w) => {
    const el = w.document.getElementById(id);
    return el && fn(el.textContent);
};

const PAGES = [
    { path: '/', cookie: null, expect: (w) => has('.portal-btn')(w) },
    { path: '/student/login.html', cookie: null, expect: has('#loginForm') },
    { path: '/admin/login.html', cookie: null, expect: has('#adminLoginForm') },
    {
        path: '/student/index.html',
        cookie: STUDENT_COOKIE,
        expect: (w) => textIs('welcomeName', (t) => t === 'Student')(w) &&
            w.document.querySelectorAll('#borrowedContainer .book-card').length > 0 &&
            w.document.querySelectorAll('#announcementsContainer .announcement-item').length > 0
    },
    {
        path: '/student/catalog.html',
        cookie: STUDENT_COOKIE,
        expect: (w) => w.document.querySelectorAll('#bookContainer .book-card-item').length >= 8 &&
            textIs('resultsCount', (t) => t.includes('results'))(w)
    },
    {
        path: '/student/book.html?isbn=978-0132350884',
        cookie: STUDENT_COOKIE,
        expect: (w) => has('.details-card')(w) && has('#reserveDetailBtn, .btn-reserve-disabled')(w)
    },
    {
        path: '/student/my-books.html',
        cookie: STUDENT_COOKIE,
        expect: (w) => textIs('borrowCountBadge', (t) => t.includes('Item'))(w) &&
            w.document.querySelectorAll('#borrowingsList .borrow-card').length > 0
    },
    {
        path: '/student/profile.html',
        cookie: STUDENT_COOKIE,
        expect: (w) => textIs('statBorrowed', (t) => /^\d+$/.test(t.trim()))(w) &&
            w.document.querySelectorAll('#recentActivityBody tr').length > 0
    },
    {
        path: '/admin/index.html',
        cookie: ADMIN_COOKIE,
        expect: (w) => textIs('statTotalBooks', (t) => /^\d+$/.test(t.trim()))(w) &&
            w.document.querySelectorAll('#logsTableBody tr').length > 0 &&
            w.document.querySelectorAll('#transactionsMgmtBody tr').length > 0 &&
            w.document.querySelectorAll('#catalogTableBody tr').length > 0 &&
            w.document.querySelectorAll('#userTableBody tr').length > 0 &&
            w.document.querySelectorAll('#announcementListContainer .announcement-row').length > 0
    }
];

let failed = 0;
for (const page of PAGES) {
    const result = await loadPage(page);
    const ok = result.ready && result.errors.length === 0;
    if (!ok) failed++;
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${page.path}`);
    if (!ok) {
        if (!result.ready) console.log(`      never reached ready state${result.lastError ? ' (expect error: ' + result.lastError + ')' : ''}`);
        result.errors.slice(0, 5).forEach((e) => console.log('      ' + e.split('\n').join('\n      ')));
    }
}

console.log(failed === 0 ? '\nAll pages passed.' : `\n${failed} page(s) failed.`);
process.exit(failed === 0 ? 0 : 1);
