'use strict';
/* =========================================================
   The single serverless function for the whole API.

   Vercel's Hobby plan allows max. 12 serverless functions per
   deployment, so every /api/* path is routed through this
   catch-all into server/router.js instead of one function per
   endpoint. URLs and behaviour are unchanged.
   ========================================================= */
const { dispatch } = require('../server/router');

module.exports = async function handler(req, res) {
    const slug = req.query && req.query.slug;

    let segments = [];
    if (Array.isArray(slug)) {
        segments = slug;
    } else if (typeof slug === 'string' && slug.length > 0) {
        segments = [slug];
    }

    return dispatch(segments.map(String), req, res);
};
