'use strict';
/* GET /api/profile — signed-in student's profile
   PUT /api/profile — update editable fields */
const store = require('./_lib/store');
const { send, fail, readBody, requireRole } = require('./_lib/util');

module.exports = async function handler(req, res) {
    const session = await requireRole(req, res, 'student');
    if (!session) return;

    if (req.method === 'GET') {
        const db = await store.loadDB();
        const user = store.getUser(db, session.userId);
        if (!user) return fail(res, 404, 'Account not found.');
        return send(res, 200, {
            user: {
                id: user.id, studentNo: user.studentNo, name: user.name,
                email: user.email, course: user.course, contact: user.contact,
                status: user.status, fine: user.fine || 0, notes: user.notes || []
            }
        });
    }

    if (req.method === 'PUT') {
        const body = await readBody(req);
        const db = await store.loadDB();
        const user = store.getUser(db, session.userId);
        if (!user) return fail(res, 404, 'Account not found.');

        if (body.name !== undefined) {
            const name = String(body.name).trim();
            if (name) user.name = name;
        }
        if (body.course !== undefined) user.course = String(body.course).trim() || user.course;
        if (body.contact !== undefined) user.contact = String(body.contact).trim();
        await store.saveDB(db);

        return send(res, 200, {
            user: {
                id: user.id, studentNo: user.studentNo, name: user.name,
                email: user.email, course: user.course, contact: user.contact,
                status: user.status, fine: user.fine || 0
            }
        });
    }

    return fail(res, 405, 'Method not allowed.');
};
