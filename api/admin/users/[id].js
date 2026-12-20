'use strict';
/* PATCH  /api/admin/users/:id — actions:
          toggle-status | add-fine | waive-fine | add-note
   DELETE /api/admin/users/:id — remove account (returns its copies) */
const store = require('../../_lib/store');
const { send, fail, readBody, requireRole, fmtDate } = require('../../_lib/util');

module.exports = async function handler(req, res) {
    if (req.method !== 'PATCH' && req.method !== 'DELETE') {
        return fail(res, 405, 'Method not allowed.');
    }
    const session = await requireRole(req, res, 'admin');
    if (!session) return;

    const id = String(req.query.id || '');
    const db = await store.loadDB();
    const user = store.getUser(db, id);
    if (!user) return fail(res, 404, 'Student not found.');

    if (req.method === 'DELETE') {
        const activeLoans = db.borrowings.filter(b =>
            b.studentId === id && b.status !== 'returned');
        db.users = db.users.filter(u => u.id !== id);
        db.borrowings = db.borrowings.filter(b => b.studentId !== id);
        db.reservations = db.reservations.filter(r => r.studentId !== id);
        store.addLog(db, {
            studentId: null, studentName: session.name, action: 'account',
            note: `Removed student account ${user.name} (${user.studentNo})${activeLoans.length ? ` — ${activeLoans.length} unreturned cop${activeLoans.length > 1 ? 'ies' : 'y'} returned to shelf` : ''}`
        });
        await store.saveDB(db);
        return send(res, 200, { ok: true });
    }

    const body = await readBody(req);
    const action = String(body.action || '');

    if (action === 'toggle-status') {
        user.status = user.status === 'active' ? 'suspended' : 'active';
        store.addLog(db, {
            studentId: user.id, studentName: user.name, action: 'account',
            note: user.status === 'suspended' ? 'Account suspended' : 'Account reactivated'
        });
        await store.saveDB(db);
        return send(res, 200, { ok: true, status: user.status });
    }

    if (action === 'add-fine') {
        const amount = parseInt(body.amount, 10) || 0;
        if (amount <= 0) return fail(res, 400, 'Please enter a valid amount.');
        user.fine = (user.fine || 0) + amount;
        store.addLog(db, {
            studentId: user.id, studentName: user.name, action: 'fine',
            note: `Fine of ₱${amount} added — balance ₱${user.fine}`
        });
        await store.saveDB(db);
        return send(res, 200, { ok: true, fine: user.fine });
    }

    if (action === 'waive-fine') {
        const previous = user.fine || 0;
        user.fine = 0;
        store.addLog(db, {
            studentId: user.id, studentName: user.name, action: 'fine',
            note: previous > 0
                ? `Fine balance of ₱${previous} waived`
                : 'No outstanding fines to waive'
        });
        await store.saveDB(db);
        return send(res, 200, { ok: true, fine: 0 });
    }

    if (action === 'add-note') {
        const text = String(body.text || '').trim();
        if (!text) return fail(res, 400, 'Please enter a note before saving.');
        if (!user.notes) user.notes = [];
        user.notes.unshift({ date: fmtDate(new Date().toISOString()), text });
        store.addLog(db, {
            studentId: user.id, studentName: user.name, action: 'account',
            note: `Note added: "${text.length > 60 ? text.slice(0, 60) + '…' : text}"`
        });
        await store.saveDB(db);
        return send(res, 200, { ok: true, notes: user.notes });
    }

    return fail(res, 400, 'Unknown action.');
};
