'use strict';
/* GET /api/auth/me — current session */
const { send, getSession } = require('../_lib/util');

module.exports = async function handler(req, res) {
    const session = await getSession(req);
    if (!session) return send(res, 200, { role: null });
    return send(res, 200, {
        role: session.role,
        user: {
            id: session.userId,
            name: session.name,
            email: session.email || null
        }
    });
};
