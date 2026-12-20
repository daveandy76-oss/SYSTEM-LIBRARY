'use strict';
/* PUT    /api/announcements/:id — admin: edit
   DELETE /api/announcements/:id — admin: delete */
const store = require('../_lib/store');
const { send, fail, readBody, getSession } = require('../_lib/util');

module.exports = async function handler(req, res) {
    const session = await getSession(req);
    if (!session || session.role !== 'admin') return fail(res, 403, 'Admin access required.');

    const id = parseInt(req.query.id, 10);
    const db = await store.loadDB();
    const announcement = db.announcements.find(a => a.id === id);
    if (!announcement) return fail(res, 404, 'Announcement not found.');

    if (req.method === 'PUT') {
        const body = await readBody(req);
        if (body.message !== undefined) {
            const message = String(body.message).trim();
            if (!message) return fail(res, 400, 'Announcement text cannot be empty.');
            announcement.message = message;
        }
        if (body.date !== undefined) announcement.date = String(body.date).trim() || announcement.date;
        store.addLog(db, { action: 'announcement', bookTitle: '—', note: 'Announcement edited' });
        await store.saveDB(db);
        return send(res, 200, { announcement });
    }

    if (req.method === 'DELETE') {
        db.announcements = db.announcements.filter(a => a.id !== id);
        store.addLog(db, { action: 'announcement', bookTitle: '—', note: 'Announcement deleted' });
        await store.saveDB(db);
        return send(res, 200, { ok: true });
    }

    return fail(res, 405, 'Method not allowed.');
};
