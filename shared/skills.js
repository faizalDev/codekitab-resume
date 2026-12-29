// Known skills for the job match. Format: Name|other spellings. A leading "=" means match upper/lower
// case exactly, for names that are also ordinary words (Go, Excel, REST).
import { plainText } from './model.js';

const RAW = {
  'Programming languages': 'Python|python3; Java|core java|java 8|java 17; =C; C++|cpp; C#|c sharp; JavaScript|=JS|ES6; TypeScript; =Go~|golang; =R~; PHP; Kotlin; =Swift; Ruby; =Rust; Scala; Dart; SQL|=T-SQL|PL/SQL; Bash|shell script|shell scripting; HTML|HTML5; CSS|CSS3; MATLAB',
  'Frameworks and libraries': 'React|react.js|reactjs; React Native; Angular|angularjs; Vue|vue.js|vuejs; Next.js|nextjs; Node.js|nodejs|node js; =Express|express.js|expressjs; Django; Flask; FastAPI; Spring Boot|springboot; =Spring|spring framework|spring mvc; Hibernate|=JPA; =.NET|dotnet|asp.net; Laravel; jQuery; Bootstrap; Tailwind CSS|tailwind; Redux; Flutter; Android|android sdk; NumPy; Pandas; Matplotlib; Seaborn; Scikit-learn|sklearn; TensorFlow; Keras; PyTorch; OpenCV; =JDBC; Servlets|servlet|=JSP',
  'Databases': 'MySQL; PostgreSQL|postgres; MongoDB|=mongo; Oracle|oracle db; SQL Server|=MSSQL; SQLite; Redis; Firebase|firestore; NoSQL; DBMS|=RDBMS|relational database|relational databases|database management',
  'Tools and cloud': 'Git; GitHub; GitLab; Docker; Kubernetes|=K8s; Jenkins; CI/CD|continuous integration; AWS|amazon web services; Azure; =GCP|google cloud; Linux|unix|ubuntu; Jira; Postman; Maven; Gradle; VS Code; Figma; Swagger|openapi; Kafka; Terraform; Nginx; Selenium; JUnit; PyTest; Jest; Cypress; Playwright',
  'Data and analytics': '=Excel|ms excel|microsoft excel|advanced excel; Power BI|powerbi; Tableau; Machine Learning|=ML; Deep Learning; =NLP|natural language processing; Generative AI|=GenAI|gen ai|=LLM|=LLMs|large language models; Artificial Intelligence|=AI; Data Analysis|data analytics; Data Visualization|data visualisation; Data Cleaning|data cleansing|data wrangling; Statistics|statistical analysis; Data Science; =ETL; Hadoop; Apache Spark|pyspark; Pivot Tables|pivot table; =VLOOKUP|=XLOOKUP; Google Sheets; Dashboards|dashboard',
  'Concepts': 'Data Structures and Algorithms|data structures|algorithms|=DSA|data structures & algorithms; OOP|=OOPs|object oriented programming|object-oriented programming|object oriented|object-oriented|=OOPS; REST APIs|=REST|rest api|restful|restful apis|restful api; GraphQL; Microservices|microservice; System Design; Operating Systems|operating system; Computer Networks|computer networking|networking; =SDLC|software development life cycle; Agile|scrum; Unit Testing|unit tests; Manual Testing; Automation Testing|test automation|automated testing; API Testing; Debugging; Responsive Design|responsive web design|responsive; Web Development; Multithreading|concurrency; Design Patterns; Authentication|=JWT|oauth; Test Cases|test case; Cloud Computing; Cyber Security|cybersecurity',
  'Business and marketing': 'Tally|tally prime|tally erp; =GST|gst returns|=GSTR; =TDS; Bookkeeping|book keeping; Bank Reconciliation; Payroll; Accounts Payable|accounts receivable; =SEO|search engine optimization|search engine optimisation; Google Ads|adwords|=PPC; Meta Ads|facebook ads; Social Media Marketing|social media; Email Marketing; Content Writing|content creation|copywriting; Google Analytics|=GA4; Digital Marketing; Market Research; Canva; WordPress; =CRM|salesforce; Negotiation; Recruitment|talent acquisition|recruiting; Sourcing; Onboarding; PowerPoint|power point; MS Word|microsoft word; Photoshop; Illustrator',
  'Engineering': 'AutoCAD; SolidWorks; CATIA; ANSYS; =GD&T; CNC|cnc programming; Quality Control|quality assurance; Lean Manufacturing|=5S|six sigma; Revit; STAAD Pro|staad; ETABS; Surveying; Quantity Estimation|estimation and costing|quantity surveying; Site Supervision; MS Project|primavera; Embedded C|embedded systems; Arduino; STM32; ESP32; PCB Design|kicad; =VLSI; =PLC|scada; =IoT|internet of things',
  'Teaching and healthcare': 'Lesson Planning|lesson plans|lesson plan; Classroom Management; =CTET|=TET; Google Classroom; Patient Care|bedside care; Vital Signs|vitals; Medication Administration; IV Cannulation; Infection Control; Basic Life Support|=BLS; First Aid; Wound Dressing|wound care',
  'People skills': 'Communication|communication skills; Teamwork|team player|collaboration|collaborate; Problem Solving|problem-solving; Leadership; Time Management; Presentation|presentation skills; Analytical Skills|analytical thinking|analytical',
};
// Having the skill on the left also covers the one on the right
const IMPLIES = {
  MySQL: ['SQL', 'DBMS'], PostgreSQL: ['SQL', 'DBMS'], SQLite: ['SQL'], 'SQL Server': ['SQL', 'DBMS'], MongoDB: ['NoSQL'], Firebase: ['NoSQL'],
  GitHub: ['Git'], GitLab: ['Git'], 'Next.js': ['React'], 'Spring Boot': ['Spring'], 'Node.js': ['JavaScript'], React: ['JavaScript'], 'Deep Learning': ['Machine Learning'],
  'VLOOKUP': ['Excel'], 'Pivot Tables': ['Excel'], Selenium: ['Automation Testing'], JUnit: ['Unit Testing'], PyTest: ['Unit Testing'], Jest: ['Unit Testing'],
};
// Words that find the right CodeKitab book in the live store, for a missing skill
const BOOK = {
  Python: ['python programming'], Java: ['java programming'], C: ['c programming for'], 'C++': ['c++ programming'], JavaScript: ['javascript'], TypeScript: ['typescript'], SQL: ['sql for'],
  DBMS: ['dbms'], MySQL: ['sql for', 'dbms'], PostgreSQL: ['sql for', 'dbms'], Oracle: ['sql for'], 'SQL Server': ['sql for'], HTML: ['html'], CSS: ['html'], 'Responsive Design': ['html'], 'Web Development': ['full-stack', 'html'], Bootstrap: ['html'],
  React: ['react', 'javascript'], 'Node.js': ['node', 'javascript'], Express: ['node', 'javascript'],
  'Data Structures and Algorithms': ['dsa'], OOP: ['java programming', 'c++ programming'], 'Data Science': ['data science'], Pandas: ['data science'], NumPy: ['data science'], Matplotlib: ['data science'], Seaborn: ['data science'], 'Data Cleaning': ['data science'],
  'Data Analysis': ['data analytics', 'data science'], 'Data Visualization': ['data analytics', 'data science'], Statistics: ['data science'], 'Machine Learning': ['machine learning', 'data science'], 'Scikit-learn': ['machine learning', 'data science'],
  'Deep Learning': ['deep learning'], TensorFlow: ['deep learning'], PyTorch: ['deep learning'], 'Generative AI': ['generative ai'], 'Artificial Intelligence': ['artificial intelligence'], Excel: ['excel'], 'Power BI': ['power bi'],
  Git: ['git'], GitHub: ['git'], Linux: ['linux'], Bash: ['linux'], 'Operating Systems': ['operating system'], 'Computer Networks': ['computer network'], 'Manual Testing': ['software testing'], 'Automation Testing': ['software testing'], Selenium: ['software testing'], 'Unit Testing': ['software testing'], 'Test Cases': ['software testing'],
};

