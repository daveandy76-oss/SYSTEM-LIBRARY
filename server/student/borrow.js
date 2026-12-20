'use strict';
/* POST /api/student/borrow — { isbn, action: 'borrow' | 'reserve', days } */
const store = require('../_lib/store');
const { send, fail, readBody, requireRole, fmtDate, addDays } = require('../_lib/util');

module.exports = async function handler(req, res) {
    if (req.method !== 'POST') return fail(res, 405, 'Method not allowed.');

    const session = await requireRole(req, res, 'student');
    if (!session) return;

    const body = await readBody(req);
    const isbn = String(body.isbn || '').trim();
    const action = String(body.action || 'borrow');
    const days = Math.min(30, Math.max(1, parseInt(body.days, 10) || 14));

    const db = await store.loadDB();
    const user = store.getUser(db, session.userId);
    if (!user) return fail(res, 404, 'Account not found.');
    if (user.status === 'suspended') return fail(res, 403, 'Your account is suspended. Please contact the library.');

    const book = store.getBook(db, isbn);
    if (!book) return fail(res, 404, 'Book not found.');

    const alreadyLoan = db.borrowings.some(b =>
        b.studentId === user.id && b.isbn === isbn && b.status !== 'returned');
    const alreadyReserved = db.reservations.some(r => r.studentId === user.id && r.isbn === isbn);

    if (action === 'borrow') {
        if (alreadyLoan) return fail(res, 409, 'You already have this book.');
        if (alreadyReserved) return fail(res, 409, 'You already have a reservation for this book.');
        if (store.availableOf(db, book) <= 0) return fail(res, 409, 'No copies available right now.');

        const due = addDays(new Date(), days);
        db.borrowings.push({
            id: store.nextId(db, 'b'),
            studentId: user.id,
            isbn,
            borrowedOn: new Date().toISOString(),
            dueDate: due.toISOString(),
            renewCount: 0,
            status: 'active',
            returnedOn: null,
            overdueLogged: false
        });
        store.addLog(db, {
            studentId: user.id, studentName: user.name,
            action: 'borrowed', isbn, bookTitle: book.title,
            note: `Due ${fmtDate(due)}`
        });
        await store.saveDB(db);
        return send(res, 201, { ok: true, dueDate: due.toISOString(), dueDateText: fmtDate(due) });
    }

    if (action === 'reserve') {
        if (alreadyLoan) return fail(res, 409, 'You already have this book.');
        if (alreadyReserved) return fail(res, 409, 'You already have a reservation for this book.');

        const reservation = {
            id: store.nextId(db, 'r'),
            studentId: user.id,
            isbn,
            status: 'requested',
            reservedOn: new Date().toISOString()
        };
        db.reservations.push(reservation);
        store.addLog(db, {
            studentId: user.id, studentName: user.name,
            action: 'reserved', isbn, bookTitle: book.title,
            note: store.availableOf(db, book) > 0
                ? 'Reservation placed — awaiting admin confirmation'
                : 'Waitlist request submitted'
        });
        await store.saveDB(db);
        return send(res, 201, {
            ok: true,
            reservation: Object.assign({}, reservation, {
                queuePosition: store.queuePositionOf(db, reservation)
            })
        });
    }

    return fail(res, 400, 'Unknown action.');
};
