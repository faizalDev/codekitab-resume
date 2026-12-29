// Interview questions by skill, with short answers to revise from. Loaded only when the tab is opened.
import { plainText } from './model.js';
import { findSkills } from './skills.js';

const Q = {
  Python: [
    ['What is the difference between a list and a tuple?', 'A list can be changed after it is created and a tuple cannot. Tuples can be dictionary keys if everything inside them is hashable.'],
    ['What are *args and **kwargs?', '*args collects extra positional arguments into a tuple. **kwargs collects extra keyword arguments into a dictionary.'],
    ['What is the difference between == and is?', '== compares values. is checks whether both names point to the same object. Use is for None.'],
    ['What is a generator?', 'A function that uses yield to produce values one at a time, so it does not hold the whole result in memory.'],
    ['What does a decorator do?', 'It takes a function and returns a new one that adds behaviour, such as logging or a login check, without changing the original code.']],
  Java: [
    ['What is the difference between == and equals()?', 'For objects, == compares references. equals() compares contents when the class overrides it, as String does.'],
    ['Why are Strings immutable?', 'It makes them safe to share between threads, lets the string pool reuse them and keeps their hash code fixed for use as map keys.'],
    ['What is the difference between an abstract class and an interface?', 'A class can extend one abstract class but implement many interfaces. Abstract classes can have constructors and instance fields. Interfaces cannot.'],
    ['How does a HashMap work?', 'It uses the key’s hashCode to pick a bucket, then equals to find the exact key. Average get and put take constant time.'],
    ['What is the difference between checked and unchecked exceptions?', 'The compiler makes you handle or declare checked exceptions such as IOException. Unchecked ones extend RuntimeException.']],
  C: [
    ['What is a pointer?', 'A variable that stores the address of another variable. *p reads or changes the value at that address.'],
    ['What is the difference between malloc and calloc?', 'malloc takes a total size and leaves the memory uninitialised. calloc takes a count and a size and sets the memory to zero.'],
    ['What is the difference between a structure and a union?', 'Each structure member has its own memory. Union members share the same memory, so only one holds a value at a time.'],
    ['What does static mean for a local variable?', 'It keeps its value between function calls and is initialised only once.']],
  'C++': [
    ['What is a virtual function?', 'A function chosen at run time by the actual object type when called through a base pointer or reference. It gives run-time polymorphism.'],
    ['What is the difference between a reference and a pointer?', 'A reference must be bound when created and cannot be bound to another object later. A pointer can be null and can be reassigned.'],
    ['Why make a destructor virtual?', 'Deleting a derived object through a base pointer is undefined behaviour unless the base destructor is virtual.'],
    ['What is RAII?', 'A resource is acquired in a constructor and released in a destructor, so it is freed even when an exception occurs. Smart pointers use it.']],
  JavaScript: [
    ['What is the difference between var, let and const?', 'var is function-scoped. let and const are block-scoped. const cannot be reassigned, though an object it holds can still change.'],
    ['What is a closure?', 'A function that remembers variables from the scope where it was created, even after that outer function has finished.'],
    ['What is the difference between == and ===?', '== converts types before comparing. === compares type and value without converting.'],
    ['How does the event loop work?', 'JavaScript runs one task at a time. When the call stack is empty, waiting promise callbacks run first, then the next task such as a timer.'],
    ['What does async/await do?', 'It lets you write promise-based code in a straight line. await pauses that function, not the whole page.']],
  TypeScript: [
    ['Why use TypeScript over JavaScript?', 'It checks types before the code runs, so many mistakes are caught early and editors give better help.'],
    ['What is the difference between any and unknown?', 'any switches checking off. unknown accepts any value but makes you check its type before you use it.'],
    ['What is the difference between interface and type?', 'Both describe shapes. Interfaces can be merged and extended. Type aliases can also name unions and primitives.']],
  SQL: [
    ['What is the difference between WHERE and HAVING?', 'WHERE filters rows before grouping. HAVING filters groups after GROUP BY.'],
    ['Explain INNER JOIN and LEFT JOIN.', 'INNER JOIN returns only matching rows. LEFT JOIN returns every row from the left table, with NULL where the right side has no match.'],
    ['How would you find the second highest salary?', 'SELECT MAX(salary) FROM employees WHERE salary < (SELECT MAX(salary) FROM employees). DENSE_RANK() also works for any nth value.'],
    ['What is the difference between DELETE, TRUNCATE and DROP?', 'DELETE removes chosen rows. TRUNCATE removes all rows but keeps the table. DROP removes the table itself.'],
    ['What does an index do?', 'It speeds up lookups on its columns. It takes extra space and makes inserts and updates a little slower.']],
  DBMS: [
    ['What is normalisation?', 'Organising tables to reduce repeated data. 1NF needs single values, 2NF removes partial dependencies and 3NF removes transitive ones.'],
    ['What are the ACID properties?', 'Atomicity, consistency, isolation and durability. Together they keep transactions reliable.'],
    ['What is the difference between a primary key and a unique key?', 'A table has one primary key and it cannot be NULL. It can have several unique keys, which usually allow NULL.'],
    ['What is a foreign key?', 'A column that refers to a key in another table, so a row cannot point to something that does not exist.']],
  MongoDB: [
    ['How is MongoDB different from a SQL database?', 'It stores flexible JSON-like documents in collections. SQL databases store rows in tables with a fixed schema.'],
    ['When would you embed data instead of referencing it?', 'Embed when the data is read together and stays small. Reference when it is shared, large or changes on its own.']],
  HTML: [
    ['What are semantic elements?', 'Tags such as header, nav, main and article that describe their content. They help screen readers and search engines.'],
    ['What is the difference between block and inline elements?', 'Block elements start on a new line and take the full width. Inline elements sit within a line of text.']],
  CSS: [
    ['Explain the box model.', 'Every element has content, padding, border and margin. With box-sizing: border-box, width includes padding and border.'],
    ['When do you use Flexbox and when Grid?', 'Flexbox suits one direction, a row or a column. Grid suits rows and columns together.'],
    ['How do you make a page responsive?', 'Use flexible widths, media queries and images with max-width: 100%, and design for small screens first.']],
  React: [
    ['What is the difference between props and state?', 'Props come from the parent and are read-only. State belongs to the component, and changing it re-renders the component.'],
    ['What does useEffect do?', 'It runs code after rendering to work with things outside React, such as a subscription. The dependency list controls when it runs again.'],
    ['Why does a list need keys?', 'Keys tell React which item is which between renders. Use a stable id, because an index causes bugs when items move.']],
  'Node.js': [
    ['How does Node.js handle many users with one thread?', 'Input and output are non-blocking. Node starts the work, serves others and runs the callback when the result is ready.'],
    ['What is middleware in Express?', 'A function that receives the request and response and either answers or passes control on with next(). Login checks are a common use.']],
  'Spring Boot': [
    ['What does Spring Boot add to Spring?', 'Auto-configuration, starter dependencies and an embedded server, so an application runs with little setup.'],
    ['What is dependency injection?', 'The container creates objects and supplies the ones they need. Code becomes easier to change and test.'],
    ['What does @RestController do?', 'It combines @Controller and @ResponseBody, so methods return data such as JSON rather than a page.']],
  Django: [
    ['Explain Django’s MVT pattern.', 'Models hold data, views hold logic and templates hold the page. URLs decide which view runs.'],
    ['What are migrations?', 'Files that record model changes and apply them to the database in order.']],
  'REST APIs': [
    ['What is the difference between PUT and PATCH?', 'PUT replaces the whole resource. PATCH changes only the fields you send.'],
    ['What do status codes 200, 201, 400, 401, 404 and 500 mean?', 'OK, created, bad request, not authenticated, not found and server error.'],
    ['How do you secure an API?', 'Use HTTPS, authentication such as tokens, permission checks on every request, input validation and rate limits.']],
  'Data Structures and Algorithms': [
    ['What is the difference between an array and a linked list?', 'An array gives constant-time access by index. A linked list inserts in constant time once you are at the position, but must be walked to reach it.'],
    ['When does binary search work?', 'When the data is sorted. It halves the range each step, so it takes O(log n) time.'],
    ['What is the difference between a stack and a queue?', 'A stack is last in, first out, like undo. A queue is first in, first out, like a ticket line.'],
    ['Compare BFS and DFS.', 'BFS visits level by level with a queue and finds shortest paths in unweighted graphs. DFS goes deep first with a stack or recursion.'],
    ['What is the time complexity of quicksort?', 'O(n log n) on average and O(n²) in the worst case, which good pivot choices make unlikely.']],
  OOP: [
    ['What are the four pillars of OOP?', 'Encapsulation, abstraction, inheritance and polymorphism. Be ready with one example of each from your project.'],
    ['What is the difference between overloading and overriding?', 'Overloading uses one name with different parameters in a class. Overriding replaces a parent method in a child class.']],
  'Operating Systems': [
    ['What is the difference between a process and a thread?', 'A process has its own memory. Threads in a process share memory, so they are lighter but need care with shared data.'],
    ['What is a deadlock?', 'Processes wait for each other forever. It needs mutual exclusion, hold and wait, no preemption and circular wait together.']],
  'Computer Networks': [
    ['What is the difference between TCP and UDP?', 'TCP is reliable and ordered, and is used for web pages. UDP is faster with no delivery guarantee, and is used for calls and games.'],
    ['What happens when you type a web address?', 'DNS finds the IP address, a TCP and TLS connection is set up in most cases, the browser sends an HTTP request and then renders the response.']],
  Git: [
    ['What is the difference between git merge and git rebase?', 'Merge joins two branches and keeps their history. Rebase replays your commits on top of another branch for a straight history.'],
    ['How do you resolve a merge conflict?', 'Open the marked files, keep the right lines, remove the markers, test, then add and commit.']],
  Linux: [
    ['How do you find which process is using a port?', 'Use ss -ltnp or lsof -i :8080 and read the process id.'],
    ['What does chmod 755 mean?', 'The owner can read, write and execute. The group and others can read and execute.']],
  Docker: [
    ['What is the difference between an image and a container?', 'An image is a read-only package of the app. A container is a running instance of it.'],
    ['How is a container different from a virtual machine?', 'Containers share the host kernel, so they are smaller and start faster. A virtual machine runs its own operating system.']],
  AWS: [
    ['What are EC2, S3 and IAM?', 'EC2 gives virtual servers, S3 stores files and IAM controls who can do what.'],
    ['What is the difference between a security group and a network ACL?', 'A security group protects an instance and is stateful. A network ACL protects a subnet and is stateless.']],
  'CI/CD': [['What is CI/CD?', 'Continuous integration tests every change automatically. Continuous delivery keeps it ready to release, and deployment can release it automatically.']],
  Kotlin: [
    ['How does Kotlin handle null safety?', 'A type cannot hold null unless you add ?. Use ?. to call safely and ?: to give a default.'],
    ['What is a coroutine?', 'A light way to run work without blocking a thread, such as a network call that keeps the screen responsive.']],
  Pandas: [
    ['How do you handle missing values?', 'Find them with isna(), then drop, fill or flag them. Explain why the choice suits the data.'],
    ['What is the difference between loc and iloc?', 'loc selects by label and iloc by integer position.']],
  'Machine Learning': [
    ['What is overfitting and how do you reduce it?', 'The model learns noise and fails on new data. Use more data, a simpler model, regularisation and cross-validation.'],
    ['When is accuracy a poor metric?', 'When classes are unbalanced. If 99% are negative, always saying negative gives 99% accuracy. Look at precision, recall and F1.'],
    ['What is the difference between supervised and unsupervised learning?', 'Supervised learning trains on labelled answers. Unsupervised learning finds patterns, such as clusters, without labels.']],
  Statistics: [
    ['What is a p-value?', 'The chance of seeing a result at least this extreme if the null hypothesis were true. It is not the chance that the hypothesis is true.'],
    ['When is the median better than the mean?', 'When there are outliers, such as a few very high salaries.']],
  Excel: [
    ['What is the difference between VLOOKUP and XLOOKUP?', 'VLOOKUP searches the first column and looks right. XLOOKUP looks in any direction and matches exactly by default.'],
    ['When would you use a pivot table?', 'To summarise many rows quickly, such as sales by city and month, without writing formulas.'],
    ['What does the $ sign do in a formula?', 'It fixes the row or column so the reference does not move when you copy the formula.']],
  'Power BI': [
    ['What is DAX?', 'The formula language of Power BI, used for measures and calculated columns.'],
    ['What is the difference between a measure and a calculated column?', 'A measure is worked out when the report is viewed, for the current filters. A calculated column is stored for each row.']],
  'Manual Testing': [
    ['What is the difference between severity and priority?', 'Severity is how badly a defect affects the product. Priority is how soon it should be fixed. A wrong logo is low severity but high priority.'],
    ['What is the difference between smoke and regression testing?', 'Smoke testing checks that a build works at a basic level. Regression testing checks that changes did not break existing features.'],
    ['What does a good defect report contain?', 'A clear title, steps, expected and actual results, environment, severity and a screenshot.']],
  Selenium: [['What is the difference between implicit and explicit waits?', 'An implicit wait applies to every element search. An explicit wait waits for one condition, such as a button becoming clickable, and is usually safer.']],
  Figma: [
    ['Walk me through your design process.', 'Cover the problem, who you spoke to, what you tried, how you tested it and what changed. Use one case study.'],
    ['How do you hand designs to developers?', 'Use components, consistent spacing, notes for states and errors, and stay available for questions.']],
  Tally: [
    ['What are the golden rules of accounting?', 'Debit the receiver, credit the giver. Debit what comes in, credit what goes out. Debit expenses and losses, credit incomes and gains.'],
    ['What is a bank reconciliation statement?', 'A comparison of the cash book and the bank statement that explains differences such as uncleared cheques.'],
    ['Which vouchers do you use in Tally?', 'Sales, purchase, payment, receipt, contra, journal, credit note and debit note are the main ones.']],
  GST: [
    ['What is the difference between CGST, SGST and IGST?', 'CGST and SGST apply together on sales within a state. IGST applies on sales between states.'],
    ['What are GSTR-1 and GSTR-3B?', 'GSTR-1 reports outward supplies. GSTR-3B is the summary return used to pay the tax.'],
    ['What is input tax credit?', 'The GST paid on business purchases, set off against the GST payable on sales, subject to the rules.']],
  Recruitment: [
    ['How would you source candidates for a hard role?', 'Start from the must-have skills, then use job portals, LinkedIn search, referrals and past applicants, and track what works.'],
    ['How do you handle a candidate who does not join?', 'Stay in touch during the notice period, learn concerns early and keep a backup candidate.']],
  SEO: [
    ['What is the difference between on-page and off-page SEO?', 'On-page is what you control on the site: content, titles, links and speed. Off-page is mainly links and mentions from other sites.'],
    ['How do you choose keywords?', 'Look at what the searcher wants, the search volume and how strong the current results are. Start with specific phrases.']],
  'Google Ads': [['What affects Ad Rank?', 'Your bid, ad and landing page quality, the context of the search and the expected effect of ad assets.']],
  'Market Research': [['What is the difference between primary and secondary research?', 'Primary data is collected by you, through surveys or interviews. Secondary data already exists, such as reports.']],
  AutoCAD: [
    ['What is the difference between model space and paper space?', 'You draw at full size in model space and arrange scaled views for printing in paper space.'],
    ['Why do we use layers?', 'To group objects such as walls, dimensions and text, so each can be shown, locked or styled on its own.']],
  SolidWorks: [['What is the difference between a part, an assembly and a drawing?', 'A part is one component, an assembly joins parts with mates and a drawing gives the 2D views for manufacturing.']],
  'STAAD Pro': [['Which loads do you consider for a building?', 'Dead, live, wind and seismic loads, combined as the relevant IS codes require.']],
  'Embedded C': [
    ['What does volatile mean?', 'The value can change outside normal code, for example in an interrupt, so the compiler must read it each time.'],
    ['What is the difference between I2C and SPI?', 'I2C uses two wires and addresses. SPI uses more wires, with a select line for each device, and is usually faster.']],
  'Lesson Planning': [
    ['How do you plan a lesson?', 'Start with what students should be able to do, link it to what they know, plan an activity, check understanding and set practice.'],
    ['How do you handle students at different levels?', 'Use tasks of different difficulty, mixed pairs and short checks, and give extra time where it is needed.']],
  'Patient Care': [
    ['What are the normal adult vital signs?', 'Roughly: pulse 60 to 100, breathing 12 to 20 a minute, blood pressure near 120/80 and temperature about 37°C. Follow the hospital’s own chart.'],
    ['How do you prevent medication errors?', 'Check the right patient, medicine, dose, route and time. Record it straight away and ask if anything is unclear.'],
    ['How would you calm an anxious patient?', 'Introduce yourself, listen, explain each step in simple words and tell the senior nurse if the worry continues.']],
};
// Skills that share a set of questions
const SAME = { Express: 'Node.js', Hibernate: 'Spring Boot', Spring: 'Spring Boot', MySQL: 'SQL', PostgreSQL: 'SQL', Oracle: 'SQL', 'SQL Server': 'SQL', SQLite: 'SQL', GitHub: 'Git', NumPy: 'Pandas', 'Data Cleaning': 'Pandas', 'Scikit-learn': 'Machine Learning', 'Test Cases': 'Manual Testing', 'Automation Testing': 'Selenium', Jenkins: 'CI/CD', 'Pivot Tables': 'Excel', VLOOKUP: 'Excel', STM32: 'Embedded C', ESP32: 'Embedded C', Arduino: 'Embedded C', 'Vital Signs': 'Patient Care', 'Classroom Management': 'Lesson Planning', Sourcing: 'Recruitment', 'Responsive Design': 'CSS', 'Next.js': 'React', 'Digital Marketing': 'SEO', Bash: 'Linux' };
export const BANK = Q;

