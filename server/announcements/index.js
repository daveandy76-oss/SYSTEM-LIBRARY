'use strict';
/* GET  /api/announcements — everyone (students read these)
   POST /api/announcements — admin: publish */
const store = require('../_lib/store');
const { send, fail, readBody, getSession, fmtDate } = require('../_lib/util');

module.exports = async function handler(req, res) {
    if (req.method === 'GET') {
        const db = await store.loadDB();
        const announcements = db.announcements
            .slice()
            .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        return send(res, 200, { announcements });
    }

    if (req.method === 'POST') {
        const session = await getSession(req);
        if (!session || session.role !== 'admin') return fail(res, 403, 'Admin access required.');

        const body = await readBody(req);
        const message = String(body.message || '').trim();
        const date = String(body.date || '').trim() || fmtDate(new Date().toISOString());
        if (!message) return fail(res, 400, 'Announcement text is required.');

        const db = await store.loadDB();
        const id = db.announcements.length
            ? Math.max(...db.announcements.map(a => a.id || 0)) + 1
            : 1;
        const announcement = { id, date, message, createdAt: new Date().toISOString() };
        db.announcements.unshift(announcement);

        store.addLog(db, {
            action: 'announcement', bookTitle: '—',
            note: `Posted announcement: "${message.length > 60 ? message.slice(0, 60) + '…' : message}"`
        });
        await store.saveDB(db);
        return send(res, 201, { announcement });
    }

    return fail(res, 405, 'Method not allowed.');
};
