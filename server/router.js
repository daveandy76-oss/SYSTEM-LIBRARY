'use strict';
/* =========================================================
   Internal API router

   The whole /api surface is served by ONE Vercel serverless
   function (api/handler.js, reached via the vercel.json /api
   rewrite funnel) because the Hobby plan limits a deployment to
   12 functions. This router maps the path segments to the
   individual handler modules — all requires are static so the
   bundler can trace them.
   ========================================================= */
const { send } = require('./_lib/util');

const ROUTES = {
    'auth/login': { handler: require('./auth/login') },
    'auth/logout': { handler: require('./auth/logout') },
    'auth/me': { handler: require('./auth/me') },

    'books': { handler: require('./books/index') },
    'books/*': { handler: require('./books/[isbn]'), param: 'isbn' },

    'announcements': { handler: require('./announcements/index') },
    'announcements/*': { handler: require('./announcements/[id]'), param: 'id' },

    'student/dashboard': { handler: require('./student/dashboard') },
    'student/borrow': { handler: require('./student/borrow') },
    'student/loans/*': { handler: require('./student/loans/[id]'), param: 'id' },
    'student/reservations/*': { handler: require('./student/reservations/[id]'), param: 'id' },

    'admin/stats': { handler: require('./admin/stats') },
    'admin/transactions': { handler: require('./admin/transactions') },
    'admin/transactions/*': { handler: require('./admin/transactions/[id]'), param: 'id' },
    'admin/logs': { handler: require('./admin/logs') },
    'admin/users': { handler: require('./admin/users') },
    'admin/users/*': { handler: require('./admin/users/[id]'), param: 'id' },
    'admin/issue': { handler: require('./admin/issue') },
    'admin/reset': { handler: require('./admin/reset') },

    'profile': { handler: require('./profile') }
};

/* Turn handler failures into JSON instead of an opaque platform
   500 — storage errors carry an actionable message the UI shows
   in its alert. */
function sendError(res, err) {
    if (res.headersSent) {
        if (!res.writableEnded) { try { res.end(); } catch (e) { /* already done */ } }
        return;
    }
    const message = err && err.message ? err.message : 'Internal server error.';
    send(res, 500, { error: message });
}

/* segments: decoded path parts after /api/ (e.g. ['books','978-0132350884']) */
function dispatch(segments, req, res) {
    const key = segments.join('/');

    let route = ROUTES[key];
    if (!route && segments.length > 1) {
        route = ROUTES[segments.slice(0, -1).join('/') + '/*'];
    }
    if (!route) {
        return send(res, 404, { error: 'API route not found: /api/' + key });
    }

    if (route.param) {
        req.query = req.query || {};
        req.query[route.param] = segments[segments.length - 1];
    }

    try {
        const result = route.handler(req, res);
        if (result && typeof result.then === 'function') {
            return result.catch(err => sendError(res, err));
        }
        return result;
    } catch (err) {
        return sendError(res, err);
    }
}

module.exports = { dispatch, ROUTES };
