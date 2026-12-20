'use strict';
/* =========================================================
   Seed data — runs once when the database is empty.
   Mirrors the original demo catalog, with real copy counters.
   ========================================================= */

const BOOKS = [
    // ===== TECHNOLOGY =====
    {
        isbn: '978-0132350884', title: 'Clean Code: A Handbook of Agile Software Craftsmanship',
        author: 'Robert C. Martin', category: 'tech', genre: 'Technology',
        year: 2008, publisher: 'Prentice Hall', pages: 464, language: 'English',
        image: '/assets/CleanCode.jpg', total: 5,
        description: 'A practical guide for programmers on writing clean, well-structured, and easily maintainable computer code. Martin presents principles, patterns, and practices for identifying bad code and refactoring it into robust, professional-grade software.'
    },
    {
        isbn: '978-0135957059', title: 'The Pragmatic Programmer: Your Journey to Mastery (20th Anniversary Edition)',
        author: 'David Thomas & Andrew Hunt', category: 'tech', genre: 'Technology',
        year: 2019, publisher: 'Addison-Wesley Professional', pages: 352, language: 'English',
        image: '/assets/ThePragmaticProgrammer.jpg', total: 3,
        description: 'An updated edition of the classic guide, offering practical advice, tips, and core philosophy for software developers who want to become more effective, adaptable, and successful in their craft.'
    },
    {
        isbn: '978-0988262508', title: 'The Phoenix Project: A Novel about IT, DevOps, and Helping Your Business Win',
        author: 'Gene Kim, Kevin Behr, and George Spafford', category: 'tech', genre: 'Technology',
        year: 2013, publisher: 'IT Revolution Press', pages: 382, language: 'English',
        image: '/assets/ThePhoenixProjectANovelaboutTDevOpsandHelpingYourBusinessWin.jpg', total: 3,
        description: 'A business novel about an IT manager who is given 90 days to fix a failing software project, exploring DevOps principles through a gripping, real-world narrative about IT operations and business alignment.'
    },
    {
        isbn: '978-0198739838', title: 'Superintelligence: Paths, Dangers, Strategies',
        author: 'Nick Bostrom', category: 'tech', genre: 'Technology',
        year: 2014, publisher: 'Oxford University Press', pages: 352, language: 'English',
        image: '/assets/SuperintelligencePathsDangersStrategies.jpg', total: 4,
        description: 'An in-depth philosophical and technical analysis of the future of Artificial Intelligence, examining what might happen when machine intelligence surpasses human intellect.'
    },
    {
        isbn: '978-0201616224', title: 'The Pragmatic Programmer: Your Journey to Mastery',
        author: 'David Thomas and Andrew Hunt', category: 'tech', genre: 'Technology',
        year: 1999, publisher: 'Addison-Wesley Professional', pages: 352, language: 'English',
        image: '/assets/ThePragmaticProgrammer.jpg', total: 4,
        description: 'The original edition of this landmark software engineering book, offering timeless practical advice, tips, and philosophy for programmers striving for mastery of their craft.'
    },

    // ===== BUSINESS =====
    {
        isbn: '978-0804139298', title: 'Zero to One: Notes on Startups, or How to Build the Future',
        author: 'Peter Thiel', category: 'busin', genre: 'Business',
        year: 2014, publisher: 'Crown Business', pages: 224, language: 'English',
        image: '/assets/ZeroToOne.jpg', total: 4,
        description: 'PayPal co-founder Peter Thiel shares his unconventional perspective on innovation, arguing that true progress comes from creating something entirely new rather than copying existing ideas.'
    },
    {
        isbn: '978-0735211292', title: 'Atomic Habits: An Easy & Proven Way to Build Good Habits & Break Bad Ones',
        author: 'James Clear', category: 'busin', genre: 'Business',
        year: 2018, publisher: 'Avery', pages: 320, language: 'English',
        image: '/assets/AtomicHabits.jpg', total: 4,
        description: "A practical, science-backed guide to building good habits and breaking bad ones through small, incremental changes using the '4 Laws of Behavior Change'."
    },
    {
        isbn: '978-1591848422', title: 'The Personal MBA: Master the Art of Business',
        author: 'Josh Kaufman', category: 'busin', genre: 'Business',
        year: 2010, publisher: 'Portfolio', pages: 416, language: 'English',
        image: '/assets/ThePersonalMBAMastertheArtofBusiness.jpg', total: 3,
        description: 'A comprehensive self-study guide covering essential business concepts—from marketing and finance to psychology and systems thinking—without the cost of an actual MBA program.'
    },
    {
        isbn: '978-1591842804', title: 'Start with Why: How Great Leaders Inspire Everyone to Take Action',
        author: 'Simon Sinek', category: 'busin', genre: 'Business',
        year: 2009, publisher: 'Portfolio', pages: 256, language: 'English',
        image: '/assets/StartwithWhyHowGreatLeadersInspireEveryonetoTakeAction.jpg', total: 4,
        description: "Sinek explores why some leaders and organizations are more innovative and influential than others, introducing the 'Golden Circle' concept."
    },
    {
        isbn: '978-0670919536', title: 'The Personal MBA: Master the Art of Business (Penguin Edition)',
        author: 'Josh Kaufman', category: 'busin', genre: 'Business',
        year: 2012, publisher: 'Portfolio Penguin', pages: 416, language: 'English',
        image: '/assets/ThePersonalMBAMastertheArtofBusiness.jpg', total: 4,
        description: "An alternate edition of Kaufman's bestselling guide, distilling the most valuable business principles from hundreds of books into one accessible resource."
    },
    {
        isbn: '978-0062273208', title: 'The Hard Thing About Hard Things: Building a Business When There Are No Easy Answers',
        author: 'Ben Horowitz', category: 'busin', genre: 'Business',
        year: 2014, publisher: 'Harper Business', pages: 304, language: 'English',
        image: '/assets/TheHardThingAboutHardThingsBuildingaBusinessWhenThereAreNoEasyAnswers.jpg', total: 3,
        description: 'Venture capitalist Ben Horowitz draws on his own experience running a startup to offer candid, practical advice on tackling the toughest problems in business.'
    },

    // ===== ARTS & DESIGN =====
    {
        isbn: '978-0465050659', title: 'The Design of Everyday Things',
        author: 'Don Norman', category: 'arts', genre: 'Arts & Design',
        year: 2013, publisher: 'Basic Books', pages: 368, language: 'English',
        image: '/assets/TheDesignofEverydayThings.jpg', total: 4,
        description: 'A foundational text on human-centered design, exploring why some everyday objects satisfy users while others cause frustration.'
    },
    {
        isbn: '978-1568989693', title: 'Thinking with Type: A Critical Guide for Designers, Writers, Editors, & Students',
        author: 'Ellen Lupton', category: 'arts', genre: 'Arts & Design',
        year: 2004, publisher: 'Princeton Architectural Press', pages: 176, language: 'English',
        image: '/assets/ThinkingwithType.jpg', total: 4,
        description: 'An essential guide to typography, covering the fundamentals of letterforms, text, and grid systems.'
    },
    {
        isbn: '978-0761169253', title: 'Steal Like an Artist: 10 Things Nobody Told You About Being Creative',
        author: 'Austin Kleon', category: 'arts', genre: 'Arts & Design',
        year: 2012, publisher: 'Workman Publishing', pages: 160, language: 'English',
        image: '/assets/StealLikeanArtist10ThingsNobodyToldYouAboutBeingCreative.jpg', total: 4,
        description: 'A manifesto for creativity in the digital age, encouraging readers to embrace influence and understand that originality comes from how you remix what inspires you.'
    },
    {
        isbn: '978-9063694531', title: 'Visual Thinking: Empowering People & Organizations through Visual Collaboration',
        author: 'Willemien Brand', category: 'arts', genre: 'Arts & Design',
        year: 2019, publisher: 'BIS Publishers', pages: 176, language: 'English',
        image: '/assets/VisualThinkingEmpoweringPeopleOrganizationsthroughVisualCollaboration.jpg', total: 4,
        description: 'A practical guide to using visual thinking techniques to improve communication, collaboration, and problem-solving within teams.'
    },

    // ===== GENERAL EDUCATION =====
    {
        isbn: '978-0062316097', title: 'Sapiens: A Brief History of Humankind',
        author: 'Yuval Noah Harari', category: 'general', genre: 'General Education',
        year: 2015, publisher: 'Harper', pages: 443, language: 'English',
        image: '/assets/SapiensABriefHistoryofHumankind.jpg', total: 4,
        description: 'A sweeping narrative of human history, exploring how biology, myths, money, and empires have shaped our species.'
    },
    {
        isbn: '978-0393317558', title: 'Guns, Germs, and Steel: The Fates of Human Societies',
        author: 'Jared Diamond', category: 'general', genre: 'General Education',
        year: 1997, publisher: 'W. W. Norton & Company', pages: 480, language: 'English',
        image: '/assets/GunsGermsandSteelTheFatesofHumanSocieties.jpg', total: 4,
        description: 'A Pulitzer Prize-winning exploration of why certain civilizations conquered others, arguing that geography shaped the modern world\'s power structures.'
    },
    {
        isbn: '978-0374533557', title: 'Thinking, Fast and Slow',
        author: 'Daniel Kahneman', category: 'general', genre: 'General Education',
        year: 2011, publisher: 'Farrar, Straus and Giroux', pages: 499, language: 'English',
        image: '/assets/ThinkingFastandSlow.webp', total: 3,
        description: 'Nobel laureate Daniel Kahneman reveals the two systems that drive the way we think—fast, intuitive thinking and slow, deliberate reasoning.'
    },
    {
        isbn: '978-0399590504', title: 'Educated: A Memoir',
        author: 'Tara Westover', category: 'general', genre: 'General Education',
        year: 2018, publisher: 'Random House', pages: 334, language: 'English',
        image: '/assets/Educated.jpg', total: 4,
        description: 'A powerful memoir about a young woman who, raised in a strict and isolated household, pursues education and eventually earns a PhD from Cambridge University.'
    },
    {
        isbn: '978-0316017923', title: 'Outliers: The Story of Success',
        author: 'Malcolm Gladwell', category: 'general', genre: 'General Education',
        year: 2008, publisher: 'Little, Brown and Company', pages: 309, language: 'English',
        image: '/assets/TheStoryofSuccess.jpg', total: 3,
        description: "Gladwell examines the hidden factors behind extraordinary success, from the '10,000-hour rule' to cultural legacy and timing."
    }
];

