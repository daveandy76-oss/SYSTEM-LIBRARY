/* =========================================================
   Interaction test — drives real UI actions in jsdom:
     1. Student clicks "Reserve Now"; admin confirms reserve → borrowed
     2. Admin posts a new announcement via the modal
     3. Student sees that announcement in the bell + sidebar
   Run:  node scripts/interaction-test.mjs  (dev server must be up)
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
    const setCookie = res.headers.get('set-cookie') || '';
    return setCookie.split(';')[0];
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function newPage(path, cookie) {
    const errors = [];
    const vc = new VirtualConsole();
    vc.on('jsdomError', (err) => {
        const msg = String(err && err.message || err);
        if (msg.includes('navigation') || msg.includes('Could not load')) return;
        errors.push(msg);
    });
    vc.on('error', (...a) => errors.push('console.error: ' + a.join(' ')));

    const html = await (await fetch(BASE + path)).text();
    const dom = new JSDOM(html, {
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
            window.__alerts = [];
            window.alert = (m) => window.__alerts.push(String(m));
            window.confirm = () => true;
            window.prompt = () => null;
            window.scrollTo = () => {};
        }
    });
    return { dom, window: dom.window, errors };
}

async function waitFor(fn, timeout = TIMEOUT) {
    const deadline = Date.now() + timeout;
    while (Date.now() < deadline) {
        try { if (fn()) return true; } catch (e) { /* keep polling */ }
        await sleep(120);
    }
    return false;
}

