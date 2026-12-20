'use strict';
/* Derives the admin "Borrowing & Returns" table from the raw
   reservations + borrowings so one source of truth feeds both
   the student pages and the admin panel. */
const store = require('./store');
const { fmtDate } = require('./util');

const STATUS_META = {
    pending_reserve: { label: 'Pending Reserve', pill: 'pill-pending' },
    pending_pickup: { label: 'Pending Pickup', pill: 'pill-pending' },
    active: { label: 'Borrowed', pill: 'pill-active' },
    pending_return: { label: 'Pending Return', pill: 'pill-pending' },
    overdue: { label: 'Overdue', pill: 'pill-overdue' },
    renewed: { label: 'Renewed', pill: 'pill-renewed' },
    returned: { label: 'Returned', pill: 'pill-completed' }
};

function loanStatus(db, loan, now) {
    if (loan.status === 'returned') return 'returned';
    if (loan.status === 'pending_return') return 'pending_return';
    if (store.isOverdue(loan, now)) return 'overdue';
    if ((loan.renewCount || 0) > 0) return 'renewed';
    return 'active';
}

function buildTransactions(db) {
    const now = new Date();
    const nameOf = id => {
        const u = store.getUser(db, id);
        return u ? u.name : 'Unknown student';
    };
    const titleOf = isbn => {
        const b = store.getBook(db, isbn);
        return b ? b.title : isbn;
    };

    const reservations = db.reservations.map(r => ({
        id: r.id,
        type: 'reservation',
        studentId: r.studentId,
        student: nameOf(r.studentId),
        book: titleOf(r.isbn),
        isbn: r.isbn,
        borrowDate: '—',
        dueDate: '—',
        reservedOn: r.reservedOn,
        reservedOnText: fmtDate(r.reservedOn),
        status: r.status === 'ready' ? 'pending_pickup' : 'pending_reserve',
        renewCount: 0,
        overdueDays: 0,
        sortTs: new Date(r.reservedOn).getTime()
    }));

    const loans = db.borrowings.map(l => {
        const overdue = l.status === 'active' && store.isOverdue(l, now);
        return {
            id: l.id,
            type: 'loan',
            studentId: l.studentId,
            student: nameOf(l.studentId),
            book: titleOf(l.isbn),
            isbn: l.isbn,
            borrowDate: fmtDate(l.borrowedOn),
            dueDate: fmtDate(l.dueDate),
            borrowedOn: l.borrowedOn,
            dueIso: l.dueDate,
            status: loanStatus(db, l, now),
            renewCount: l.renewCount || 0,
            overdueDays: overdue ? store.overdueDays(l, now) : 0,
            returnedOn: l.returnedOn || null,
            sortTs: new Date(l.returnedOn || l.borrowedOn).getTime()
        };
    });

    return reservations.concat(loans).sort((a, b) => b.sortTs - a.sortTs);
}

module.exports = { buildTransactions, loanStatus, STATUS_META };
