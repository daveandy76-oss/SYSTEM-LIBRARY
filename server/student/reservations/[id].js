'use strict';
/* POST /api/student/reservations/:id
   actions: pickup | cancel */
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
        if (reservation.status !== 'ready') {
            return fail(res, 400, 'This reservation is not ready for pickup yet.');
        }
        const due = addDays(new Date(), days);
        db.borrowings.push({
            id: store.nextId(db, 'b'),
            studentId: session.userId,
            isbn: reservation.isbn,
            borrowedOn: new Date().toISOString(),
            dueDate: due.toISOString(),
            renewCount: 0,
            status: 'active',
            returnedOn: null,
            overdueLogged: false
        });
        db.reservations = db.reservations.filter(r => r.id !== reservation.id);
        store.addLog(db, {
            studentId: session.userId, studentName: session.name,
            action: 'borrowed', isbn: reservation.isbn, bookTitle: title,
            note: `Pickup confirmed — due ${fmtDate(due)}`
        });
        await store.saveDB(db);
        return send(res, 200, { ok: true, dueDate: due.toISOString() });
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