const STUDENTS = [
    { id: 'u1', studentNo: '2023-0001', name: 'Juan Dela Cruz', email: 'juan.delacruz@baliuag.sti.edu.ph', course: 'BS Information Technology', contact: '+63 912 345 6789', fine: 0, status: 'active', notes: [] },
    { id: 'u2', studentNo: '2023-0002', name: 'Maria Santos', email: 'maria.santos@baliuag.sti.edu.ph', course: 'BS Information Technology', contact: '+63 917 555 0123', fine: 50, status: 'active', notes: [] },
    { id: 'u3', studentNo: '2023-0003', name: 'Mark Reyes', email: 'mark.reyes@baliuag.sti.edu.ph', course: 'BS Computer Science', contact: '+63 918 222 7788', fine: 150, status: 'active', notes: [
        { date: 'Dec 15, 2026', text: 'Warned about overdue book — Thinking, Fast and Slow. Fine applied.' }
    ] },
    { id: 'u4', studentNo: '2023-0004', name: 'Ana Garcia', email: 'ana.garcia@baliuag.sti.edu.ph', course: 'BS Information Technology', contact: '+63 919 333 4455', fine: 0, status: 'active', notes: [] },
    { id: 'u5', studentNo: '2023-0005', name: 'Paulo Ramirez', email: 'paulo.ramirez@baliuag.sti.edu.ph', course: 'BS Business Administration', contact: '+63 920 444 1122', fine: 20, status: 'suspended', notes: [
        { date: 'Dec 13, 2026', text: 'Account suspended — repeated overdue books. Notified via email.' }
    ] },
    { id: 'u6', studentNo: '2023-0006', name: 'Kristine Lopez', email: 'kristine.lopez@baliuag.sti.edu.ph', course: 'BS Information Technology', contact: '+63 921 555 6677', fine: 0, status: 'active', notes: [] }
];

