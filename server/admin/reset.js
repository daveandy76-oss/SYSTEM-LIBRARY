'use strict';
/* POST /api/admin/reset — wipe all activity and restore the fresh demo seed.
   Admin-only: rebuilds books/students/announcements from the seed and
   clears borrowings, reservations and logs (everything a test session
   dirties). saveDB throws the actionable NO_DB_MESSAGE on read-only
   deployments instead of faking success. */
const store = require('../_lib/store');
const { buildSeed } = require('../_lib/seed');
const { send, fail, requireRole } = require('../_lib/util');

module.exports = async function handler(req, res) {
    if (req.method !== 'POST') return fail(res, 405, 'Method not allowed.');
    const session = await requireRole(req, res, 'admin');
    if (!session) return;

    const fresh = buildSeed();
    await store.saveDB(fresh);

    return send(res, 200, {
        ok: true,
        books: fresh.books.length,
        students: fresh.users.length,
        announcements: fresh.announcements.length,
        loans: fresh.borrowings.length,
        reservations: fresh.reservations.length,
        logs: fresh.logs.length
    });
};
