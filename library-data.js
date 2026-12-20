/* =========================================================
   STI Baliuag Main Library — Shared Data Layer
   Single source of truth for catalog + user borrow state
   ========================================================= */

const STORAGE_KEY = "stiLibraryState";

// Fixed "current date" for the whole demo timeline (matches announcements)
function getSimulatedToday() {
    return new Date("2026-10-26T00:00:00");
}

/* ---------------- MASTER CATALOG (20 books) ---------------- */
const CATALOG_BOOKS = [
    // ===== TECHNOLOGY =====
    {
        isbn: "978-0132350884", title: "Clean Code: A Handbook of Agile Software Craftsmanship",
        author: "Robert C. Martin", category: "tech", genre: "Technology",
        year: 2008, publisher: "Prentice Hall", pages: 464, language: "English",
        image: "CleanCode.jpg", baseAvailability: "avail",
        description: "A practical guide for programmers on writing clean, well-structured, and easily maintainable computer code. Martin presents principles, patterns, and practices for identifying bad code and refactoring it into robust, professional-grade software."
    },
    {
        isbn: "978-0135957059", title: "The Pragmatic Programmer: Your Journey to Mastery (20th Anniversary Edition)",
        author: "David Thomas & Andrew Hunt", category: "tech", genre: "Technology",
        year: 2019, publisher: "Addison-Wesley Professional", pages: 352, language: "English",
        image: "ThePragmaticProgrammer.jpg", baseAvailability: "unavail",
        description: "An updated edition of the classic guide, offering practical advice, tips, and core philosophy for software developers who want to become more effective, adaptable, and successful in their craft."
    },
    {
        isbn: "978-0988262508", title: "The Phoenix Project: A Novel about IT, DevOps, and Helping Your Business Win",
        author: "Gene Kim, Kevin Behr, and George Spafford", category: "tech", genre: "Technology",
        year: 2013, publisher: "IT Revolution Press", pages: 382, language: "English",
        image: "ThePhoenixProjectANovelaboutTDevOpsandHelpingYourBusinessWin.jpg", baseAvailability: "unavail",
        description: "A business novel about an IT manager who is given 90 days to fix a failing software project, exploring DevOps principles through a gripping, real-world narrative about IT operations and business alignment."
    },
    {
        isbn: "978-0198739838", title: "Superintelligence: Paths, Dangers, Strategies",
        author: "Nick Bostrom", category: "tech", genre: "Technology",
        year: 2014, publisher: "Oxford University Press", pages: 352, language: "English",
        image: "SuperintelligencePathsDangersStrategies.jpg", baseAvailability: "avail",
        description: "An in-depth philosophical and technical analysis of the future of Artificial Intelligence, examining what might happen when machine intelligence surpasses human intellect."
    },
    {
        isbn: "978-0201616224", title: "The Pragmatic Programmer: Your Journey to Mastery",
        author: "David Thomas and Andrew Hunt", category: "tech", genre: "Technology",
        year: 1999, publisher: "Addison-Wesley Professional", pages: 352, language: "English",
        image: "ThePragmaticProgrammer.jpg", baseAvailability: "avail",
        description: "The original edition of this landmark software engineering book, offering timeless practical advice, tips, and philosophy for programmers striving for mastery of their craft."
    },

    // ===== BUSINESS =====
    {
        isbn: "978-0804139298", title: "Zero to One: Notes on Startups, or How to Build the Future",
        author: "Peter Thiel", category: "busin", genre: "Business",
        year: 2014, publisher: "Crown Business", pages: 224, language: "English",
        image: "ZeroToOne.jpg", baseAvailability: "avail",
        description: "PayPal co-founder Peter Thiel shares his unconventional perspective on innovation, arguing that true progress comes from creating something entirely new rather than copying existing ideas."
    },
    {
        isbn: "978-0735211292", title: "Atomic Habits: An Easy & Proven Way to Build Good Habits & Break Bad Ones",
        author: "James Clear", category: "busin", genre: "Business",
        year: 2018, publisher: "Avery", pages: 320, language: "English",
        image: "AtomicHabits.jpg", baseAvailability: "avail",
        description: "A practical, science-backed guide to building good habits and breaking bad ones through small, incremental changes using the '4 Laws of Behavior Change'."
    },
    {
        isbn: "978-1591848422", title: "The Personal MBA: Master the Art of Business",
        author: "Josh Kaufman", category: "busin", genre: "Business",
        year: 2010, publisher: "Portfolio", pages: 416, language: "English",
        image: "ThePersonalMBAMastertheArtofBusiness.jpg", baseAvailability: "unavail",
        description: "A comprehensive self-study guide covering essential business concepts—from marketing and finance to psychology and systems thinking—without the cost of an actual MBA program."
    },
    {
        isbn: "978-1591842804", title: "Start with Why: How Great Leaders Inspire Everyone to Take Action",
        author: "Simon Sinek", category: "busin", genre: "Business",
        year: 2009, publisher: "Portfolio", pages: 256, language: "English",
        image: "StartwithWhyHowGreatLeadersInspireEveryonetoTakeAction.jpg", baseAvailability: "avail",
        description: "Sinek explores why some leaders and organizations are more innovative and influential than others, introducing the 'Golden Circle' concept."
    },
    {
        isbn: "978-0670919536", title: "The Personal MBA: Master the Art of Business",
        author: "Josh Kaufman", category: "busin", genre: "Business",
        year: 2012, publisher: "Portfolio Penguin", pages: 416, language: "English",
        image: "ThePersonalMBAMastertheArtofBusiness.jpg", baseAvailability: "avail",
        description: "An alternate edition of Kaufman's bestselling guide, distilling the most valuable business principles from hundreds of books into one accessible resource."
    },
    {
        isbn: "978-0062273208", title: "The Hard Thing About Hard Things: Building a Business When There Are No Easy Answers",
        author: "Ben Horowitz", category: "busin", genre: "Business",
        year: 2014, publisher: "Harper Business", pages: 304, language: "English",
        image: "TheHardThingAboutHardThingsBuildingaBusinessWhenThereAreNoEasyAnswers.jpg", baseAvailability: "unavail",
        description: "Venture capitalist Ben Horowitz draws on his own experience running a startup to offer candid, practical advice on tackling the toughest problems in business."
    },

    // ===== ARTS & DESIGN =====
    {
        isbn: "978-0465050659", title: "The Design of Everyday Things",
        author: "Don Norman", category: "arts", genre: "Arts & Design",
        year: 2013, publisher: "Basic Books", pages: 368, language: "English",
        image: "TheDesignOfEverydayThings.jpg", baseAvailability: "avail",
        description: "A foundational text on human-centered design, exploring why some everyday objects satisfy users while others cause frustration."
    },
    {
        isbn: "978-1568989693", title: "Thinking with Type: A Critical Guide for Designers, Writers, Editors, & Students",
        author: "Ellen Lupton", category: "arts", genre: "Arts & Design",
        year: 2004, publisher: "Princeton Architectural Press", pages: 176, language: "English",
        image: "ThinkingWithType.jpg", baseAvailability: "avail",
        description: "An essential guide to typography, covering the fundamentals of letterforms, text, and grid systems."
    },
    {
        isbn: "978-0761169253", title: "Steal Like an Artist: 10 Things Nobody Told You About Being Creative",
        author: "Austin Kleon", category: "arts", genre: "Arts & Design",
        year: 2012, publisher: "Workman Publishing", pages: 160, language: "English",
        image: "StealLikeanArtist10ThingsNobodyToldYouAboutBeingCreative.jpg", baseAvailability: "avail",
        description: "A manifesto for creativity in the digital age, encouraging readers to embrace influence and understand that originality comes from how you remix what inspires you."
    },
    {
        isbn: "978-9063694531", title: "Visual Thinking: Empowering People & Organizations through Visual Collaboration",
        author: "Willemien Brand", category: "arts", genre: "Arts & Design",
        year: 2019, publisher: "BIS Publishers", pages: 176, language: "English",
        image: "VisualThinkingEmpoweringPeopleOrganizationsthroughVisualCollaboration.jpg", baseAvailability: "avail",
        description: "A practical guide to using visual thinking techniques to improve communication, collaboration, and problem-solving within teams."
    },

    // ===== GENERAL EDUCATION =====
    {
        isbn: "978-0062316097", title: "Sapiens: A Brief History of Humankind",
        author: "Yuval Noah Harari", category: "general", genre: "General Education",
        year: 2015, publisher: "Harper", pages: 443, language: "English",
        image: "SapiensABriefHistoryofHumankind.jpg", baseAvailability: "avail",
        description: "A sweeping narrative of human history, exploring how biology, myths, money, and empires have shaped our species."
    },
    {
        isbn: "978-0393317558", title: "Guns, Germs, and Steel: The Fates of Human Societies",
        author: "Jared Diamond", category: "general", genre: "General Education",
        year: 1997, publisher: "W. W. Norton & Company", pages: 480, language: "English",
        image: "GunsGermsandSteelTheFatesofHumanSocieties.jpg", baseAvailability: "avail",
        description: "A Pulitzer Prize-winning exploration of why certain civilizations conquered others, arguing that geography shaped the modern world's power structures."
    },
    {
        isbn: "978-0374533557", title: "Thinking, Fast and Slow",
        author: "Daniel Kahneman", category: "general", genre: "General Education",
        year: 2011, publisher: "Farrar, Straus and Giroux", pages: 499, language: "English",
        image: "ThinkingFastandSlow.webp", baseAvailability: "unavail",
        description: "Nobel laureate Daniel Kahneman reveals the two systems that drive the way we think—fast, intuitive thinking and slow, deliberate reasoning."
    },
    {
        isbn: "978-0399590504", title: "Educated: A Memoir",
        author: "Tara Westover", category: "general", genre: "General Education",
        year: 2018, publisher: "Random House", pages: 334, language: "English",
        image: "Educated.jpg", baseAvailability: "avail",
        description: "A powerful memoir about a young woman who, raised in a strict and isolated household, pursues education and eventually earns a PhD from Cambridge University."
    },
    {
        isbn: "978-0316017923", title: "Outliers: The Story of Success",
        author: "Malcolm Gladwell", category: "general", genre: "General Education",
        year: 2008, publisher: "Little, Brown and Company", pages: 309, language: "English",
        image: "TheStoryofSuccess.jpg", baseAvailability: "unavail",
        description: "Gladwell examines the hidden factors behind extraordinary success, from the '10,000-hour rule' to cultural legacy and timing."
    }
];

