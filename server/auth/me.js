'use strict';
/* GET /api/auth/me — current session */
const store = require('../_lib/store');
const { send, getSession } = require('../_lib/util');

module.exports = async function handler(req, res) {
    const session = await getSession(req);
    if (!session) return send(res, 200, { role: null });

    // A student session must still match a live account: this signs
    // out stale cookies after a database reset and locks out accounts
    // suspended mid-session. (The admin account is env-based, not
    // stored in the database, so it skips this check.)
    if (session.role === 'student') {
        const db = await store.loadDB();
        const user = db.users.find(u => u.id === session.userId);
        if (!user || user.status === 'suspended') {
            return send(res, 200, { role: null });
        }
        return send(res, 200, {
            role: 'student',
            user: { id: user.id, name: user.name, email: user.email }
        });
    }

    return send(res, 200, {
        role: session.role,
        user: {
            id: session.userId,
            name: session.name,
            email: session.email || null
        }
    });
};