export function questionsFor(d, jd = '') {
  const t = (s) => (s || '').replace(/\s+/g, ' ').trim();
  const own = [['Tell me about yourself.', 'Take about a minute: what you study, your two strongest skills, one project with its result, and why you want this role.']];
  const p = d.projects.find((x) => t(x.name));
  if (p) {
    own.push([`What was your part in ${t(p.name)}?`, 'Say what the problem was, what you did yourself, one difficulty you solved and what the result was.']);
    const tool = t(p.tech.split(',')[0]);
    if (tool) own.push([`Why did you choose ${tool} for ${t(p.name)}?`, 'Name one alternative and give an honest reason, such as team knowledge, speed or cost. “It was in my course” is fine if you add what you learned.']);
  }
  const e = d.experience.find((x) => t(x.role) || t(x.company));
  if (e) own.push([`What did you learn ${t(e.company) ? `at ${t(e.company)}` : `as ${t(e.role)}`}?`, 'Pick one skill and one lesson about working with people. Add an example for each.']);
  else own.push(['Why should we hire a fresher like you?', 'Link two things on your resume to the job post, and give proof that you learn quickly.']);

  const asked = new Set(findSkills(jd).map((s) => SAME[s] || s)), text = plainText(d).toLowerCase(), seen = new Set(), groups = [];
  for (const s of findSkills(plainText(d))) {
    const skill = Q[s] ? s : SAME[s];
    if (!skill || seen.has(skill)) continue;
    seen.add(skill);
    // Earlier and more often on the resume means more likely to be asked
    const w = s.toLowerCase(), hits = text.split(w).length - 1;
    groups.push({ skill, list: Q[skill], asked: asked.has(skill), rank: hits + Math.min(Q[skill].length, 4) / 2 });
  }
  groups.sort((a, b) => b.asked - a.asked || b.rank - a.rank);
  return { own, groups };
}
