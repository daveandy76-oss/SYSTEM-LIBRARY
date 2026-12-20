'use strict';
/* POST /api/auth/logout */
const store = require('../_lib/store');
const { send, parseCookies, clearSessionCookie, SESSION_COOKIE } = require('../_lib/util');

module.exports = async function handler(req, res) {
    const token = parseCookies(req)[SESSION_COOKIE];
    if (token) await store.destroySession(token);
    return send(res, 200, { ok: true }, { 'Set-Cookie': clearSessionCookie() });
};