/* helper */
function b(id, studentId, isbn, borrowedOn, dueDate, status, extra) {
    return Object.assign({
        id: 'b' + id, studentId, isbn, borrowedOn, dueDate,
        renewCount: 0, status: status || 'active', returnedOn: null, overdueLogged: false
    }, extra || {});
}

const BORROWINGS = [
    // --- Juan (demo student) ---
    b(1, 'u1', '978-0988262508', '2026-11-20T08:00:00.000Z', '2026-12-08T00:00:00.000Z', 'active', { overdueLogged: true }),
    b(2, 'u1', '978-0135957059', '2026-12-05T09:30:00.000Z', '2026-12-30T00:00:00.000Z', 'active'),
    b(3, 'u1', '978-1591848422', '2026-11-28T10:15:00.000Z', '2026-12-26T00:00:00.000Z', 'pending_return'),
    b(4, 'u1', '978-0132350884', '2026-12-10T11:00:00.000Z', '2026-12-28T00:00:00.000Z', 'active', { renewCount: 1 }),
    b(5, 'u1', '978-0062316097', '2026-11-10T08:00:00.000Z', '2026-11-30T00:00:00.000Z', 'returned', { returnedOn: '2026-11-28T02:00:00.000Z' }),
    b(6, 'u1', '978-0735211292', '2026-11-05T08:00:00.000Z', '2026-11-25T00:00:00.000Z', 'returned', { returnedOn: '2026-11-24T01:30:00.000Z' }),

    // --- Maria ---
    b(7, 'u2', '978-0988262508', '2026-12-13T08:00:00.000Z', '2026-12-27T00:00:00.000Z', 'active'),
    b(8, 'u2', '978-0062273208', '2026-12-08T08:00:00.000Z', '2026-12-22T00:00:00.000Z', 'active'),
    b(9, 'u2', '978-0374533557', '2026-12-10T08:00:00.000Z', '2026-12-24T00:00:00.000Z', 'active'),
    b(10, 'u2', '978-0465050659', '2026-11-01T08:00:00.000Z', '2026-11-21T00:00:00.000Z', 'returned', { returnedOn: '2026-11-20T03:00:00.000Z' }),

    // --- Mark ---
    b(11, 'u3', '978-0135957059', '2026-12-14T08:00:00.000Z', '2026-12-28T00:00:00.000Z', 'active'),
    b(12, 'u3', '978-1591848422', '2026-12-13T08:00:00.000Z', '2026-12-27T00:00:00.000Z', 'active'),
    b(13, 'u3', '978-0374533557', '2026-12-01T08:00:00.000Z', '2026-12-15T00:00:00.000Z', 'active'),
    b(14, 'u3', '978-0761169253', '2026-10-20T08:00:00.000Z', '2026-11-10T00:00:00.000Z', 'returned', { returnedOn: '2026-11-09T05:00:00.000Z' }),

    // --- Ana ---
    b(15, 'u4', '978-1591848422', '2026-12-16T08:00:00.000Z', '2026-12-30T00:00:00.000Z', 'active'),
    b(16, 'u4', '978-0374533557', '2026-12-17T08:00:00.000Z', '2026-12-31T00:00:00.000Z', 'active'),
    b(17, 'u4', '978-0316017923', '2026-12-18T08:00:00.000Z', '2027-01-01T00:00:00.000Z', 'active'),
    b(18, 'u4', '978-0804139298', '2026-10-05T08:00:00.000Z', '2026-10-25T00:00:00.000Z', 'returned', { returnedOn: '2026-10-24T02:00:00.000Z' }),

    // --- Paulo ---
    b(19, 'u5', '978-0988262508', '2026-11-28T08:00:00.000Z', '2026-12-12T00:00:00.000Z', 'active'),
    b(20, 'u5', '978-0062273208', '2026-11-20T08:00:00.000Z', '2026-12-04T00:00:00.000Z', 'active'),
    b(21, 'u5', '978-0316017923', '2026-12-19T08:00:00.000Z', '2027-01-02T00:00:00.000Z', 'active'),
    b(22, 'u5', '978-0393317558', '2026-09-10T08:00:00.000Z', '2026-10-01T00:00:00.000Z', 'returned', { returnedOn: '2026-10-04T02:00:00.000Z' }), // late -> fine

    // --- Kristine ---
    b(23, 'u6', '978-0135957059', '2026-12-15T08:00:00.000Z', '2026-12-29T00:00:00.000Z', 'active'),
    b(24, 'u6', '978-0062273208', '2026-12-19T08:00:00.000Z', '2027-01-03T00:00:00.000Z', 'active'),
    b(25, 'u6', '978-0316017923', '2026-12-12T08:00:00.000Z', '2026-12-26T00:00:00.000Z', 'active'),
    b(26, 'u6', '978-0399590504', '2026-10-15T08:00:00.000Z', '2026-11-05T00:00:00.000Z', 'returned', { returnedOn: '2026-11-04T01:00:00.000Z' })
];

