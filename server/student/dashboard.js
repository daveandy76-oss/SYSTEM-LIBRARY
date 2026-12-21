'use strict';
/* GET /api/student/dashboard — everything the signed-in student sees:
   borrowings, pending returns, reservations, stats and activity log. */
const store = require('../_lib/store');
const { send, fail, requireRole, fmtDate } = require('../_lib/util');

module.exports = async function handler(req, res) {
    if (req.method !== 'GET') return fail(res, 405, 'Method not allowed.');

    const session = await requireRole(req, res, 'student');
    if (!session) return;

    const db = await store.loadDB();
    if (store.sweepOverdue(db)) await store.saveDBQuiet(db);

    const user = store.getUser(db, session.userId);
    if (!user) return fail(res, 404, 'Account not found.');

    const withBook = entry => {
        const book = store.getBook(db, entry.isbn);
        return Object.assign({}, entry, {
            book: book ? store.decorateBook(db, book, null) : null,
            overdue: store.isOverdue(entry),
            overdueDays: store.isOverdue(entry) ? store.overdueDays(entry) : 0,
            dueDateText: fmtDate(entry.dueDate)
        });
    };

    const borrowings = db.borrowings
        .filter(b => b.studentId === user.id && b.status === 'active')
        .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
        .map(withBook);

    const returning = db.borrowings
        .filter(b => b.studentId === user.id && b.status === 'pending_return')
        .map(withBook);

    const reservations = db.reservations
        .filter(r => r.studentId === user.id)
        .sort((a, b) => new Date(a.reservedOn) - new Date(b.reservedOn))
        .map(r => Object.assign({}, r, {
            book: store.getBook(db, r.isbn) || null,
            queuePosition: store.queuePositionOf(db, r),
            reservedOnText: fmtDate(r.reservedOn)
        }));

    const allMyLoans = db.borrowings.filter(b => b.studentId === user.id);
    const activity = db.logs
        .filter(l => l.studentId === user.id)
        .sort((a, b) => new Date(b.ts) - new Date(a.ts));

    const stats = {
        borrowedTotal: allMyLoans.length,                 // all-time (incl. returned)
        activeBorrows: borrowings.length,
        pendingReturns: returning.length,
        reservationsActive: reservations.length,
        overdueCount: borrowings.filter(b => b.overdue).length,
        fine: user.fine || 0,
        returnedTotal: allMyLoans.filter(b => b.status === 'returned').length
    };

    return send(res, 200, {
        user: {
            id: user.id, studentNo: user.studentNo, name: user.name,
            email: user.email, course: user.course, contact: user.contact,
            status: user.status, fine: user.fine || 0
        },
        borrowings, returning, reservations, stats, activity
    });
};
