'use strict';
/* GET /api/admin/logs — every recorded action, newest first */
const store = require('../_lib/store');
const { send, fail, requireRole } = require('../_lib/util');

module.exports = async function handler(req, res) {
    if (req.method !== 'GET') return fail(res, 405, 'Method not allowed.');
    const session = await requireRole(req, res, 'admin');
    if (!session) return;

    const db = await store.loadDB();
    if (store.sweepOverdue(db)) await store.saveDBQuiet(db);

    const logs = db.logs.slice().sort((a, b) => new Date(b.ts) - new Date(a.ts));
    return send(res, 200, { logs });
};
