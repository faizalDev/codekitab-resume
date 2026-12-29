// Search pages: one per sample resume.
import { MORE } from './profiles-more.js';

const FIRST = [
  {
    slug: 'btech-cse-fresher-resume', sample: 'btech-cse', label: 'B.Tech CSE', skills: ['Java', 'Data Structures and Algorithms', 'SQL'],
    title: 'B.Tech CSE Fresher Resume Sample (ATS-Friendly, Free)', h1: 'B.Tech CSE fresher resume',
    desc: 'A one-page B.Tech Computer Science fresher resume you can edit and download free as PDF or Word. Made for campus placements and off-campus drives.',
    intro: 'Campus drives send recruiters hundreds of B.Tech resumes in one day. The ones that move forward show CGPA clearly, name the technologies used and prove them with projects. This sample does that on one page.',
    tips: [['Put CGPA next to your degree', 'Many companies filter on a cut-off such as 6.5 or 7.0 before anyone reads further.'], ['Pick your two or three best projects', 'A final-year project with a GitHub link is worth more than five tutorial clones.'], ['Show your problem solving', 'A line such as “Solved 300+ problems in Java” helps for service and product companies alike.']],
    list: 'Java or C++ or Python, Data Structures and Algorithms, OOP, DBMS and SQL, Operating Systems, Computer Networks, Git and GitHub, one web framework',
    faq: [['Should I write my 10th and 12th marks?', 'Write your 12th marks if they are good or if the company asks for them. Add 10th only when the form or the job post mentions it.'], ['How long should a B.Tech fresher resume be?', 'One page. Two pages are fine only after a few years of work.'], ['Do I need an internship?', 'No. Strong projects with clear points and links can take the place of an internship.']],
  },
  {
    slug: 'bca-fresher-resume', sample: 'bca', label: 'BCA', skills: ['HTML', 'JavaScript', 'SQL'],
    title: 'BCA Fresher Resume Sample (Free PDF and Word)', h1: 'BCA fresher resume',
    desc: 'BCA fresher resume format with projects, skills and education in the right order. Edit it in your browser and download it free as PDF or Word.',
    intro: 'A BCA resume competes with B.Tech resumes for the same trainee jobs, so practical work has to lead. This sample puts three small but finished projects in front, with numbers a recruiter can ask about.',
    tips: [['Lead with finished work', 'A live website for a local shop is a real project. Say what it did for the owner.'], ['Name the exact technologies', 'Write “PHP, MySQL, Bootstrap” and not “web technologies”.'], ['Write the full degree name once', 'Use “Bachelor of Computer Applications (BCA)” so both the long and short forms are found.']],
    list: 'HTML and CSS, JavaScript, PHP or Python or Java, SQL and MySQL, C or C++, Git, responsive design, basic data structures',
    faq: [['Which jobs can a BCA fresher apply for?', 'Junior web developer, trainee software engineer, technical support, software tester and data or MIS executive roles are common starting points.'], ['Can I use a college project?', 'Yes. Explain what you built yourself, the technologies you used and the result.'], ['Should I add a photo?', 'No, unless the employer asks. You can add one under Contact details. A photo does not help the software read your resume and takes space from your projects.']],
  },
  {
    slug: 'mca-fresher-resume', sample: 'mca', label: 'MCA', skills: ['Java', 'SQL', 'Data Structures and Algorithms'],
    title: 'MCA Fresher Resume Sample (ATS-Friendly Format)', h1: 'MCA fresher resume',
    desc: 'MCA fresher resume sample with an industry project, technical skills and certifications on one page. Edit and download free as PDF or Word.',
    intro: 'MCA students usually have one thing many freshers do not: a long industry project. This sample treats it like work experience and shows how it grew from a BCA base.',
    tips: [['Treat the industry project as experience', 'List the company, your role, the dates and what you delivered.'], ['Show both degrees', 'MCA first, then BCA or B.Sc., each with marks and year.'], ['Mention how your team worked', 'Sprints, code reviews and Jira tell a recruiter you can join a team quickly.']],
    list: 'Java or Python or C#, Spring Boot or Django or .NET, SQL, Data Structures and Algorithms, REST APIs, Git, Docker basics, Agile',
    faq: [['Should MCA or BCA come first?', 'Put the latest degree first. MCA goes above BCA.'], ['Can I hide a gap year?', 'Do not hide it. Keep the years honest and use the space to show courses or projects from that time.'], ['How many skills should I list?', 'Ten to twenty that you can answer questions on. Remove anything you would not want to be asked about.']],
  },
  {
    slug: 'python-developer-fresher-resume', sample: 'python-developer', label: 'Python developer', skills: ['Python', 'SQL', 'Data Structures and Algorithms'],
    title: 'Python Developer Fresher Resume Sample (Free)', h1: 'Python developer fresher resume',
    desc: 'Python developer resume for freshers with Django, FastAPI and automation projects. ATS-friendly, one page, free PDF and Word download.',
    intro: '“Python” alone is on almost every fresher resume. This sample shows where it was used: an API, an automation bot and a data report, each with its libraries named.',
    tips: [['Name the libraries', 'Django, FastAPI, Pandas and PyTest are the words recruiters search for, not only Python.'], ['Show that it runs', 'Mention Docker, a server or a live link. Deployed work stands out.'], ['Add tests', 'Even one line on PyTest tells a team you write code others can rely on.']],
    list: 'Python, Django or Flask or FastAPI, SQL and PostgreSQL, REST APIs, Pandas and NumPy, Git, Linux, PyTest, Docker',
    faq: [['Which projects suit a Python fresher?', 'A REST API with a database, an automation script that saves time, and a small data analysis cover the main kinds of Python work.'], ['Is Python enough to get a job?', 'Python with SQL, Git and one framework is a much stronger set than Python alone.'], ['Should I add data science skills?', 'Add them if you have used them in a project. For backend roles, keep the framework and database first.']],
  },
  {
    slug: 'java-developer-fresher-resume', sample: 'java-developer', label: 'Java developer', skills: ['Java', 'Data Structures and Algorithms', 'SQL'],
    title: 'Java Developer Fresher Resume Sample (Spring Boot)', h1: 'Java developer fresher resume',
    desc: 'Java developer resume for freshers with Spring Boot, Hibernate and MySQL projects. ATS-friendly one-page format, free PDF and Word download.',
    intro: 'Java job posts for freshers repeat the same words: Core Java, OOP, Spring Boot, Hibernate, SQL. This sample uses each of them where the work was really done.',
    tips: [['Separate Core Java from frameworks', 'List Java under languages, and Spring Boot and Hibernate under frameworks.'], ['Explain one hard problem', 'Double booking, parallel transfers or a slow query make good interview talking points.'], ['Use version names carefully', 'Write Java 17 only if you have used its features.']],
    list: 'Core Java, OOP, Collections and Multithreading, Spring Boot, Hibernate and JPA, JDBC, SQL and MySQL, REST APIs, Maven, JUnit, Git',
    faq: [['Do I need Spring Boot as a fresher?', 'Many Java backend posts mention it. If you have not learned it yet, a solid JDBC and Servlets project is still a fair start.'], ['Should I list DSA?', 'Yes, if you have practised it. Most Java interviews for freshers include data structures questions.'], ['Where do certificates go?', 'After projects and experience. One Java certificate is enough.']],
  },
  {
    slug: 'web-developer-fresher-resume', sample: 'web-developer', label: 'Web developer', skills: ['JavaScript', 'HTML', 'React'],
    title: 'Web Developer Fresher Resume Sample (React, MERN)', h1: 'Web developer fresher resume',
    desc: 'Web developer resume for freshers with React, Node.js and MongoDB projects. ATS-friendly, one page, free PDF and Word download.',
    intro: 'For web roles your links are your proof. This sample keeps a portfolio and GitHub link at the top and a link beside each project, in a plain layout that applicant software can read.',
    tips: [['Keep the resume plain', 'Show design skill on your portfolio. The resume has to survive software that reads only text.'], ['Measure something', 'A Lighthouse score, load time, orders or enquiries are easy numbers to collect.'], ['Check every link', 'Open each one in a private window before you apply.']],
    list: 'HTML, CSS, JavaScript, React, TypeScript, Node.js and Express, MongoDB or MySQL, REST APIs, Git, responsive design, Tailwind CSS or Bootstrap',
    faq: [['Is a portfolio website necessary?', 'It helps a lot. GitHub links with a clear README work if you do not have one yet.'], ['Can I list freelance work?', 'Yes. Treat it as experience and say what you delivered.'], ['Frontend or full stack?', 'Use the title in the job post when it honestly describes you.']],
  },
  {
    slug: 'data-analyst-fresher-resume', sample: 'data-analyst', label: 'Data analyst', skills: ['SQL', 'Excel', 'Data Science'],
    title: 'Data Analyst Fresher Resume Sample (Excel, SQL, Power BI)', h1: 'Data analyst fresher resume',
    desc: 'Data analyst resume for freshers from any degree, with Excel, SQL, Power BI and Python projects. ATS-friendly, free PDF and Word download.',
    intro: 'You do not need a computer science degree for analyst roles. You need proof that you can clean data and explain what it says. This sample from a commerce graduate shows how.',
    tips: [['Give the size of the data', '“52,000 records from 14 stores” is more convincing than “a large dataset”.'], ['End with a decision', 'Say what the analysis led to: a stock change, a saving, a recommendation.'], ['Name the Excel functions', 'Pivot tables, XLOOKUP and Power Query are searched for by name.']],
    list: 'Excel, SQL, Power BI or Tableau, Python with Pandas, statistics, data cleaning, dashboards, clear communication',
    faq: [['Can a B.Com. or BBA student become a data analyst?', 'Yes. Business knowledge helps, and Excel, SQL and one dashboard tool can be learned alongside your degree.'], ['Where do I find data for projects?', 'Public sources such as data.gov.in and Kaggle, or a survey you run yourself.'], ['Is Python required?', 'Not for every role. Excel and SQL come first, and Python widens your choices.']],
  },
];
export const PAGES = [
  ...FIRST.map((p) => ({ group: 'IT and software', ...p })),
  ...MORE.map(({ data, id, ...p }) => ({ sample: id, h1: p.label === 'Internship, no experience' ? 'Internship resume with no experience' : `${p.label} fresher resume`, ...p })),
];
export const GROUPS = [...new Set(PAGES.map((p) => p.group))];
export const HOME_FAQ = [
  ['Is this resume builder really free?', 'Yes. There is no login, payment or watermark, and you can download as many times as you like in PDF and Word.'],
  ['What makes a resume ATS-friendly?', 'Applicant tracking systems read text. These templates use one column, normal headings, real selectable text and standard fonts, with no tables, icons or skill bars that can scramble the reading order. A photo is optional and off unless you add one.'],
  ['Where is my information saved?', 'In your own browser, on your device. Your resume is not uploaded to CodeKitab. We only count things like how many resumes are downloaded, without any personal details. To move to another phone or computer, download a backup file and open it there.'],
  ['Can I make more than one resume?', 'Yes, up to 20. Keep one for each kind of job. A new one starts with your contact details and education already filled in.'],
  ['Should I send PDF or Word?', 'Follow the job post. If it does not say, send the PDF. Use the Word file when a portal asks for .doc or .docx.'],
  ['Why is there no ATS score?', 'Every company sets up its own system, so no website can know your real score. The checklist shows specific things you can fix, and the job match compares your resume with the actual job post.'],
  ['Should freshers add a photo, date of birth or father’s name?', 'Not unless the employer asks for them. Use the space for projects and skills. If an employer asks for a photo, you can add one under Contact details.'],
];
