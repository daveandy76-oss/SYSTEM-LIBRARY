'use strict';
/* POST /api/student/reservations/:id
   actions: cancel — pickup is confirmed by the admin (confirm-pickup) */
const store = require('../../_lib/store');
const { send, fail, readBody, requireRole, fmtDate, addDays } = require('../../_lib/util');

module.exports = async function handler(req, res) {
    if (req.method !== 'POST') return fail(res, 405, 'Method not allowed.');

    const session = await requireRole(req, res, 'student');
    if (!session) return;

    const body = await readBody(req);
    const action = String(body.action || '');
    const days = Math.min(30, Math.max(1, parseInt(body.days, 10) || 14));

    const db = await store.loadDB();
    const reservation = db.reservations.find(r => r.id === String(req.query.id));
    if (!reservation || reservation.studentId !== session.userId) {
        return fail(res, 404, 'Reservation not found.');
    }
    const book = store.getBook(db, reservation.isbn);
    const title = book ? book.title : reservation.isbn;

    if (action === 'pickup') {
        return fail(res, 400, 'Pickup is confirmed by the librarian at the desk.');
    }

    if (action === 'cancel') {
        db.reservations = db.reservations.filter(r => r.id !== reservation.id);
        store.addLog(db, {
            studentId: session.userId, studentName: session.name,
            action: 'reserved', isbn: reservation.isbn, bookTitle: title,
            note: 'Reservation cancelled'
        });
        await store.saveDB(db);
        return send(res, 200, { ok: true });
    }

    return fail(res, 400, 'Unknown action.');
};
