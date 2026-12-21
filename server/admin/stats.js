'use strict';
/* GET /api/admin/stats — dashboard overview numbers (all live) */
const store = require('../_lib/store');
const { send, fail, requireRole, fmtDateTime } = require('../_lib/util');

module.exports = async function handler(req, res) {
    if (req.method !== 'GET') return fail(res, 405, 'Method not allowed.');
    const session = await requireRole(req, res, 'admin');
    if (!session) return;

    const db = await store.loadDB();
    if (store.sweepOverdue(db)) await store.saveDBQuiet(db);

    const now = new Date();
    const activeLoans = db.borrowings.filter(b => b.status === 'active');
    const overdue = activeLoans.filter(b => store.isOverdue(b, now));

    const stats = {
        totalTitles: db.books.length,
        totalCopies: db.books.reduce((sum, b) => sum + (b.total || 0), 0),
        copiesOut: db.books.reduce((sum, b) => sum + store.copiesOut(db, b.isbn), 0),
        totalMembers: db.users.length,
        activeMembers: db.users.filter(u => u.status === 'active').length,
        suspendedMembers: db.users.filter(u => u.status === 'suspended').length,
        overdueCount: overdue.length,
        activeLoanCount: activeLoans.length,
        pendingReturns: db.borrowings.filter(b => b.status === 'pending_return').length,
        pendingReservations: db.reservations.filter(r => r.status === 'requested').length,
        readyReservations: db.reservations.filter(r => r.status === 'ready').length,
        finesOutstanding: db.users.reduce((sum, u) => sum + (u.fine || 0), 0),
        announcementCount: db.announcements.length
    };

    // Recent activity for the dashboard table (Student / Book / Action / Date / Status)
    const pillFor = action => ({
        borrowed: 'pill-active',
        renewed: 'pill-renewed',
        returned: 'pill-completed',
        reserved: 'pill-pending',
        overdue: 'pill-overdue',
        fine: 'pill-completed',
        reminder: 'pill-pending',
        announcement: 'pill-completed',
        catalog: 'pill-completed',
        account: 'pill-completed'
    }[action] || 'pill-completed');

    const labelFor = action => ({
        borrowed: 'Borrowed', renewed: 'Renewed', returned: 'Returned',
        reserved: 'Reserved', overdue: 'Overdue', fine: 'Fine',
        reminder: 'Reminder', announcement: 'Announcement',
        catalog: 'Catalog', account: 'Account'
    }[action] || action);

    const recentActivity = db.logs.slice(0, 6).map(log => ({
        student: log.studentName,
        book: log.bookTitle,
        action: labelFor(log.action),
        pill: pillFor(log.action),
        date: fmtDateTime(log.ts),
        note: log.note
    }));

    return send(res, 200, { stats, recentActivity });
};
