'use strict';
/* GET  /api/books — full catalog with live copy counters
   POST /api/books — admin: add a new title */
const store = require('../_lib/store');
const { send, fail, readBody, getSession, fmtDate } = require('../_lib/util');

const GENRE_CATEGORY = {
    'Technology': 'tech',
    'Business': 'busin',
    'Arts & Design': 'arts',
    'General Education': 'general',
    'Law': 'law',
    'Literature': 'lit',
    'Filipino': 'fil',
    'Psychology & Philosophy': 'psy',
    'Education': 'edu',
    'Tourism': 'busin',
    'Mathematics': 'general',
    'Logic': 'general'
};

module.exports = async function handler(req, res) {
    if (req.method === 'GET') {
        const session = await getSession(req);
        const studentId = session && session.role === 'student' ? session.userId : null;
        const db = await store.loadDB();
        const books = db.books.map(b => store.decorateBook(db, b, studentId));
        return send(res, 200, { books });
    }

    if (req.method === 'POST') {
        const session = await getSession(req);
        if (!session || session.role !== 'admin') return fail(res, 403, 'Admin access required.');

        const body = await readBody(req);
        const title = String(body.title || '').trim();
        const author = String(body.author || '').trim();
        const genre = String(body.genre || 'Technology').trim();
        const isbn = String(body.isbn || '').trim();
        const description = String(body.description || '').trim();
        const year = parseInt(body.year, 10) || 0;
        const pages = parseInt(body.pages, 10) || 0;
        const language = String(body.language || 'English').trim() || 'English';
        const total = Math.max(1, parseInt(body.total, 10) || 1);
        const image = String(body.image || '').trim() || '/assets/book-placeholder.jpg';

        if (!title || !author || !isbn || !description || !year || !pages) {
            return fail(res, 400, 'Please fill in all fields, including year, pages, and description.');
        }

        const db = await store.loadDB();
        if (store.getBook(db, isbn)) {
            return fail(res, 409, 'A book with this ISBN already exists.');
        }

        const book = {
            isbn, title, author, genre, category: GENRE_CATEGORY[genre] || 'general',
            year, publisher: String(body.publisher || '').trim() || '—',
            pages, language, image,
            description, total
        };
        db.books.push(book);
        store.addLog(db, {
            action: 'catalog', bookTitle: title, isbn,
            note: `Added to catalog (${total} cop${total > 1 ? 'ies' : 'y'})`
        });
        await store.saveDB(db);

        return send(res, 201, { book: store.decorateBook(db, book, null) });
    }

    return fail(res, 405, 'Method not allowed.');
};
