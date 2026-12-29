// Seven sample resumes. People, colleges, companies and links are invented.
import { normalise } from './model.js';
import { MORE } from './profiles-more.js';

const person = (name, user, city, headline) => ({
  name, headline, city, phone: '+91 98765 43210', email: `${user}@example.com`,
  linkedin: `linkedin.com/in/${user.split('.')[0]}-demo`, github: `github.com/${user.split('.')[0]}-demo`,
});
const skills = (o) => Object.entries(o).map(([group, items]) => ({ group, items }));
const j = (...a) => a.join('\n');

export const SAMPLES = {
  'btech-cse': normalise({
    basics: person('Riya Sharma', 'riya.sharma', 'Pune, Maharashtra', 'Software Developer (Fresher)'),
    summary: 'Final-year B.Tech Computer Science student with hands-on experience building web applications in Java and React. Solved 300+ data structures problems and completed a two-month backend internship. Looking for an entry-level software developer role.',
    education: [
      { degree: 'B.Tech, Computer Science and Engineering', school: 'Sahyadri Institute of Technology, Pune', from: '2023', to: '2027', score: 'CGPA: 8.6/10', coursework: 'Data Structures, DBMS, Operating Systems, Computer Networks, OOP' },
      { degree: 'Class 12 (CBSE), PCM', school: 'Greenfield Public School, Nashik', to: '2023', score: '91.4%' },
    ],
    skills: skills({ Languages: 'Java, Python, JavaScript, SQL', Frameworks: 'Spring Boot, React, Node.js', Databases: 'MySQL, MongoDB', Tools: 'Git, GitHub, Postman, Docker, Linux' }),
    projects: [
      { name: 'Campus Placement Portal', tech: 'Spring Boot, React, MySQL', link: 'github.com/riya-demo/placement-portal', date: '2026-04', bullets: j('Built a portal where 420 students apply to campus drives and track their status in one place', 'Designed 14 REST APIs with role-based login for students, companies and the placement cell', 'Reduced shortlist preparation from 2 days to under 1 hour with automatic eligibility filters') },
      { name: 'Smart Attendance System', tech: 'Python, OpenCV, SQLite', link: 'github.com/riya-demo/smart-attendance', date: '2025-11', bullets: j('Developed a face-recognition attendance app that marks a class of 60 in about 3 minutes', 'Tested on 1,200 images and reached 94% recognition accuracy in classroom light') },
    ],
    experience: [{ role: 'Backend Developer Intern', company: 'Nimbus Softworks', place: 'Pune', from: '2026-05', to: '2026-07', bullets: j('Developed 6 Spring Boot endpoints for the order module of a retail billing product', 'Wrote 45 JUnit tests that raised module coverage from 52% to 78%') }],
    certifications: [{ name: 'Oracle Certified Foundations Associate, Java', issuer: 'Oracle', date: '2026-02' }],
    achievements: j('Ranked 2nd among 85 teams in the Smart Campus Hackathon 2026', 'Solved 300+ problems on LeetCode in Java'),
    positions: 'Led the college coding club and organised 5 workshops for 200+ juniors',
    languages: 'English, Hindi, Marathi',
  }),
  bca: normalise({
    basics: person('Aman Verma', 'aman.verma', 'Lucknow, Uttar Pradesh', 'Junior Web Developer'),
    summary: 'BCA final-year student who builds responsive websites and small PHP and MySQL applications. Delivered two live websites for local businesses. Looking for a junior web developer or trainee software role.',
    education: [
      { degree: 'Bachelor of Computer Applications (BCA)', school: 'Awadh College of Computer Studies, Lucknow', from: '2024', to: '2027', score: 'CGPA: 8.1/10', coursework: 'Web Technologies, DBMS, Data Structures, Software Engineering' },
      { degree: 'Class 12 (UP Board), Science', school: 'City Inter College, Lucknow', to: '2024', score: '82%' },
    ],
    skills: skills({ Languages: 'JavaScript, PHP, C, SQL', Web: 'HTML, CSS, Bootstrap, jQuery, Responsive Design', Databases: 'MySQL', Tools: 'Git, GitHub, VS Code, Figma' }),
    projects: [
      { name: 'Library Management System', tech: 'PHP, MySQL, Bootstrap', link: 'github.com/aman-demo/library', date: '2026-03', bullets: j('Built a system to manage 3,000 books, member records, issue dates and late fines', 'Designed a normalised database of 9 tables and added search by title, author and subject', 'Tested with 40 students and fixed 18 reported issues before the final demo') },
      { name: 'Tiffin Service Website', tech: 'HTML, CSS, JavaScript', link: 'github.com/aman-demo/tiffin', date: '2025-10', bullets: j('Designed and launched a mobile-friendly website for a local tiffin service', 'Added a WhatsApp order button that brought in 60+ enquiries in the first month') },
      { name: 'Quiz App', tech: 'JavaScript, JSON', link: 'github.com/aman-demo/quiz', date: '2025-05', bullets: j('Created a timed quiz app with 150 questions across 5 subjects', 'Added a score history that works offline using browser storage') },
    ],
    certifications: [{ name: 'Responsive Web Design', issuer: 'freeCodeCamp', date: '2025-08' }],
    achievements: j('Won 1st prize in the inter-college web design contest 2026 (32 teams)'),
    positions: 'Coordinated the technical team of 8 students for the annual IT fest',
    languages: 'English, Hindi',
  }),
  mca: normalise({
    basics: person('Sneha Kulkarni', 'sneha.kulkarni', 'Bengaluru, Karnataka', 'Software Engineer (MCA Fresher)'),
    summary: 'MCA student with a BCA background and strong skills in Java, SQL and full-stack development. Completed a six-month industry project used by a 25-person team. Looking for a graduate software engineer role.',
    education: [
      { degree: 'Master of Computer Applications (MCA)', school: 'Kaveri Institute of Information Technology, Bengaluru', from: '2025', to: '2027', score: 'CGPA: 8.9/10' },
      { degree: 'Bachelor of Computer Applications (BCA)', school: 'Deccan Degree College, Belagavi', from: '2022', to: '2025', score: '84%' },
    ],
    skills: skills({ Languages: 'Java, JavaScript, Python, SQL', Frameworks: 'Spring Boot, Hibernate, Angular', Databases: 'PostgreSQL, MySQL, Redis', Tools: 'Git, Maven, Docker, Jenkins, Jira', Concepts: 'OOP, Data Structures and Algorithms, REST APIs, Agile' }),
    projects: [
      { name: 'Employee Leave Management', tech: 'Spring Boot, Angular, PostgreSQL', link: 'github.com/sneha-demo/leave-app', date: '2026-09', bullets: j('Developed a leave and approval system now used by a 25-person company team', 'Implemented JWT login and 3 access levels for staff, managers and HR', 'Reduced approval time from 2 days of email to a few minutes with instant notifications') },
      { name: 'Online Exam Platform', tech: 'Java, Spring Boot, MySQL', link: 'github.com/sneha-demo/exam', date: '2026-02', bullets: j('Built an exam platform with random question sets, a timer and automatic results', 'Tested with 200 virtual users and cut page response time by 40% with Redis caching') },
    ],
    experience: [{ role: 'Project Trainee', company: 'Tungabhadra Tech', place: 'Bengaluru', from: '2026-04', to: '2026-09', bullets: j('Delivered 11 user stories in two-week sprints with a team of 5', 'Resolved 30+ defects and documented the release steps for new joiners') }],
    certifications: [{ name: 'AWS Certified Cloud Practitioner', issuer: 'Amazon Web Services', date: '2026-06' }],
    achievements: 'Ranked 3rd in the university in BCA final examinations',
    languages: 'English, Kannada, Hindi, Marathi',
  }),
  'python-developer': normalise({
    basics: person('Arjun Nair', 'arjun.nair', 'Kochi, Kerala', 'Python Developer (Fresher)'),
    summary: 'Python developer and recent B.Sc. Computer Science graduate who builds REST APIs, automation scripts and data tools with Django, FastAPI and Pandas. Looking for a junior Python or backend developer role.',
    education: [{ degree: 'B.Sc. Computer Science', school: 'Malabar College of Science, Kochi', from: '2023', to: '2026', score: 'CGPA: 8.3/10', coursework: 'Python Programming, DBMS, Data Structures, Computer Networks' }],
    skills: skills({ Languages: 'Python, SQL, JavaScript, Bash', Frameworks: 'Django, FastAPI, Flask, Pandas, NumPy', Databases: 'PostgreSQL, MySQL, Redis', Tools: 'Git, Docker, Linux, Postman, PyTest', Concepts: 'REST APIs, OOP, Unit Testing, Web Scraping' }),
    projects: [
      { name: 'Expense Tracker API', tech: 'FastAPI, PostgreSQL, Docker', link: 'github.com/arjun-demo/expense-api', date: '2026-05', bullets: j('Built a REST API with 18 endpoints for expenses, budgets and monthly reports', 'Wrote 62 PyTest cases with 91% coverage and automated them on every push', 'Deployed with Docker on a Linux server with HTTPS and daily database backups') },
      { name: 'Price Alert Bot', tech: 'Python, BeautifulSoup, SQLite', link: 'github.com/arjun-demo/price-bot', date: '2026-01', bullets: j('Automated price checks for 150 products every hour and sent alerts on Telegram', 'Reduced failed requests from 12% to 2% with retries and rate limits') },
      { name: 'Student Result Analyser', tech: 'Pandas, Matplotlib', link: 'github.com/arjun-demo/results', date: '2025-08', bullets: j('Analysed 5 years of results (9,000 records) to find subjects with falling pass rates', 'Generated a one-click PDF report now used by 2 departments') },
    ],
    experience: [{ role: 'Python Intern', company: 'Backwater Labs', place: 'Remote', from: '2026-06', to: '2026-08', bullets: j('Automated a weekly sales report in Pandas, saving the team 4 hours a week', 'Fixed 15 bugs in a Django admin tool used by the support team') }],
    certifications: [{ name: 'PCEP: Certified Entry-Level Python Programmer', issuer: 'Python Institute', date: '2025-12' }],
    languages: 'English, Malayalam, Hindi',
  }),
  'java-developer': normalise({
    basics: person('Priya Iyer', 'priya.iyer', 'Chennai, Tamil Nadu', 'Java Developer (Fresher)'),
    summary: 'B.E. Information Technology graduate focused on Java backend development with Spring Boot, Hibernate and MySQL. Strong in OOP and data structures with 350+ problems solved. Looking for a junior Java developer role.',
    education: [
      { degree: 'B.E., Information Technology', school: 'Marina Engineering College, Chennai', from: '2022', to: '2026', score: 'CGPA: 8.7/10', coursework: 'OOP with Java, DBMS, Data Structures, Software Engineering' },
      { degree: 'Class 12 (State Board)', school: 'Vidya Higher Secondary School, Chennai', to: '2022', score: '93%' },
    ],
    skills: skills({ Languages: 'Java, SQL, JavaScript', Frameworks: 'Spring Boot, Spring MVC, Hibernate, JUnit', Databases: 'MySQL, Oracle', Tools: 'Git, Maven, IntelliJ IDEA, Postman, Docker', Concepts: 'OOP, Data Structures and Algorithms, Multithreading, REST APIs' }),
    projects: [
      { name: 'Online Banking Backend', tech: 'Spring Boot, Hibernate, MySQL', link: 'github.com/priya-demo/banking', date: '2026-03', bullets: j('Developed account, transfer and statement services with 20 REST endpoints', 'Implemented transaction handling that kept balances correct in tests of 1,000 parallel transfers', 'Secured the API with Spring Security, JWT and hashed passwords') },
      { name: 'Bus Ticket Booking System', tech: 'Java, JDBC, Servlets, MySQL', link: 'github.com/priya-demo/bus-booking', date: '2025-09', bullets: j('Built seat selection, booking and cancellation for 12 routes and 40 buses', 'Prevented double booking by locking seats during payment') },
    ],
    experience: [{ role: 'Java Trainee', company: 'Coromandel Systems', place: 'Chennai', from: '2026-01', to: '2026-04', bullets: j('Developed 4 report screens in Spring MVC for an inventory product', 'Improved a slow stock query from 6 seconds to under 1 second by adding indexes') }],
    certifications: [{ name: 'Oracle Certified Professional, Java SE 17 Developer', issuer: 'Oracle', date: '2026-05' }],
    achievements: j('Solved 350+ data structures problems in Java', 'Won the department coding contest in 2025 among 110 participants'),
    languages: 'English, Tamil, Hindi',
  }),
  'web-developer': normalise({
    basics: { ...person('Karan Mehta', 'karan.mehta', 'Ahmedabad, Gujarat', 'Frontend / MERN Developer (Fresher)'), website: 'karan.example.com' },
    summary: 'Web developer who builds fast, responsive sites with React, Node.js and MongoDB. Launched 4 live projects, including a store for a local business. Looking for a junior frontend or full-stack developer role.',
    education: [{ degree: 'B.Sc. Information Technology', school: 'Sabarmati College, Ahmedabad', from: '2023', to: '2026', score: 'CGPA: 7.9/10' }],
    skills: skills({ Languages: 'JavaScript, TypeScript, HTML, CSS', Frontend: 'React, Next.js, Redux, Tailwind CSS, Responsive Design', Backend: 'Node.js, Express, MongoDB, REST APIs', Tools: 'Git, GitHub, Figma, Postman, Vercel' }),
    projects: [
      { name: 'Handicraft Store', tech: 'Next.js, Node.js, MongoDB', link: 'github.com/karan-demo/craft-store', date: '2026-06', bullets: j('Built an online store with 120 products, a cart, UPI payments and an admin panel', 'Improved the Lighthouse performance score from 61 to 96 with image and code splitting', 'Handled 80+ orders for a local seller in the first 2 months') },
      { name: 'Task Board', tech: 'React, Redux, Express', link: 'github.com/karan-demo/task-board', date: '2026-01', bullets: j('Created a drag-and-drop board with live updates for teams of up to 10', 'Added keyboard controls and screen-reader labels to every action') },
      { name: 'Weather Dashboard', tech: 'React, REST API', link: 'github.com/karan-demo/weather', date: '2025-07', bullets: j('Designed a 7-day forecast dashboard for 30 Indian cities', 'Reduced API calls by 70% with browser caching') },
    ],
    experience: [{ role: 'Freelance Web Developer', company: 'Self-employed', place: 'Ahmedabad', from: '2025-08', to: 'present', bullets: j('Delivered 3 business websites on time and trained owners to update them', 'Increased enquiries by 35% for a coaching centre with a faster landing page') }],
    certifications: [{ name: 'Front End Development Libraries', issuer: 'freeCodeCamp', date: '2025-11' }],
    languages: 'English, Gujarati, Hindi',
  }),
  'data-analyst': normalise({
    basics: person('Fatima Khan', 'fatima.khan', 'Hyderabad, Telangana', 'Data Analyst (Fresher)'),
    summary: 'B.Com. graduate turned data analyst with practical skills in Excel, SQL, Power BI and Python. Built dashboards on real sales and survey data. Looking for an entry-level data analyst or business analyst role.',
    education: [{ degree: 'B.Com. (Computer Applications)', school: 'Charminar Degree College, Hyderabad', from: '2023', to: '2026', score: 'CGPA: 8.4/10', coursework: 'Business Statistics, DBMS, Accounting, Economics' }],
    skills: skills({ Analysis: 'Excel, SQL, Python, Statistics, Data Cleaning', Visualisation: 'Power BI, Tableau, Matplotlib', 'Excel skills': 'Pivot Tables, XLOOKUP, Power Query, Charts', Libraries: 'Pandas, NumPy, Seaborn', Databases: 'MySQL, PostgreSQL' }),
    projects: [
      { name: 'Retail Sales Dashboard', tech: 'Power BI, SQL, Excel', link: 'github.com/fatima-demo/retail-sales', date: '2026-04', bullets: j('Analysed 52,000 sales records from 14 stores to find the products behind 80% of revenue', 'Built an interactive Power BI dashboard with 9 KPIs, filters by city and monthly trends', 'Identified 3 slow-moving categories and recommended a stock cut of 18%') },
      { name: 'Customer Churn Analysis', tech: 'Python, Pandas, Seaborn', link: 'github.com/fatima-demo/churn', date: '2025-12', bullets: j('Cleaned 7,000 customer records and handled missing and duplicate values', 'Visualised churn by plan and tenure, showing that new customers leave 2.5 times more often') },
      { name: 'Student Survey Report', tech: 'Excel, Google Sheets', link: 'github.com/fatima-demo/survey', date: '2025-06', bullets: j('Designed a survey and collected 480 responses on study habits', 'Presented findings to faculty using pivot tables and 6 charts') },
    ],
    experience: [{ role: 'Data Analyst Intern', company: 'Deccan Retail Insights', place: 'Hyderabad', from: '2026-05', to: '2026-07', bullets: j('Automated the weekly MIS report in Excel, cutting the work from 5 hours to 40 minutes', 'Wrote 25 SQL queries to answer questions from the sales team') }],
    certifications: [{ name: 'Google Data Analytics Certificate', issuer: 'Coursera', date: '2026-01' }],
    languages: 'English, Hindi, Telugu, Urdu',
  }),
};
const look = { 'btech-cse': ['classic', 'black'], bca: ['modern', 'indigo'], mca: ['compact', 'navy'], 'python-developer': ['timeline', 'teal'], 'java-developer': ['banner', 'navy'], 'web-developer': ['bold', 'orange'], 'data-analyst': ['shaded', 'maroon'] };
for (const [id, [template, accent]] of Object.entries(look)) Object.assign(SAMPLES[id].style, { template, accent });
for (const m of MORE) SAMPLES[m.id] = normalise(m.data);
