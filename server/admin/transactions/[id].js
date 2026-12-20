'use strict';
/* POST /api/admin/transactions/:id — act on a reservation (r…) or loan (b…)
   reservation actions: confirm-reserve | confirm-pickup | cancel
   loan actions:        confirm-return  | renew | remind */
const store = require('../../_lib/store');
const { send, fail, readBody, requireRole, fmtDate, addDays } = require('../../_lib/util');

const FINE_PER_DAY = 20;

module.exports = async function handler(req, res) {
    if (req.method !== 'POST') return fail(res, 405, 'Method not allowed.');
    const session = await requireRole(req, res, 'admin');
    if (!session) return;

    const body = await readBody(req);
    const action = String(body.action || '');
    const id = String(req.query.id || '');

    const db = await store.loadDB();
    const now = new Date();

    const titleOf = isbn => {
        const b = store.getBook(db, isbn);
        return b ? b.title : isbn;
    };
    const nameOf = uid => {
        const u = store.getUser(db, uid);
        return u ? u.name : 'Unknown student';
    };

    /* ---------- Reservations ---------- */
    if (id.startsWith('r')) {
        const reservation = db.reservations.find(r => r.id === id);
        if (!reservation) return fail(res, 404, 'Reservation not found.');
        const title = titleOf(reservation.isbn);
        const studentName = nameOf(reservation.studentId);

        if (action === 'confirm-reserve') {
            if (reservation.status !== 'requested') return fail(res, 400, 'Reservation is already confirmed.');
            reservation.status = 'ready';
            store.addLog(db, {
                studentId: reservation.studentId, studentName,
                action: 'reserved', isbn: reservation.isbn, bookTitle: title,
                note: 'Reservation confirmed by admin — ready for pickup'
            });
            await store.saveDB(db);
            return send(res, 200, { ok: true, status: 'ready' });
        }

        if (action === 'confirm-pickup') {
            if (reservation.status !== 'ready') return fail(res, 400, 'Reservation is not ready for pickup.');
            const due = addDays(now, 14);
            db.borrowings.push({
                id: store.nextId(db, 'b'),
                studentId: reservation.studentId,
                isbn: reservation.isbn,
                borrowedOn: now.toISOString(),
                dueDate: due.toISOString(),
                renewCount: 0,
                status: 'active',
                returnedOn: null,
                overdueLogged: false
            });
            db.reservations = db.reservations.filter(r => r.id !== id);
            store.addLog(db, {
                studentId: reservation.studentId, studentName,
                action: 'borrowed', isbn: reservation.isbn, bookTitle: title,
                note: `Pickup confirmed by admin — due ${fmtDate(due)}`
            });
            await store.saveDB(db);
            return send(res, 200, { ok: true });
        }

        if (action === 'cancel') {
            db.reservations = db.reservations.filter(r => r.id !== id);
            store.addLog(db, {
                studentId: reservation.studentId, studentName,
                action: 'reserved', isbn: reservation.isbn, bookTitle: title,
                note: 'Reservation cancelled by admin'
            });
            await store.saveDB(db);
            return send(res, 200, { ok: true });
        }

        return fail(res, 400, 'Unknown action.');
    }

    /* ---------- Loans ---------- */
    if (id.startsWith('b')) {
        const loan = db.borrowings.find(b => b.id === id);
        if (!loan) return fail(res, 404, 'Loan not found.');
        const title = titleOf(loan.isbn);
        const studentName = nameOf(loan.studentId);
        const user = store.getUser(db, loan.studentId);

        if (action === 'confirm-return') {
            if (loan.status === 'returned') return fail(res, 400, 'This book is already returned.');

            const wasOverdue = store.isOverdue(loan, now);
            let fineApplied = 0;
            if (wasOverdue) {
                fineApplied = store.overdueDays(loan, now) * FINE_PER_DAY;
                if (user) user.fine = (user.fine || 0) + fineApplied;
            }

            loan.status = 'returned';
            loan.returnedOn = now.toISOString();

            store.addLog(db, {
                studentId: loan.studentId, studentName,
                action: 'returned', isbn: loan.isbn, bookTitle: title,
                note: wasOverdue
                    ? `Returned ${store.overdueDays(loan, now)} day(s) late — fine ₱${fineApplied} applied`
                    : 'Return confirmed by admin'
            });

            if (fineApplied > 0) {
                store.addLog(db, {
                    studentId: loan.studentId, studentName,
                    action: 'fine', isbn: loan.isbn, bookTitle: title,
                    note: `Fine of ₱${fineApplied} charged for late return`
                });
            }

            // A returned copy goes to the next student in the waitlist.
            const next = db.reservations
                .filter(r => r.isbn === loan.isbn && r.status === 'requested')
                .sort((a, b) => new Date(a.reservedOn) - new Date(b.reservedOn))[0];
            if (next) {
                next.status = 'ready';
                store.addLog(db, {
                    studentId: next.studentId, studentName: nameOf(next.studentId),
                    action: 'reserved', isbn: next.isbn, bookTitle: title,
                    note: 'Copy returned — ready for pickup'
                });
            }

            await store.saveDB(db);
            return send(res, 200, { ok: true, fineApplied });
        }

        if (action === 'renew') {
            if (loan.status !== 'active') return fail(res, 400, 'Only active loans can be renewed.');
            const base = new Date(loan.dueDate) > now ? new Date(loan.dueDate) : now;
            loan.dueDate = addDays(base, 14).toISOString();
            loan.renewCount = (loan.renewCount || 0) + 1;
            store.addLog(db, {
                studentId: loan.studentId, studentName,
                action: 'renewed', isbn: loan.isbn, bookTitle: title,
                note: `Renewed (x${loan.renewCount}) by admin — new due date ${fmtDate(loan.dueDate)}`
            });
            await store.saveDB(db);
            return send(res, 200, { ok: true, dueDate: fmtDate(loan.dueDate) });
        }

        if (action === 'remind') {
            store.addLog(db, {
                studentId: loan.studentId, studentName,
                action: 'reminder', isbn: loan.isbn, bookTitle: title,
                note: 'Overdue reminder sent to student'
            });
            await store.saveDB(db);
            return send(res, 200, { ok: true });
        }

        return fail(res, 400, 'Unknown action.');
    }

    return fail(res, 400, 'Invalid transaction id.');
};
