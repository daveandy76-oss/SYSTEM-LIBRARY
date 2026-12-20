'use strict';
/* GET    /api/books/:isbn — one book with live counters
   PUT    /api/books/:isbn — admin: edit (copy counter recalculated)
   DELETE /api/books/:isbn — admin: remove */
const store = require('../_lib/store');
const { send, fail, readBody, getSession } = require('../_lib/util');

module.exports = async function handler(req, res) {
    const isbn = decodeURIComponent(String(req.query.isbn || ''));
    const session = await getSession(req);
    const studentId = session && session.role === 'student' ? session.userId : null;

    if (req.method === 'GET') {
        const db = await store.loadDB();
        const book = store.getBook(db, isbn);
        if (!book) return fail(res, 404, 'Book not found.');
        const related = db.books
            .filter(b => b.genre === book.genre && b.isbn !== book.isbn)
            .slice(0, 4)
            .map(b => store.decorateBook(db, b, studentId));
        return send(res, 200, { book: store.decorateBook(db, book, studentId), related });
    }

    if (req.method === 'PUT' || req.method === 'DELETE') {
        if (!session || session.role !== 'admin') return fail(res, 403, 'Admin access required.');
        const db = await store.loadDB();
        const book = store.getBook(db, isbn);
        if (!book) return fail(res, 404, 'Book not found.');

        if (req.method === 'DELETE') {
            db.books = db.books.filter(b => b.isbn !== isbn);
            db.borrowings = db.borrowings.filter(b => b.isbn !== isbn);
            db.reservations = db.reservations.filter(r => r.isbn !== isbn);
            store.addLog(db, { action: 'catalog', bookTitle: book.title, isbn, note: 'Removed from catalog' });
            await store.saveDB(db);
            return send(res, 200, { ok: true });
        }

        const body = await readBody(req);
        if (body.author !== undefined) book.author = String(body.author).trim() || book.author;
        if (body.genre !== undefined) book.genre = String(body.genre).trim() || book.genre;
        if (body.year !== undefined) book.year = parseInt(body.year, 10) || book.year;
        if (body.pages !== undefined) book.pages = parseInt(body.pages, 10) || book.pages;
        if (body.language !== undefined) book.language = String(body.language).trim() || book.language;
        if (body.description !== undefined) book.description = String(body.description).trim();
        if (body.title !== undefined) book.title = String(body.title).trim() || book.title;
        if (body.image !== undefined) book.image = String(body.image).trim();
        if (body.total !== undefined) {
            const total = Math.max(0, parseInt(body.total, 10) || 0);
            const out = store.copiesOut(db, isbn);
            book.total = Math.max(total, out); // can't go below what's already out
        }

        store.addLog(db, { action: 'catalog', bookTitle: book.title, isbn, note: 'Catalog entry updated' });
        await store.saveDB(db);
        return send(res, 200, { book: store.decorateBook(db, book, null) });
    }

    return fail(res, 405, 'Method not allowed.');
};