const rx = (s) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&').replace(/ /g, '\\s+');
export const SKILLS = Object.entries(RAW).flatMap(([group, list]) => list.split(';').map((entry) => {
  const alts = entry.trim().split('|');
  // "~" = only when used like a language name: "Go, Python", "R programming"
  const tests = alts.map((a) => {
    const exact = a.startsWith('='), strict = a.endsWith('~');
    const w = a.replace(/^=|~$/g, '');
    return new RegExp(`(?<![A-Za-z0-9+#.&])${rx(w)}(?![A-Za-z0-9+#&])${strict ? '(?=\\s*(?:[,/);|]|\\.?\\s*$|\\.\\s|programming|language|developer|and\\s+[A-Z]))' : ''}`, exact ? 'm' : 'im');
  });
  return { name: alts[0].replace(/^=|~$/g, ''), group, tests };
}));

// The book link text is matched on word boundaries so "git" never finds "digital"
export function bookFor(skill, books) {
  for (const w of BOOK[skill] || []) {
    const b = books.find((k) => (' ' + k.title.toLowerCase().replace(/[^a-z0-9+#&-]+/g, ' ') + ' ').includes(' ' + w + ' '));
    if (b) return b;
  }
  return null;
}
// Software roles get software advice (GitHub, technologies, coding books); others do not
const TECH = new Set(['Programming languages', 'Frameworks and libraries', 'Databases']);
export const isTech = (d) => {
  const t = plainText(d), hits = SKILLS.filter((s) => TECH.has(s.group) && s.name !== 'MATLAB' && s.tests.some((x) => x.test(t))).length;
  return hits >= 3 || (hits > 0 && /developer|software|programmer|data|devops|embedded|test(er|ing)?\b|computer|intern\b/i.test(d.basics.headline));
};
export const findSkills = (text) => SKILLS.filter((s) => s.tests.some((t) => t.test(text))).map((s) => s.name);

export function matchJob(d, jd) {
  const mine = new Set(findSkills(plainText(d)));
  for (const s of [...mine]) for (const x of IMPLIES[s] || []) mine.add(x);
  const groups = {};
  let have = 0, total = 0;
  for (const s of SKILLS) {
    if (!s.tests.some((t) => t.test(jd))) continue;
    const ok = mine.has(s.name);
    (groups[s.group] ||= []).push({ name: s.name, ok });
    total++; if (ok) have++;
  }
  return { groups, have, total };
}