const RESERVATIONS = [
    { id: 'r1', studentId: 'u1', isbn: '978-0374533557', status: 'requested', reservedOn: '2026-12-16T02:00:00.000Z' },
    { id: 'r2', studentId: 'u6', isbn: '978-0135957059', status: 'requested', reservedOn: '2026-12-17T05:30:00.000Z' },
    { id: 'r3', studentId: 'u2', isbn: '978-0804139298', status: 'requested', reservedOn: '2026-12-19T07:45:00.000Z' },
    { id: 'r4', studentId: 'u4', isbn: '978-0198739838', status: 'ready', reservedOn: '2026-12-18T03:15:00.000Z' }
];

const LOGS = [
    { id: 'l1', ts: '2026-12-19T07:45:00.000Z', studentId: 'u2', studentName: 'Maria Santos', action: 'reserved', isbn: '978-0804139298', bookTitle: 'Zero to One: Notes on Startups, or How to Build the Future', note: 'Waitlist request submitted' },
    { id: 'l2', ts: '2026-12-19T08:00:00.000Z', studentId: 'u6', studentName: 'Kristine Lopez', action: 'borrowed', isbn: '978-0062273208', bookTitle: 'The Hard Thing About Hard Things', note: 'Due Jan 03, 2027' },
    { id: 'l3', ts: '2026-12-18T03:15:00.000Z', studentId: 'u4', studentName: 'Ana Garcia', action: 'reserved', isbn: '978-0198739838', bookTitle: 'Superintelligence: Paths, Dangers, Strategies', note: 'Ready for pickup at the front desk' },
    { id: 'l4', ts: '2026-12-18T08:00:00.000Z', studentId: 'u4', studentName: 'Ana Garcia', action: 'borrowed', isbn: '978-0316017923', bookTitle: 'Outliers: The Story of Success', note: 'Due Jan 01, 2027' },
    { id: 'l5', ts: '2026-12-17T05:30:00.000Z', studentId: 'u6', studentName: 'Kristine Lopez', action: 'reserved', isbn: '978-0135957059', bookTitle: 'The Pragmatic Programmer (20th Anniversary)', note: 'Waitlist request submitted' },
    { id: 'l6', ts: '2026-12-16T02:00:00.000Z', studentId: 'u1', studentName: 'Juan Dela Cruz', action: 'reserved', isbn: '978-0374533557', bookTitle: 'Thinking, Fast and Slow', note: 'Waitlist request submitted' },
    { id: 'l7', ts: '2026-12-18T01:00:00.000Z', studentId: null, studentName: 'Library Admin', action: 'announcement', bookTitle: '—', note: 'Posted announcement: "Finals week library hours..."' },
    { id: 'l8', ts: '2026-12-15T08:00:00.000Z', studentId: 'u3', studentName: 'Mark Reyes', action: 'borrowed', isbn: '978-0135957059', bookTitle: 'The Pragmatic Programmer (20th Anniversary)', note: 'Due Dec 28, 2026' },
    { id: 'l9', ts: '2026-12-14T08:00:00.000Z', studentId: 'u2', studentName: 'Maria Santos', action: 'borrowed', isbn: '978-0988262508', bookTitle: 'The Phoenix Project', note: 'Due Dec 27, 2026' },
    { id: 'l10', ts: '2026-12-13T08:00:00.000Z', studentId: 'u1', studentName: 'Juan Dela Cruz', action: 'overdue', isbn: '978-0988262508', bookTitle: 'The Phoenix Project', note: '5 days overdue at time of flag' },
    { id: 'l11', ts: '2026-12-12T08:00:00.000Z', studentId: 'u6', studentName: 'Kristine Lopez', action: 'borrowed', isbn: '978-0316017923', bookTitle: 'Outliers: The Story of Success', note: 'Due Dec 26, 2026' },
    { id: 'l12', ts: '2026-12-10T11:00:00.000Z', studentId: 'u1', studentName: 'Juan Dela Cruz', action: 'renewed', isbn: '978-0132350884', bookTitle: 'Clean Code', note: 'Renewed (x1) — new due date Dec 28, 2026' },
    { id: 'l13', ts: '2026-12-08T08:00:00.000Z', studentId: 'u2', studentName: 'Maria Santos', action: 'borrowed', isbn: '978-0062273208', bookTitle: 'The Hard Thing About Hard Things', note: 'Due Dec 22, 2026' },
    { id: 'l14', ts: '2026-12-05T09:30:00.000Z', studentId: 'u1', studentName: 'Juan Dela Cruz', action: 'borrowed', isbn: '978-0135957059', bookTitle: 'The Pragmatic Programmer (20th Anniversary)', note: 'Due Dec 30, 2026' },
    { id: 'l15', ts: '2026-10-04T02:00:00.000Z', studentId: 'u5', studentName: 'Paulo Ramirez', action: 'returned', isbn: '978-0393317558', bookTitle: 'Guns, Germs, and Steel', note: 'Returned 3 days late — fine applied' },
    { id: 'l16', ts: '2026-11-28T10:15:00.000Z', studentId: 'u1', studentName: 'Juan Dela Cruz', action: 'borrowed', isbn: '978-1591848422', bookTitle: 'The Personal MBA', note: 'Due Dec 26, 2026' },
    { id: 'l17', ts: '2026-11-28T02:00:00.000Z', studentId: 'u1', studentName: 'Juan Dela Cruz', action: 'returned', isbn: '978-0062316097', bookTitle: 'Sapiens: A Brief History of Humankind', note: 'Returned on time' },
    { id: 'l18', ts: '2026-11-24T01:30:00.000Z', studentId: 'u1', studentName: 'Juan Dela Cruz', action: 'returned', isbn: '978-0735211292', bookTitle: 'Atomic Habits', note: 'Returned on time' },
    { id: 'l19', ts: '2026-11-20T08:00:00.000Z', studentId: 'u1', studentName: 'Juan Dela Cruz', action: 'borrowed', isbn: '978-0988262508', bookTitle: 'The Phoenix Project', note: 'Due Dec 08, 2026' },
    { id: 'l20', ts: '2026-11-15T04:00:00.000Z', studentId: null, studentName: 'Library Admin', action: 'catalog', bookTitle: '—', note: 'Added 12 new titles to the catalog' }
];

