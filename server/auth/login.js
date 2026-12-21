'use strict';
/* POST /api/auth/login  — demo login (student or admin) */
const store = require('../_lib/store');
const { send, fail, readBody, sessionCookie, prettyNameFromEmail } = require('../_lib/util');

const STUDENT_DOMAIN = '@baliuag.sti.edu.ph';
const ADMIN_EMAIL = (process.env.LIBRARY_ADMIN_EMAIL || 'library.admin@sti.edu.ph').toLowerCase();
const ADMIN_PASSWORD = process.env.LIBRARY_ADMIN_PASSWORD || 'admin123';

module.exports = async function handler(req, res) {
    if (req.method !== 'POST') return fail(res, 405, 'Method not allowed.');

    const body = await readBody(req);
    const role = String(body.role || '').toLowerCase();
    const emailInput = String(body.email || '').trim();
    const password = String(body.password || '');

    if (!emailInput) return fail(res, 400, 'Email is required.');

    if (role === 'admin') {
        const email = emailInput.includes('@') ? emailInput : emailInput + '@sti.edu.ph';
        if (email.toLowerCase() !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
            return fail(res, 401, 'Invalid staff credentials.');
        }
        const token = await store.createSession({
            role: 'admin', userId: 'admin-1', name: 'Library Admin', email
        });
        return send(res, 200, { role: 'admin', user: { name: 'Library Admin', email } },
            { 'Set-Cookie': sessionCookie(token) });
    }

    if (role === 'student') {
        const email = (emailInput.includes('@') ? emailInput : emailInput + STUDENT_DOMAIN).toLowerCase();
        const db = await store.loadDB();
        let user = db.users.find(u => u.email.toLowerCase() === email);

        if (!user) {
            // Demo mode: the first sign-in for an email creates the account.
            user = {
                id: store.nextId(db, 'u'),
                // Student number format: 02000 + 6 random digits
                studentNo: '02000' + String(Math.floor(Math.random() * 1000000)).padStart(6, '0'),
                name: String(body.name || '').trim() || prettyNameFromEmail(email.split('@')[0]),
                email,
                course: 'BS Information Technology',
                contact: '',
                fine: 0,
                status: 'active',
                notes: []
            };
            db.users.push(user);
            store.addLog(db, {
                studentId: user.id, studentName: user.name, action: 'account',
                note: 'New student account registered'
            });
            await store.saveDB(db);
        }

        if (user.status === 'suspended') {
            return fail(res, 403, 'This account has been suspended. Please contact the library.');
        }

        const token = await store.createSession({
            role: 'student', userId: user.id, name: user.name, email: user.email
        });
        return send(res, 200, { role: 'student', user: { id: user.id, name: user.name, email: user.email } },
            { 'Set-Cookie': sessionCookie(token) });
    }

    return fail(res, 400, 'Unknown role.');
};
