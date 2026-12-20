'use strict';
/* GET  /api/admin/users — student list with live loan counts
   POST /api/admin/users — admin: register a student */
const store = require('../_lib/store');
const { send, fail, readBody, requireRole } = require('../_lib/util');

module.exports = async function handler(req, res) {
    if (req.method === 'GET') {
        const session = await requireRole(req, res, 'admin');
        if (!session) return;

        const db = await store.loadDB();
        const users = db.users.map(u => {
            const loans = db.borrowings.filter(b => b.studentId === u.id);
            return Object.assign({}, u, {
                borrowed: loans.filter(b => b.status === 'active' || b.status === 'pending_return').length,
                borrowedAllTime: loans.length,
                overdueCount: loans.filter(b =>
                    b.status === 'active' && store.isOverdue(b)).length
            });
        });
        return send(res, 200, { users });
    }

    if (req.method === 'POST') {
        const session = await requireRole(req, res, 'admin');
        if (!session) return;

        const body = await readBody(req);
        const name = String(body.name || '').trim();
        const studentNo = String(body.studentNo || body.id || '').trim();
        const email = String(body.email || '').trim().toLowerCase();

        if (!name || !studentNo || !email) return fail(res, 400, 'Please fill in all fields.');

        const db = await store.loadDB();
        if (db.users.some(u => u.studentNo === studentNo)) {
            return fail(res, 409, 'A student with this ID already exists.');
        }
        if (db.users.some(u => u.email.toLowerCase() === email)) {
            return fail(res, 409, 'A student with this email already exists.');
        }

        const user = {
            id: store.nextId(db, 'u'),
            studentNo, name, email,
            course: String(body.course || 'BS Information Technology').trim(),
            contact: String(body.contact || '').trim(),
            fine: 0, status: 'active', notes: []
        };
        db.users.push(user);
        store.addLog(db, {
            studentId: user.id, studentName: user.name, action: 'account',
            note: `Registered new student (${studentNo})`
        });
        await store.saveDB(db);

        return send(res, 201, { user: Object.assign({}, user, { borrowed: 0 }) });
    }

    return fail(res, 405, 'Method not allowed.');
};
