'use strict';
/* =========================================================
   Seed data — runs once when the database is empty.
   Fresh install: full catalog, five demo students, zero usage —
   every book available, no loans, no reservations, no activity logs.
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
    },
    // ===== THE LIBRARY'S OWN 30 TITLES — copy counts intentionally left at 0
    // (the admin sets Total Copies later via the catalog management panel) =====
    {
        isbn: '978-1-06022533-6', title: 'Anak ng Lupa',
        author: 'Domingo G. Landicho', category: 'fil', genre: 'Filipino',
        year: 1995, publisher: '-', pages: null, language: 'Filipino',
        image: '/assets/covers/AnakNgLupa.jpg', total: 1,
        description: 'A work by acclaimed Filipino poet Domingo G. Landicho that reflects on land, roots, and the deep ties between people and their homeland.'
    },
    {
        isbn: '978-0-86117644-1', title: 'Kaizen: The Japanese Method for Transforming Habits One Small Step at a Time',
        author: 'Sarah Harvey', category: 'busin', genre: 'Business',
        year: null, publisher: '-', pages: null, language: 'English',
        image: '/assets/covers/Kaizen.jpg', total: 1,
        description: 'A practical guide to kaizen, the Japanese practice of continuous improvement, showing how tiny consistent steps build lasting habits at work and at home.'
    },
    {
        isbn: '978-5-68821479-6', title: 'Entrepreneurial Mind',
        author: 'Ferdinand C. Paurom, Frederick U. Ybanez', category: 'busin', genre: 'Business',
        year: 2021, publisher: '-', pages: null, language: 'English',
        image: '/assets/covers/EntrepreneurialMind.jpg', total: 1,
        description: 'A textbook on the entrepreneurial mindset covering opportunity recognition, business planning, and the attitudes that turn ideas into viable ventures.'
    },
    {
        isbn: '978-6-37174395-1', title: 'Rizal Without the Overcoat',
        author: 'Ambeth R. Ocampo', category: 'general', genre: 'General Education',
        year: 2008, publisher: '-', pages: null, language: 'English',
        image: '/assets/covers/RizalWithoutTheOvercoat.jpg', total: 1,
        description: "Ambeth Ocampo's acclaimed essay collection strips away the myths around Jose Rizal to present the national hero as a relatable, flesh-and-blood person."
    },
    {
        isbn: '978-5-71881462-0', title: 'Principles and Ethics of Tour Guiding',
        author: 'Zenaida Lansangan-Cruz, Ph.D.', category: 'busin', genre: 'Tourism',
        year: 2008, publisher: '-', pages: null, language: 'English',
        image: '/assets/covers/PrinciplesAndEthicsOfTourGuiding.jpg', total: 1,
        description: 'A guide for aspiring tour coaches on professional principles, ethics, and best practices in leading cultural and ecological tours in the Philippines.'
    },
    {
        isbn: '978-8-13136527-4', title: 'GEMS: Readings in Philippine Literature',
        author: 'Rodolfo C. Perez', category: 'lit', genre: 'Literature',
        year: 2015, publisher: '-', pages: null, language: 'English',
        image: '/assets/covers/GEMSReadingsInPhilippineLiterature.jpg', total: 1,
        description: 'An anthology of Philippine literary works in English - stories, poems, and essays - selected to showcase the richness of Filipino writing.'
    },
    {
        isbn: '978-2-55752945-6', title: 'General Psychology',
        author: 'Victoria F. Ho, Bernadette B. Enriquez, Ana Liza G. Taberdo, Corazon S. Bernardo, Eloisa S. San Diego, Natividad Ludwig I. Ople',
        category: 'psy', genre: 'Psychology & Philosophy',
        year: 2013, publisher: '-', pages: null, language: 'English',
        image: '/assets/covers/GeneralPsychology.jpg', total: 1,
        description: 'A college-level introduction to psychology covering the brain, learning, memory, personality, and abnormal behavior, written for Filipino students.'
    },
    {
        isbn: '978-3-18297530-4', title: 'The Handbook for Media Handling',
        author: 'John Clare', category: 'busin', genre: 'Business',
        year: null, publisher: '-', pages: null, language: 'English',
        image: '/assets/covers/HandbookForMediaHandling.jpg', total: 1,
        description: 'A practical manual for managing press and public relations, from preparing messages and handling interviews to communicating confidently under scrutiny.'
    },
    {
        isbn: '978-3-01988372-7', title: 'Handbook on Obligations and Contracts for Commerce Students',
        author: 'Jose N. Nolledo, updated by Mercedita S. Nolledo', category: 'law', genre: 'Law',
        year: 2004, publisher: '-', pages: null, language: 'English',
        image: '/assets/covers/HandbookOnObligationsAndContracts.jpg', total: 1,
        description: 'A commerce-focused primer on the Philippine law of obligations and contracts, explaining obligations, contracts, and remedies in plain language.'
    },
    {
        isbn: '978-5-93208738-1', title: 'Logic for Filipinos',
        author: 'Prisciliano T. Bauzon', category: 'general', genre: 'Logic',
        year: null, publisher: '-', pages: null, language: 'English',
        image: '/assets/covers/LogicForFilipinos.jpg', total: 1,
        description: 'An introduction to logic tailored for Filipino students, covering argument analysis, fallacies, and clear reasoning with locally relatable examples.'
    },
    {
        isbn: '978-6-19151761-9', title: 'Study and Thinking Skills',
        author: 'Evelyn L. Sebastian, Ma. Perpetua Arcilla-Serapio', category: 'edu', genre: 'Education',
        year: 2014, publisher: '-', pages: null, language: 'English',
        image: '/assets/covers/StudyAndThinkingSkills.jpg', total: 1,
        description: 'A workbook-style guide that builds effective study habits, reading comprehension, and critical thinking skills for college success.'
    },
    {
        isbn: '978-0-07065371-9', title: 'Business Feasibility Study: A Writing Experience',
        author: 'Prof. Angelita Ong Camilar-Serrano, Prof. Arthur Sta. Maria Alvarez, Prof. Bernard Masangkay',
        category: 'busin', genre: 'Business',
        year: null, publisher: '-', pages: null, language: 'English',
        image: '/assets/covers/BusinessFeasibilityStudy.jpg', total: 1,
        description: 'A hands-on guide to writing business feasibility studies, walking students through market analysis, technical planning, and financial appraisal.'
    },
    {
        isbn: '978-7-73724764-9', title: 'Practical Research 1',
        author: 'Mario H. Maranan, Janica Bea B. Ayad, David Maricar D. Maranan, Antonieta G. Zoleta',
        category: 'edu', genre: 'Education',
        year: 2023, publisher: '-', pages: null, language: 'English',
        image: '/assets/covers/PracticalResearch1.jpg', total: 1,
        description: 'A senior-high-school research text that teaches qualitative research from choosing a topic to writing chapters, with activities and examples.'
    },
    {
        isbn: '978-1-08856758-6', title: 'Business Writing',
        author: 'J. Harold Janis, Edward J. Kilduff, Howard R. Dressner', category: 'busin', genre: 'Business',
        year: null, publisher: '-', pages: null, language: 'English',
        image: '/assets/covers/BusinessWriting.jpg', total: 1,
        description: 'A classic reference on business correspondence: form and style, application letters, reports, and a review of grammar, usage, and punctuation.'
    },
    {
        isbn: '978-2-17373912-3', title: 'Kahayag ng Diyos Tungkol sa Impiyerno',
        author: 'Mary K. Baxter', category: 'fil', genre: 'Filipino',
        year: null, publisher: '-', pages: null, language: 'Filipino',
        image: '/assets/covers/KahayagNgDiyosTungkolSaImpiyerno.jpg', total: 1,
        description: 'Isang salin ng aklat ni Mary K. Baxter tungkol sa pangitain tungkol sa impiyerno, isinulat bilang babala at anyaya ng pananalig. Subtitle: Kulang na ang panahon!'
    },
    {
        isbn: '978-3-92615958-8', title: 'Risk Management as Applied to Safety, Security and Sanitation',
        author: 'Jovid Maricar D. Maranan, Mario H. Maranan, Cristina O. Nazareno-Caluza, Gina Marie Cabuhal',
        category: 'busin', genre: 'Business',
        year: 2021, publisher: '-', pages: null, language: 'English',
        image: '/assets/covers/RiskManagement.jpg', total: 1,
        description: 'A revised-edition textbook on identifying and managing risks in safety, security, and sanitation, practical for hospitality and business students.'
    },
    {
        isbn: '978-6-04221211-3', title: 'World Literature',
        author: 'Rustico M. Agcaoili Jr., Rizelyn M. Marantan', category: 'lit', genre: 'Literature',
        year: null, publisher: '-', pages: null, language: 'English',
        image: '/assets/covers/WorldLiterature.jpg', total: 1,
        description: 'A survey of world literary masterpieces from ancient to modern times, with readings and analyses by Filipino scholars.'
    },
    {
        isbn: '978-2-76589593-0', title: 'Applied Auditing',
        author: 'Ma. Elenta Balatbat Cabrera', category: 'busin', genre: 'Business',
        year: 2014, publisher: '-', pages: null, language: 'English',
        image: '/assets/covers/AppliedAuditing.jpg', total: 1,
        description: 'An auditing textbook based on PSQC, PSAEs, PSAs, and PAS, with illustrative audit problems for accountancy students.'
    },
    {
        isbn: '978-5-19978334-7', title: 'Reading into Writing 1',
        author: 'Concepcion D. Dadufalza', category: 'lit', genre: 'Literature',
        year: 1992, publisher: '-', pages: null, language: 'English',
        image: '/assets/covers/ReadingIntoWriting1.jpg', total: 1,
        description: 'A handbook-workbook for college freshman English that links reading comprehension with clear, confident writing.'
    },
    {
        isbn: '978-5-45488928-9', title: 'Understanding Literary Arts & Appreciating Literatures of the World',
        author: 'Suzette F. Valdez, Debbie F. Dianco', category: 'lit', genre: 'Literature',
        year: null, publisher: '-', pages: null, language: 'English',
        image: '/assets/covers/UnderstandingLiteraryArts.jpg', total: 1,
        description: 'An anthology-based text for appreciating literary arts and world literatures, guiding students through close reading and interpretation.'
    },
    {
        isbn: '978-9-58979288-9', title: 'Buying and Selling Real Estate in the Philippines, R.A. No. 9646 and Real Estate Practice',
        author: 'Ramon L. Miraflores, Jr.', category: 'law', genre: 'Law',
        year: 2011, publisher: 'REX Book Store', pages: null, language: 'English',
        image: '/assets/covers/BuyingAndSellingRealEstate.jpg', total: 1,
        description: "A practitioner's guide to Philippine real estate law under R.A. 9646: licensing, contracts, and the practice of buying and selling property."
    },
    {
        isbn: '978-4-69263024-0', title: 'College Algebra',
        author: 'Rex T. Moda', category: 'general', genre: 'Mathematics',
        year: null, publisher: '-', pages: null, language: 'English',
        image: '/assets/covers/CollegeAlgebra.jpg', total: 1,
        description: 'A college algebra text covering equations, functions, graphs, and problem-solving techniques for students refreshing their math foundations.'
    },
    {
        isbn: '978-3-95978622-5', title: 'Introduction to Philosophy Through the Philosophy of Man',
        author: 'Montemayor', category: 'psy', genre: 'Psychology & Philosophy',
        year: 1995, publisher: '-', pages: null, language: 'English',
        image: '/assets/covers/IntroductionToPhilosophy.jpg', total: 1,
        description: 'A revised-edition introduction to philosophy that explores fundamental questions about human nature, knowledge, and values.'
    },
    {
        isbn: '978-3-95909283-8', title: 'Sining ng Pakikipagtalastasan Pangkolehiyo',
        author: 'Felisa Principe Mercene, Zenaida Sunga de Leon, William Gonzales Cabaysa',
        category: 'fil', genre: 'Filipino',
        year: null, publisher: '-', pages: null, language: 'Filipino',
        image: '/assets/covers/SiningNgPakikipagtalastasan.jpg', total: 1,
        description: 'Binagong edisyon ng aklat tungkol sa sining ng pakikipagtalastasan sa kolehiyo: retorika, pananalita, at epektibong komunikasyon.'
    },
    {
        isbn: '978-9-76354225-5', title: 'PHP with MySQL: A Web Programming Language',
        author: 'Marmelo V. Abante, Marissa G. Chua, Jake R. Pomperada, Kevin M. San Jose',
        category: 'tech', genre: 'Technology',
        year: 2015, publisher: '-', pages: null, language: 'English',
        image: '/assets/covers/PHPWithMySQL.jpg', total: 1,
        description: 'A hands-on textbook for building dynamic websites with PHP and MySQL, from basic syntax to database-driven applications.'
    },
    {
        isbn: '978-2-54902767-0', title: 'Physical Education 2 for College',
        author: 'Doris D. Tulio', category: 'edu', genre: 'Education',
        year: null, publisher: '-', pages: null, language: 'English',
        image: '/assets/covers/PhysicalEducation2.jpg', total: 1,
        description: 'A college PE2 text covering individual and team sports, fitness routines, and the principles of lifelong physical activity.'
    },
    {
        isbn: '978-6-93765922-1', title: 'The Law on Obligations and Contracts',
        author: 'Hector S. De Leon', category: 'law', genre: 'Law',
        year: 2003, publisher: 'REX Book Store', pages: null, language: 'English',
        image: '/assets/covers/LawOnObligationsAndContracts.jpg', total: 1,
        description: 'A classic Philippine law treatise on obligations and contracts, widely used by law and commerce students for its clear explanations.'
    },
    {
        isbn: '978-9-99059113-2', title: 'The Cartoons That Came to Life',
        author: 'Tom Ellenden, illustrated by Phil Corbett', category: 'lit', genre: 'Literature',
        year: null, publisher: '-', pages: null, language: 'English',
        image: '/assets/covers/CartoonsThatCameToLife.png', total: 1,
        description: 'A playful childrens story about cartoon characters Arley and Tapper who leap off the page into real adventures.'
    },
    {
        isbn: '978-7-87960592-5', title: 'The Iron Giant',
        author: 'Ted Hughes', category: 'lit', genre: 'Literature',
        year: null, publisher: '-', pages: null, language: 'English',
        image: '/assets/covers/TheIronGiant.png', total: 1,
        description: "Ted Hughes's beloved children's classic about a giant metal robot and the boy who befriends him - a story of courage, friendship, and sacrifice."
    },
    {
        isbn: '978-6-97724274-2', title: 'How We Read: A Graphic Guide to Literacy',
        author: '-', category: 'edu', genre: 'Education',
        year: null, publisher: '-', pages: null, language: 'English',
        image: '/assets/covers/HowWeRead.png', total: 1,
        description: 'A graphic guide that explores how reading and literacy work - the science, history, and social impact of the written word - in an accessible comic format.'
    }
];

const STUDENTS = [
    { id: 'u1', studentNo: '02000150009', name: 'Student 1', email: 'student1@baliuag.sti.edu.ph', course: 'BS Information Technology', contact: '', fine: 0, status: 'active', notes: [] },
    { id: 'u2', studentNo: '02000167175', name: 'Student 2', email: 'student2@baliuag.sti.edu.ph', course: 'BS Computer Science', contact: '', fine: 0, status: 'active', notes: [] },
    { id: 'u3', studentNo: '02000362363', name: 'Student 3', email: 'student3@baliuag.sti.edu.ph', course: 'BS Information Technology', contact: '', fine: 0, status: 'active', notes: [] },
    { id: 'u4', studentNo: '02000426926', name: 'Student 4', email: 'student4@baliuag.sti.edu.ph', course: 'BS Business Administration', contact: '', fine: 0, status: 'active', notes: [] },
    { id: 'u5', studentNo: '02000772309', name: 'Student 5', email: 'student5@baliuag.sti.edu.ph', course: 'BS Information Technology', contact: '', fine: 0, status: 'active', notes: [] }
];

/* Usage data starts empty: the demo accounts begin from scratch.
   The five students above are the only accounts, all active, all fines zero. */

const ANNOUNCEMENTS = [
    { id: 1, date: 'Dec 18, 2026', message: 'Finals week library hours: open until 9:00 PM, Monday to Friday. Study rooms available on a first-come, first-served basis.', createdAt: '2026-12-18T01:00:00.000Z' },
    { id: 2, date: 'Dec 10, 2026', message: 'New batch of technical and business books added to the catalog — check the Technology and Business collections.', createdAt: '2026-12-10T01:00:00.000Z' },
    { id: 3, date: 'Nov 28, 2026', message: 'Overdue books must be settled before the semester ends. Fines accrue daily — renew early to avoid charges.', createdAt: '2026-11-28T01:00:00.000Z' }
];

function buildSeed() {
    return {
        meta: { seq: 5, seededAt: new Date().toISOString() },
        books: BOOKS.map(x => Object.assign({}, x)),
        users: STUDENTS.map(x => Object.assign({}, x, { notes: (x.notes || []).slice() })),
        borrowings: [],
        reservations: [],
        logs: [],
        announcements: ANNOUNCEMENTS.map(x => Object.assign({}, x))
    };
}

module.exports = { buildSeed };