const ANNOUNCEMENTS = [
    { id: 1, date: 'Dec 18, 2026', message: 'Finals week library hours: open until 9:00 PM, Monday to Friday. Study rooms available on a first-come, first-served basis.', createdAt: '2026-12-18T01:00:00.000Z' },
    { id: 2, date: 'Dec 10, 2026', message: 'New batch of technical and business books added to the catalog — check the Technology and Business collections.', createdAt: '2026-12-10T01:00:00.000Z' },
    { id: 3, date: 'Nov 28, 2026', message: 'Overdue books must be settled before the semester ends. Fines accrue daily — renew early to avoid charges.', createdAt: '2026-11-28T01:00:00.000Z' }
];

function buildSeed() {
    return {
        meta: { seq: 100, seededAt: new Date().toISOString() },
        books: BOOKS.map(x => Object.assign({}, x)),
        users: STUDENTS.map(x => Object.assign({}, x, { notes: (x.notes || []).slice() })),
        borrowings: BORROWINGS.map(x => Object.assign({}, x)),
        reservations: RESERVATIONS.map(x => Object.assign({}, x)),
        logs: LOGS.map(x => Object.assign({}, x)),
        announcements: ANNOUNCEMENTS.map(x => Object.assign({}, x))
    };
}

module.exports = { buildSeed };
