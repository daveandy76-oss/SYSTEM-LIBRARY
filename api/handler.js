'use strict';
/* =========================================================
   The single serverless function for the whole API.

   Two platform constraints shape this design:
   1. Vercel's Hobby plan allows max. 12 functions per deployment,
      so everything lives in ONE function.
   2. Vercel's zero-config api/ router treats bracket segments as
      SINGLE path segments — a root-level api/[...slug].js never
      receives multi-segment paths like /api/auth/login (they hit
      the platform 404 page instead).

   Therefore vercel.json rewrites every /api/* request to this
   literal file, forwarding the original path as ?path=…
   (rewrites to a real file re-enter routing and stop there, so
   there is no loop). server/router.js then dispatches to the
   individual handler modules.
   ========================================================= */
const { dispatch } = require('../server/router');

module.exports = async function handler(req, res) {
    const raw = req.query && req.query.path;
    const value = Array.isArray(raw) ? raw[0] : raw;

    const segments = String(value === undefined || value === null ? '' : value)
        .replace(/^\/+/, '')
        .split('/')
        .filter(Boolean);

    return dispatch(segments, req, res);
};
