'use strict';
/* POST /api/student/loans/:id
   actions: renew | request-return | cancel-return */
const store = require('../../_lib/store');
const { send, fail, readBody, requireRole, fmtDate, addDays } = require('../../_lib/util');

module.exports = async function handler(req, res) {
    if (req.method !== 'POST') return fail(res, 405, 'Method not allowed.');

    const session = await requireRole(req, res, 'student');
    if (!session) return;

    const body = await readBody(req);
    const action = String(body.action || '');
    const days = Math.min(7, Math.max(1, parseInt(body.days, 10) || 7));

    const db = await store.loadDB();
    const loan = db.borrowings.find(b => b.id === String(req.query.id));
    if (!loan || loan.studentId !== session.userId) return fail(res, 404, 'Loan not found.');
    const book = store.getBook(db, loan.isbn);
    const title = book ? book.title : loan.isbn;

    if (action === 'renew') {
        if (loan.status !== 'active') return fail(res, 400, 'Only active loans can be renewed.');
        if ((loan.renewCount || 0) >= 3) return fail(res, 400, 'Maximum of 3 renewals reached for this book.');
        const base = new Date(loan.dueDate) > new Date() ? new Date(loan.dueDate) : new Date();
        loan.dueDate = addDays(base, days).toISOString();
        loan.renewCount = (loan.renewCount || 0) + 1;
        store.addLog(db, {
            studentId: session.userId, studentName: session.name,
            action: 'renewed', isbn: loan.isbn, bookTitle: title,
            note: `Renewed (x${loan.renewCount}) — new due date ${fmtDate(loan.dueDate)}`
        });
        await store.saveDB(db);
        return send(res, 200, { ok: true, dueDate: loan.dueDate, dueDateText: fmtDate(loan.dueDate), renewCount: loan.renewCount });
    }

    if (action === 'request-return') {
        if (loan.status !== 'active') return fail(res, 400, 'This loan is not active.');
        loan.status = 'pending_return';
        store.addLog(db, {
            studentId: session.userId, studentName: session.name,
            action: 'returned', isbn: loan.isbn, bookTitle: title,
            note: 'Return requested — awaiting front desk confirmation'
        });
        await store.saveDB(db);
        return send(res, 200, { ok: true, status: loan.status });
    }

    if (action === 'cancel-return') {
        if (loan.status !== 'pending_return') return fail(res, 400, 'No pending return for this book.');
        loan.status = 'active';
        store.addLog(db, {
            studentId: session.userId, studentName: session.name,
            action: 'borrowed', isbn: loan.isbn, bookTitle: title,
            note: 'Return request cancelled — book still on loan'
        });
        await store.saveDB(db);
        return send(res, 200, { ok: true, status: loan.status });
    }

    return fail(res, 400, 'Unknown action.');
};