let failed = 0;
function check(label, ok, extra) {
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${ok || !extra ? '' : ' — ' + extra}`);
    if (!ok) failed++;
}

const studentCookie = await login('student');
const adminCookie = await login('admin');

/* ---------- 1. Student clicks Reserve Now; admin confirms reserve → borrowed ---------- */
{
    const { window, errors } = await newPage('/student/catalog.html', studentCookie);
    const rendered = await waitFor(() => window.document.querySelectorAll('.book-card-item').length >= 8);
    check('catalog renders books', rendered);

    // find a "Reserve Now" button (available books only)
    const btn = [...window.document.querySelectorAll('button[data-action="reserve"]')]
        .find(b => /Reserve Now/.test(b.textContent));
    check('catalog has a Reserve Now button', !!btn);

    if (btn) {
        const isbn = btn.dataset.isbn;
        const title = btn.dataset.title;
        btn.click();
        const queued = await waitFor(() => {
            const card = [...window.document.querySelectorAll('.book-card-item')]
                .find(c => c.querySelector('.btn-view-details')?.dataset.isbn === isbn);
            return card && /In Queue/.test(card.textContent);
        }, 8000);
        check(`"${title.slice(0, 30)}…" flips to In Queue (reserved) after click`, queued);

        // the reservation now waits in the admin panel
        let tx = await (await fetch(`${BASE}/api/admin/transactions`, { headers: { cookie: adminCookie } })).json();
        let row = tx.transactions.find(t => t.isbn === isbn && t.status === 'pending_reserve');
        check('reservation appears in admin awaiting confirmation', !!row);

        // admin step 1: confirm the reservation
        if (row) {
            await fetch(`${BASE}/api/admin/transactions/${row.id}`, {
                method: 'POST',
                headers: { 'content-type': 'application/json', cookie: adminCookie },
                body: JSON.stringify({ action: 'confirm-reserve' })
            });
            tx = await (await fetch(`${BASE}/api/admin/transactions`, { headers: { cookie: adminCookie } })).json();
            row = tx.transactions.find(t => t.isbn === isbn && t.status === 'pending_pickup');
            check('admin Confirm Reserve flips it to Ready for Pickup', !!row);
        }

        // admin step 2: confirm borrowed → creates the loan
        if (row) {
            await fetch(`${BASE}/api/admin/transactions/${row.id}`, {
                method: 'POST',
                headers: { 'content-type': 'application/json', cookie: adminCookie },
                body: JSON.stringify({ action: 'confirm-pickup' })
            });
        }
        const dash = await (await fetch(`${BASE}/api/student/dashboard`, {
            headers: { cookie: studentCookie }
        })).json();
        check('admin Confirm Borrowed creates the loan', dash.borrowings.some(b => b.isbn === isbn && b.status === 'active'));

        // return it again so the demo data stays clean
        const loan = dash.borrowings.find(b => b.isbn === isbn);
        if (loan) {
            await fetch(`${BASE}/api/student/loans/${loan.id}`, {
                method: 'POST',
                headers: { 'content-type': 'application/json', cookie: studentCookie },
                body: JSON.stringify({ action: 'request-return' })
            });
            const admTx = await (await fetch(`${BASE}/api/admin/transactions`, { headers: { cookie: adminCookie } })).json();
            const pending = admTx.transactions.find(t => t.id === loan.id && t.status === 'pending_return');
            if (pending) {
                await fetch(`${BASE}/api/admin/transactions/${loan.id}`, {
                    method: 'POST',
                    headers: { 'content-type': 'application/json', cookie: adminCookie },
                    body: JSON.stringify({ action: 'confirm-return' })
                });
            }
        }
    }
    check('no page errors on catalog during interaction', errors.length === 0, errors[0]);
    window.close();
}

/* ---------- 2. Admin posts an announcement through the modal ---------- */
{
    const marker = 'SMOKE TEST announcement ' + Date.now();
    const { window, errors } = await newPage('/admin/index.html', adminCookie);
    const ready = await waitFor(() => /^\d+$/.test(window.document.getElementById('statTotalBooks')?.textContent?.trim() || ''));
    check('admin dashboard loads stats', ready);

    window.openAddAnnouncementModal();
    const modalOpen = window.document.getElementById('modalOverlay').classList.contains('active');
    check('announcement modal opens', modalOpen);

    window.document.getElementById('annDate').value = 'Dec 20, 2026';
    window.document.getElementById('annMessage').value = marker;
    await window.submitNewAnnouncement();

    const posted = await waitFor(() =>
        window.document.getElementById('announcementListContainer').textContent.includes(marker), 8000);
    check('announcement appears in admin list', posted);

    check('no page errors on admin during interaction', errors.length === 0, errors[0]);
    window.close();

    /* ---------- 3. Student sees it ---------- */
    const s = await newPage('/student/index.html', studentCookie);
    const shown = await waitFor(() =>
        s.window.document.getElementById('announcementsContainer').textContent.includes(marker) ||
        s.window.document.getElementById('notifListContainer').textContent.includes(marker), 8000);
    check('announcement reaches the student page', shown);
    check('no page errors on student home', s.errors.length === 0, s.errors[0]);
    s.window.close();

    // clean up: delete the test announcement
    const anns = await (await fetch(`${BASE}/api/announcements`)).json();
    const test = anns.announcements.find(a => a.message === marker);
    if (test) {
        await fetch(`${BASE}/api/announcements/${test.id}`, { method: 'DELETE', headers: { cookie: adminCookie } });
    }
}

/* ---------- 4. Admin resets everything back to the demo state ---------- */
{
    const res = await fetch(`${BASE}/api/admin/reset`, {
        method: 'POST', headers: { cookie: adminCookie }
    });
    const data = await res.json();
    check('admin reset endpoint succeeds', res.status === 200 && data.ok === true, JSON.stringify(data));

    const books = await (await fetch(`${BASE}/api/books`)).json();
    check('reset restores all50 books with copies',
        books.books.length === 50 && books.books.every(b => (b.total || 0) > 0),
        `books=${books.books.length}`);

    const logs = await (await fetch(`${BASE}/api/admin/logs`, { headers: { cookie: adminCookie } })).json();
    check('reset clears activity logs',
        Array.isArray(logs.logs) && logs.logs.length === 0,
        `logs=${logs.logs && logs.logs.length}`);
}

console.log(failed === 0 ? '\nAll interactions passed.' : `\n${failed} interaction(s) failed.`);
process.exit(failed === 0 ? 0 : 1);
