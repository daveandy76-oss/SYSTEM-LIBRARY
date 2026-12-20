/* =========================================================
   Local development server — mirrors how Vercel serves the
   project: static pages from the repo root + /api/* handled
   by the same serverless functions.

   Run with:  npm run dev     (then open http://localhost:3000)
   ========================================================= */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.PORT) || 3000;

const MIME = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.mjs': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.avif': 'image/avif',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.txt': 'text/plain; charset=utf-8',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.mp3': 'audio/mpeg',
    '.wav': 'audio/wav'
};

/* ---- legacy path rewrites (kept in sync with vercel.json) ---- */
let rewrites = [];
try {
    const vercelConfig = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));
    rewrites = Array.isArray(vercelConfig.rewrites) ? vercelConfig.rewrites : [];
} catch (e) { /* vercel.json may not exist yet */ }

function applyRewrite(pathname) {
    for (const rule of rewrites) {
        if (rule && rule.source === pathname) return rule.destination;
    }
    return null;
}

/* ---- API dispatch (same file layout Vercel uses) ---- */
function findApiHandler(relSegments) {
    const tryFiles = [];

    if (relSegments.length > 0) {
        tryFiles.push(path.join(ROOT, 'api', ...relSegments) + '.js');
        tryFiles.push(path.join(ROOT, 'api', ...relSegments, 'index.js'));
        if (relSegments.length > 1) {
            const dir = path.join(ROOT, 'api', ...relSegments.slice(0, -1));
            tryFiles.push(dir); // marker: look for [param].js inside
        } else {
            tryFiles.push(path.join(ROOT, 'api')); // marker: look for [param].js at api root
        }
    }

    for (const candidate of tryFiles) {
        if (candidate.endsWith('.js') && fs.existsSync(candidate)) return candidate;
        if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) {
            const dynamic = fs.readdirSync(candidate).find(f => /^\[.+\]\.js$/.test(f));
            if (dynamic) return path.join(candidate, dynamic);
        }
    }
    return null;
}

function readBody(req) {
    return new Promise((resolve, reject) => {
        const chunks = [];
        req.on('data', c => chunks.push(c));
        req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
        req.on('error', reject);
    });
}

async function handleApi(req, res, pathname, search) {
    const rel = pathname.replace(/^\/api\/?/, '');
    const segments = rel.split('/').filter(Boolean).map(s => decodeURIComponent(s));

    const handlerFile = findApiHandler(segments);
    if (!handlerFile) {
        res.statusCode = 404;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ error: 'API route not found: ' + pathname }));
        return;
    }

    // Attach query + parsed body the way Vercel does, including
    // dynamic path params from [param].js route files.
    req.query = Object.fromEntries(new URLSearchParams(search));
    const handlerName = path.basename(handlerFile);
    const dynamicMatch = handlerName.match(/^\[(.+)\]\.js$/);
    if (dynamicMatch && segments.length > 0) {
        req.query[dynamicMatch[1]] = segments[segments.length - 1];
    }
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
        const raw = await readBody(req);
        try {
            req.body = raw ? JSON.parse(raw) : {};
        } catch (e) {
            req.body = {};
        }
    }

    const mod = await import(pathToFileURL(handlerFile).href + `?t=${Date.now()}`);
    try {
        await mod.default(req, res);
    } catch (err) {
        console.error('[api error]', handlerFile, err);
        if (!res.headersSent) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify({ error: 'Internal server error' }));
        }
    }
}

/* ---- static files ---- */
function serveStatic(res, filePath) {
    const resolved = path.resolve(filePath);
    if (!resolved.startsWith(ROOT + path.sep) && resolved !== ROOT) {
        res.statusCode = 403;
        res.end('Forbidden');
        return;
    }
    if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
        res.statusCode = 404;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end('<h1>404 — Not Found</h1><p><a href="/">Back to the library home</a></p>');
        return;
    }
    const ext = path.extname(resolved).toLowerCase();
    res.statusCode = 200;
    res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream');
    res.setHeader('Cache-Control', 'no-store');
    fs.createReadStream(resolved).pipe(res);
}

const server = http.createServer(async (req, res) => {
    try {
        const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
        let pathname = decodeURIComponent(url.pathname);

        if (pathname === '/api' || pathname.startsWith('/api/')) {
            await handleApi(req, res, pathname, url.search);
            return;
        }

        // directory index
        if (pathname.endsWith('/')) pathname += 'index.html';

        let target = path.join(ROOT, pathname);
        if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
            target = path.join(target, 'index.html');
        }

        if (!fs.existsSync(target)) {
            const rewritten = applyRewrite(pathname);
            if (rewritten) {
                target = path.join(ROOT, rewritten);
                if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
                    target = path.join(target, 'index.html');
                }
            }
        }

        serveStatic(res, target);
    } catch (err) {
        console.error(err);
        res.statusCode = 500;
        res.end('Server error');
    }
});

server.listen(PORT, '0.0.0.0', () => {
    console.log(`STI Library dev server → http://localhost:${PORT}`);
    console.log(`  Student site  → http://localhost:${PORT}/student/`);
    console.log(`  Admin site    → http://localhost:${PORT}/admin/`);
});