/* ---------------- STATE MANAGEMENT ---------------- */
function defaultState() {
    return {
        borrowings: [
            { isbn: "978-0988262508", borrowedOn: "2026-09-15", dueDate: "2026-10-24" }, // Phoenix Project - overdue
            { isbn: "978-0132350884", borrowedOn: "2026-09-20", dueDate: "2026-11-05" }  // Clean Code - upcoming
        ],
        pendingReturns: [
            { isbn: "978-1591848422" } // Personal MBA
        ],
        reservationsQueue: [
            { isbn: "978-0135957059", status: "ready", queuePosition: null, reservedOn: "2026-10-01" }, // Pragmatic Programmer 2019 - ALWAYS FIRST/READY
            { isbn: "978-0374533557", status: "queue", queuePosition: 2, reservedOn: "2026-10-10" }     // Thinking Fast and Slow
        ]
    };
}

function loadState() {
    const raw = localStorage.getItem(STORAGE_KEY);
    let state;

    if (!raw) {
        state = defaultState();
    } else {
        try {
            state = JSON.parse(raw);
        } catch (e) {
            state = defaultState();
        }
    }

    state = sanitizeState(state);
    state = normalizeReservations(state);
    saveState(state);
    return state;
}

function saveState(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function resetLibraryState() {
    localStorage.removeItem(STORAGE_KEY);
    return loadState();
}

/* ---------------- DATA INTEGRITY HELPERS ---------------- */

// Removes any saved entries referencing books that no longer exist in the catalog
function sanitizeState(state) {
    const validIsbns = CATALOG_BOOKS.map(b => b.isbn);

    state.borrowings = state.borrowings.filter(b => validIsbns.includes(b.isbn));
    state.pendingReturns = state.pendingReturns.filter(r => validIsbns.includes(r.isbn));
    state.reservationsQueue = state.reservationsQueue.filter(r => validIsbns.includes(r.isbn));

    return state;
}

// Guarantees the FIRST reservation in the queue is ALWAYS "ready for pickup",
// and every entry after it is properly numbered as "in queue" (1, 2, 3...)
function normalizeReservations(state) {
    if (state.reservationsQueue.length > 0) {
        state.reservationsQueue.forEach((entry, index) => {
            if (index === 0) {
                entry.status = 'ready';
                entry.queuePosition = null;
            } else {
                entry.status = 'queue';
                entry.queuePosition = index;
            }
        });
    }
    return state;
}

/* ---------------- HELPERS ---------------- */
function getBookByISBN(isbn) {
    return CATALOG_BOOKS.find(b => b.isbn === isbn);
}

function formatDate(dateInput) {
    const d = (dateInput instanceof Date) ? dateInput : new Date(dateInput);
    return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
}

function addDaysTo(dateInput, days) {
    const d = (dateInput instanceof Date) ? new Date(dateInput) : new Date(dateInput);
    d.setDate(d.getDate() + days);
    return d;
}

function daysBetween(a, b) {
    const msPerDay = 1000 * 60 * 60 * 24;
    return Math.round((a.getTime() - b.getTime()) / msPerDay);
}

function isOverdueEntry(entry) {
    return getSimulatedToday() > new Date(entry.dueDate);
}

function overdueDays(entry) {
    return Math.max(0, daysBetween(getSimulatedToday(), new Date(entry.dueDate)));
}

/* Determine the display status of a book for Catalog/BookDetails badges */
function getDisplayStatus(isbn) {
    const state = loadState();
    if (state.borrowings.some(b => b.isbn === isbn)) return 'you-borrowed';
    if (state.pendingReturns.some(r => r.isbn === isbn)) return 'pending-return';
    const res = state.reservationsQueue.find(r => r.isbn === isbn);
    if (res) return res.status === 'ready' ? 'ready-pickup' : 'in-queue';
    const book = getBookByISBN(isbn);
    return book ? book.baseAvailability : 'unavail';
}

/* ---------------- ACTIONS ---------------- */
function borrowBook(isbn, days) {
    const state = loadState();
    if (state.borrowings.some(b => b.isbn === isbn)) return false;

    const due = addDaysTo(getSimulatedToday(), days);
    state.borrowings.push({
        isbn: isbn,
        borrowedOn: getSimulatedToday().toISOString(),
        dueDate: due.toISOString()
    });

    state.reservationsQueue = state.reservationsQueue.filter(r => r.isbn !== isbn);
    saveState(state);
    return true;
}

function joinWaitlist(isbn) {
    const state = loadState();
    if (state.borrowings.some(b => b.isbn === isbn)) return false;
    if (state.pendingReturns.some(r => r.isbn === isbn)) return false;
    if (state.reservationsQueue.some(r => r.isbn === isbn)) return false;

    state.reservationsQueue.push({
        isbn: isbn,
        status: "queue",
        queuePosition: state.reservationsQueue.length,
        reservedOn: getSimulatedToday().toISOString()
    });

    const normalized = normalizeReservations(state);
    saveState(normalized);
    return true;
}

function reserveBook(isbn) {
    const state = loadState();
    if (state.borrowings.some(b => b.isbn === isbn)) return false;
    if (state.pendingReturns.some(r => r.isbn === isbn)) return false;
    if (state.reservationsQueue.some(r => r.isbn === isbn)) return false;

    state.reservationsQueue.push({
        isbn: isbn,
        status: "queue",
        queuePosition: state.reservationsQueue.length,
        reservedOn: getSimulatedToday().toISOString()
    });

    const normalized = normalizeReservations(state);
    saveState(normalized);
    return true;
}

function renewBook(isbn, days) {
    const state = loadState();
    const entry = state.borrowings.find(b => b.isbn === isbn);
    if (!entry) return false;
    entry.dueDate = addDaysTo(new Date(entry.dueDate), days).toISOString();
    saveState(state);
    return true;
}

function requestReturn(isbn) {
    const state = loadState();
    const idx = state.borrowings.findIndex(b => b.isbn === isbn);
    if (idx === -1) return false;
    const [item] = state.borrowings.splice(idx, 1);
    state.pendingReturns.push({ isbn: item.isbn });
    saveState(state);
    return true;
}

function cancelReturn(isbn) {
    const state = loadState();
    const idx = state.pendingReturns.findIndex(r => r.isbn === isbn);
    if (idx === -1) return false;
    state.pendingReturns.splice(idx, 1);
    state.borrowings.push({
        isbn: isbn,
        borrowedOn: getSimulatedToday().toISOString(),
        dueDate: addDaysTo(getSimulatedToday(), 7).toISOString()
    });
    saveState(state);
    return true;
}

function cancelReservation(isbn) {
    const state = loadState();
    state.reservationsQueue = state.reservationsQueue.filter(r => r.isbn !== isbn);
    const normalized = normalizeReservations(state);
    saveState(normalized);
    return true;
}

function confirmPickup(isbn, days) {
    const state = loadState();
    state.reservationsQueue = state.reservationsQueue.filter(r => r.isbn !== isbn);
    const normalized = normalizeReservations(state);
    saveState(normalized);
    return borrowBook(isbn, days);
}
