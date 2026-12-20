/* =========================================================
   STI Library — shared browser client
   • fetch wrapper for the /api backend
   • session guards (student vs admin areas)
   • header helpers (dropdowns, announcement bell, avatar)
   ========================================================= */
(function () {
    'use strict';

    async function request(path, options) {
        const opts = Object.assign({ headers: {} }, options || {});
        if (opts.body !== undefined && typeof opts.body !== 'string') {
            opts.headers['Content-Type'] = 'application/json';
            opts.body = JSON.stringify(opts.body);
        }
        opts.credentials = 'same-origin';

        const res = await fetch(path, opts);
        let data = null;
        try { data = await res.json(); } catch (e) { /* non-JSON */ }

        if (!res.ok) {
            const err = new Error((data && data.error) || ('Request failed (' + res.status + ')'));
            err.status = res.status;
            throw err;
        }
        return data;
    }

    const LOGIN = {
        student: '/student/login.html',
        admin: '/admin/login.html'
    };
    const HOME = {
        student: '/student/index.html',
        admin: '/admin/index.html'
    };

    const API = {
        get: function (p) { return request(p); },
        post: function (p, body) { return request(p, { method: 'POST', body: body }); },
        put: function (p, body) { return request(p, { method: 'PUT', body: body }); },
        patch: function (p, body) { return request(p, { method: 'PATCH', body: body }); },
        del: function (p) { return request(p, { method: 'DELETE' }); },

        me: function () { return request('/api/auth/me'); },

        /* Redirects the visitor to the right login/home when the
           session doesn't match the area they're trying to reach. */
        requireRole: async function (role) {
            let me = null;
            try {
                me = await API.me();
            } catch (e) {
                window.location.href = LOGIN[role];
                return null;
            }
            if (!me.role) {
                window.location.href = LOGIN[role];
                return null;
            }
            if (me.role !== role) {
                window.location.href = HOME[me.role] || '/';
                return null;
            }
            return me;
        },

        logout: async function (target) {
            try { await request('/api/auth/logout', { method: 'POST' }); } catch (e) { /* ignore */ }
            window.location.href = target || '/';
        },

        /* ---------- small helpers ---------- */
        esc: function (value) {
            return String(value === null || value === undefined ? '' : value)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#39;');
        },

        fmtDate: function (input) {
            const d = (input instanceof Date) ? input : new Date(input);
            if (isNaN(d.getTime())) return String(input || '');
            return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
        },

        alertError: function (e) {
            alert(e && e.message ? e.message : 'Something went wrong. Please try again.');
        },

        /* ---------- header: dropdowns + announcement bell ---------- */
        initHeader: function (options) {
            const opts = options || {};
            const profileTrigger = document.getElementById('profileTrigger');
            const profileDropdown = document.getElementById('profileDropdown');
            const notifTrigger = document.getElementById('notifTrigger');
            const notifDropdown = document.getElementById('notifDropdown');

            if (profileTrigger && profileDropdown) {
                profileTrigger.addEventListener('click', function (e) {
                    e.stopPropagation();
                    profileDropdown.classList.toggle('active');
                    if (notifDropdown) notifDropdown.classList.remove('active');
                });
            }
            if (notifTrigger && notifDropdown) {
                notifTrigger.addEventListener('click', function (e) {
                    e.stopPropagation();
                    notifDropdown.classList.toggle('active');
                    if (profileDropdown) profileDropdown.classList.remove('active');
                });
            }
            document.addEventListener('click', function (e) {
                if (profileDropdown && profileTrigger &&
                    !profileDropdown.contains(e.target) && !profileTrigger.contains(e.target)) {
                    profileDropdown.classList.remove('active');
                }
                if (notifDropdown && notifTrigger &&
                    !notifDropdown.contains(e.target) && !notifTrigger.contains(e.target)) {
                    notifDropdown.classList.remove('active');
                }
            });

            // Log out buttons
            document.querySelectorAll('[data-logout]').forEach(function (el) {
                el.addEventListener('click', function (e) {
                    e.preventDefault();
                    API.logout('/');
                });
            });

            // Saved profile picture (shared across student pages)
            if (opts.avatar !== false) {
                const saved = localStorage.getItem('stiProfilePicture');
                const img = document.getElementById('headerAvatarImg');
                const fallback = document.getElementById('headerAvatarFallback');
                if (saved && img && fallback) {
                    img.src = saved;
                    img.style.display = 'inline-block';
                    fallback.style.display = 'none';
                }
            }

            API.renderBell();
        },

        /* Fill #notifListContainer with the latest announcements. */
        renderBell: async function () {
            const container = document.getElementById('notifListContainer');
            if (!container) return;
            try {
                const data = await API.get('/api/announcements');
                const list = (data.announcements || []).slice(0, 8);
                if (list.length === 0) {
                    container.innerHTML = '<div class="notif-empty" style="text-align:center;padding:16px 4px;color:#94a3b8;font-size:12px;font-style:italic;">No announcements yet.</div>';
                    return;
                }
                container.innerHTML = list.map(function (a, i) {
                    return (i > 0 ? '<div class="dropdown-divider"></div>' : '') +
                        '<div class="notif-item">' +
                        '<p class="notif-date">' + API.esc(a.date) + '</p>' +
                        '<p class="notif-text">' + API.esc(a.message) + '</p>' +
                        '</div>';
                }).join('');
            } catch (e) {
                container.innerHTML = '<div class="notif-empty" style="text-align:center;padding:16px 4px;color:#94a3b8;font-size:12px;font-style:italic;">Unable to load announcements.</div>';
            }
        }
    };

    window.API = API;
})();
