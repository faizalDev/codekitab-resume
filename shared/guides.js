// Guides for students, written as search pages. A block is a paragraph, or an array for a list.
// Change UPDATED when page text changes: search engines ignore dates that move for no reason.
import { SAMPLES } from './samples.js';
import { PAGES, GROUPS } from './pages.js';

export const UPDATED = '2026-12-29';
const inGroup = (g) => PAGES.filter((p) => p.group === g);

export const GUIDES = [
  {
    slug: 'resume-format-for-freshers', label: 'Resume format for freshers', samples: ['btech-cse', 'bca', 'accountant', 'internship'],
    title: 'Resume Format for Freshers: What to Write, in Order', h1: 'Resume format for freshers',
    desc: 'The right resume format for freshers in India: which sections to include, in what order, what to leave out, font size and length. With free samples.',
    intro: 'A fresher resume is one page with your contact details, a short summary, education, skills and projects, in that order. Recruiters look at each one for only a short time, so put the facts they check first near the top.',
    sections: [
      ['The order that works', [['Name, job title you want, phone, email, city and LinkedIn', 'Summary of 2 or 3 lines', 'Education, latest first, with marks and passing year', 'Skills, grouped by type', 'Projects, with 2 to 4 points each', 'Internship or work experience, if you have any', 'Certifications, achievements and positions of responsibility', 'Languages you speak'], 'If you have an internship that matches the job, move it above projects. If your marks are low but your projects are strong, move projects above education.']],
      ['How long should it be?', ['One page. If it does not fit, remove the weakest project before you reduce the text size. Body text smaller than 9 points is hard to read on paper.']],
      ['Font, size and margins', [['Font: Calibri, Arial or Times New Roman', 'Body text: 10 to 11 points', 'Your name: 20 to 28 points', 'Margins: 1.5 to 2 cm on each side', 'Colour: one dark colour at most, for headings']]],
      ['How to write a project', ['Start each point with an action word, name the tool you used and give a number.', ['Weak: “Worked on a library project using PHP.”', 'Better: “Built a library system in PHP and MySQL that manages 3,000 books and 400 members.”']]],
      ['What to leave out', [['Father’s name, date of birth, marital status, religion and full home address', 'A photo, unless the employer asks for one', 'Skill bars and star ratings, because nobody knows what 4 out of 5 stars in Java means', 'An “Objective” that could be on anyone’s resume', 'Hobbies that say nothing about the job, such as watching movies'], 'Private companies do not usually need a signed declaration. Add one only when the employer or your college format asks for it.']],
      ['Check it before you send it', [['Call the phone number on it and send a mail to the address', 'Open every link in a private browser window', 'Ask one friend to read it for spelling', 'Name the file with your own name, such as Riya-Sharma-Resume.pdf']]],
    ],
    faq: [['Is a CV different from a resume?', 'In India most employers use the two words for the same thing. A long academic CV is needed only for research and teaching posts in colleges.'], ['Should I write 10th marks?', 'Add them only if the job post or form asks. Your degree and 12th marks are usually enough.'], ['Can I use the same resume for every job?', 'Keep one main resume, then change the summary and the order of skills for each type of job.']],
  },
  {
    slug: 'ats-friendly-resume', label: 'ATS-friendly resume', samples: ['java-developer', 'data-analyst', 'software-tester', 'hr'],
    title: 'ATS-Friendly Resume: How to Make One for Free', h1: 'How to make an ATS-friendly resume',
    desc: 'What an ATS-friendly resume is, which layouts break, how to use keywords honestly and a one-minute test you can do yourself. With free samples.',
    intro: 'An applicant tracking system (ATS) is the software companies use to store and search applications. An ATS-friendly resume is one the software can read correctly: plain text, one column, normal headings and the same words as the job post.',
    sections: [
      ['What the software does', ['It pulls the text out of your file, tries to sort it into fields such as name, education and skills, and lets recruiters search and filter. In most companies a person still decides. The usual problem is not a robot rejecting you. It is your details being jumbled or missing when a recruiter searches.']],
      ['What can break your resume', [['Two or three columns, which can be read across instead of down', 'Tables and text boxes', 'Contact details placed in the page header or footer', 'Icons in place of words, such as a phone symbol with no label', 'A resume saved as a picture or scanned from paper', 'Unusual headings such as “My journey” in place of “Education”']]],
      ['Test it yourself in one minute', [['Open your PDF on a computer', 'Select everything and copy it', 'Paste it into Notepad', 'Read it from top to bottom'], 'If the text is complete and in the right order, most systems can read it. If lines are mixed up or missing, change the layout.']],
      ['Use the words in the job post', ['If the post says “REST APIs” and your resume says “web services”, a search may miss you. Use the same term when it is true for you. Write the long and short form once, such as “Data Structures and Algorithms (DSA)”.', 'Do not paste keywords in white text or list skills you do not have. Recruiters see the text too, and the interview will test it.']],
      ['PDF or Word?', ['Follow the job post. If it does not say, send a PDF made from text, which looks the same on every device. Keep a Word copy for portals that ask for .doc or .docx.']],
      ['Can you trust an ATS score?', ['Treat it as a rough guide. Each company sets up its own software and searches, so a website cannot know the score you would get there. Fix specific problems: missing skills, unclear points and layout that breaks.']],
    ],
    faq: [['Are resumes made in Canva ATS-friendly?', 'Some are and some are not. It depends on the layout. Use a one-column design and do the copy and paste test on the PDF.'], ['Does a photo make a resume fail?', 'Usually the software just ignores it. It still takes space, so add one only when the employer asks.'], ['Do colours matter to an ATS?', 'No. It reads text, not colour. Keep the text dark enough to read when printed.']],
  },
  {
    slug: 'resume-summary-for-freshers', label: 'Resume summary examples', samples: ['python-developer', 'mba-marketing', 'teacher', 'nurse'],
    title: `Resume Summary for Freshers: ${PAGES.length} Examples to Adapt`, h1: 'Resume summary for freshers, with examples',
    desc: `${PAGES.length} resume summary examples for freshers: B.Tech, BCA, MCA, MBA, B.Com, B.Ed, nursing and more. Plus a simple formula to write your own.`,
    intro: 'A resume summary is 2 or 3 lines at the top that say what you studied, what you can do and which job you want. For a fresher it does the job of the old “career objective”, but it talks about what you offer.',
    sections: [
      ['A formula you can follow', [['Who you are: your degree and stream', 'What you can do: two or three skills from the job post', 'Proof: one project, internship or number', 'What you want: the exact job title'], 'Aim for 25 to 50 words. Leave out “I” and “my”, and words anyone can claim, such as hardworking or passionate.']],
      ['Objective or summary?', ['An objective says what you want: “Seeking a challenging position in a reputed organisation.” It tells the recruiter nothing about you. A summary gives them a reason to read on. Use a summary, and end it with the role you want.']],
      ...GROUPS.map((g) => [`Examples: ${g}`, inGroup(g).map((p) => ({ link: p, text: SAMPLES[p.sample].summary }))]),
      ['Make it yours', ['Change every fact in an example to your own. A recruiter may ask about each number, so write only what you can explain.']],
    ],
    faq: [['Does a fresher need a summary?', 'It helps when your degree does not make the job obvious, such as a B.Com graduate applying for data analyst roles. If space is short, keep it to two lines.'], ['Should I change it for each job?', 'Yes. Change the job title and the skills to match the post. It takes a minute.'], ['Where does it go?', 'Right under your name and contact details, before education.']],
  },
  {
    slug: 'skills-for-resume-freshers', label: 'Skills for a fresher resume', samples: ['web-developer', 'data-scientist', 'civil-engineer', 'digital-marketing'],
    title: `Skills to Put on a Resume for Freshers: ${PAGES.length} Profiles`, h1: 'Skills to put on a fresher resume',
    desc: `Skills to write on a fresher resume for ${PAGES.length} profiles, from software and data to accounts, teaching and nursing. How many to list and how to group them.`,
    intro: 'List 8 to 15 skills that match the job and that you can answer questions on. Put tools and technical skills in the skills section, and show people skills through your projects and achievements.',
    sections: [
      ['How to choose', [['Read three job posts for the role you want', 'Write down the skills that appear in at least two of them', 'Keep the ones you have used in a project, course or internship', 'Learn one that is missing, then add it']]],
      ['How to group them', ['Short groups are easier to scan than one long line. For example: “Languages: Java, SQL” on one line and “Tools: Git, Postman” on the next.']],
      ...GROUPS.map((g) => [`Skills by profile: ${g}`, inGroup(g).map((p) => ({ link: p, text: p.list + '.' }))]),
      ['Communication, teamwork and leadership', ['Anyone can write these words, so prove them. “Led a team of 8 for the annual tech fest” shows leadership. “Presented the project to 60 students” shows communication.']],
      ['Should you write basic computer skills?', ['For software jobs, no: MS Office and internet browsing are assumed. For accounts, office and teaching jobs, name the exact tools, such as Excel pivot tables or Tally Prime.']],
    ],
    faq: [['How many skills should a fresher list?', 'Between 8 and 15 is enough for most roles. A list of 30 makes a recruiter doubt all of them.'], ['Should I write beginner or expert next to a skill?', 'No. Leave the level out, or show it with what you built.'], ['Can I add a skill I am learning now?', 'Yes, if you can already answer basic questions on it. Otherwise wait until you have used it once.']],
  },
];
