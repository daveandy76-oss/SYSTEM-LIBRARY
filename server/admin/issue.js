'use strict';
/* POST /api/admin/issue — admin manually issues a book to a student */
const store = require('../_lib/store');
const { send, fail, readBody, requireRole, fmtDate, addDays } = require('../_lib/util');

module.exports = async function handler(req, res) {
    if (req.method !== 'POST') return fail(res, 405, 'Method not allowed.');
    const session = await requireRole(req, res, 'admin');
    if (!session) return;

    const body = await readBody(req);
    const studentId = String(body.studentId || '');
    const isbn = String(body.isbn || '');
    const days = Math.min(60, Math.max(1, parseInt(body.days, 10) || 14));

    const db = await store.loadDB();
    const student = store.getUser(db, studentId);
    const book = store.getBook(db, isbn);

    if (!student || !book) return fail(res, 404, 'Student or book not found.');
    if (student.status !== 'active') return fail(res, 400, 'This student account is suspended.');
    if (store.availableOf(db, book) <= 0) return fail(res, 409, 'No copies available to issue.');
    if (db.borrowings.some(b => b.studentId === studentId && b.isbn === isbn && b.status !== 'returned')) {
        return fail(res, 409, 'This student already has that book.');
    }

    const due = addDays(new Date(), days);
    db.borrowings.push({
        id: store.nextId(db, 'b'),
        studentId, isbn,
        borrowedOn: new Date().toISOString(),
        dueDate: due.toISOString(),
        renewCount: 0,
        status: 'active',
        returnedOn: null,
        overdueLogged: false
    });

    store.addLog(db, {
        studentId, studentName: student.name,
        action: 'borrowed', isbn, bookTitle: book.title,
        note: `Issued by admin — due ${fmtDate(due)}`
    });
    await store.saveDB(db);

    return send(res, 201, { ok: true, dueDate: due.toISOString(), dueDateText: fmtDate(due) });
};
