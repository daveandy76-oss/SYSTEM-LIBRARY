'use strict';
/* GET /api/admin/transactions — the full Borrowing & Returns table */
const store = require('../_lib/store');
const { buildTransactions } = require('../_lib/derive');
const { send, fail, requireRole } = require('../_lib/util');

module.exports = async function handler(req, res) {
    if (req.method !== 'GET') return fail(res, 405, 'Method not allowed.');
    const session = await requireRole(req, res, 'admin');
    if (!session) return;

    const db = await store.loadDB();
    if (store.sweepOverdue(db)) await store.saveDBQuiet(db);

    return send(res, 200, { transactions: buildTransactions(db) });
};
