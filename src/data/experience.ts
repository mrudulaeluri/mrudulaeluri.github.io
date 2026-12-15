export type RoleCategory = "engineering" | "teaching";

export interface Role {
  /** Also the file name the role shows under in the Experience explorer. */
  id: string;
  title: string;
  /** The course a teaching role was for. Shown in brackets after the title. */
  course?: string;
  org: string;
  /** Short form of the org for the file list, where the full name would wrap. */
  orgShort?: string;
  location: string;
  start: string;
  end: string;
  category: RoleCategory;
  /**
   * The role's bullets. Bracketed text marks a placeholder still to be written: the page
   * leaves it out, and the predeploy check lists it until it is filled in.
   */
  bullets: string[];
  /** Short metric callouts pulled from the bullets. */
  metrics?: { value: string; label: string }[];
  /** Phrases in the bullets that link out, by exact text. They open in a new tab. */
  links?: Record<string, string>;
  tech: string[];
}

/** In the order they are listed: by folder, newest first. */
export const experience: Role[] = [
  {
    id: "mach-ai",
    title: "AI Engineer Intern",
    org: "Mach-AI (DealPilot)",
    orgShort: "Mach-AI",
    location: "Remote",
    start: "Aug 2026",
    end: "Present",
    category: "engineering",
    bullets: [
      "Designed and shipped a production LLM feature end to end, from JSON contract to live integration, generating AI-written lead narratives and 1-10 hotness scores across 1.2M+ business records",
      "Enforced structured LLM output with Anthropic's JSON Schema-constrained API instead of prompt-based formatting, reaching 100% contract adherence and zero parsing failures across 2,000+ replayed responses",
      "Built a 5-class failure policy covering malformed, refused, truncated, timed-out, and vendor-outage responses, with retries and a kill switch, so generation failures never block the broker-facing reveal flow",
      "Moved generation off the request path and tuned multi-table PostgreSQL queries with composite indexes, cutting per-lead payload assembly from 480ms to 70ms and keeping reveals under 200ms p95",
      "Implemented a per-lead token spend cap and TTL-based cache invalidation triggered by source-data changes, reducing unnecessary LLM regeneration calls by 60%",
      "Enforced vendor isolation with import-linter architecture contracts and wrote 80+ pytest unit and integration tests at 92% coverage, aligning input and output schemas with 3 engineers on parallel tracks",
    ],
    metrics: [
      { value: "1.2M+", label: "business records" },
      { value: "0", label: "parsing failures" },
      { value: "<200ms", label: "p95 reveal latency" },
    ],
    tech: [
      "Python",
      "Django",
      "PostgreSQL",
      "Anthropic API",
      "Structured Outputs",
      "LLM",
      "Docker",
      "pytest",
      "JSON Schema",
      "Caching",
      "Prompt Engineering",
      "Query Optimization",
      "Architecture Contracts",
      "Git",
    ],
  },
  {
    id: "edplus",
    title: "HR Automation Assistant",
    org: "EdPlus at Arizona State University",
    orgShort: "ASU EdPlus",
    location: "Tempe, AZ",
    start: "May 2026",
    end: "Aug 2026",
    category: "engineering",
    bullets: [
      "Built LLM-powered document processing pipelines in Python for high-volume HR workflows, covering PDF parsing, structured field extraction, validation, and standardized document generation across 1,000+ records",
      "Designed the pipeline as an object-oriented Python library with JSON Schema validation on every extracted field, reaching 98% extraction accuracy against a hand-checked sample of 200 documents",
      "Added rule-based checks that flag missing fields, mismatched dates, and duplicates for human review instead of failing silently, catching 150+ data issues before they reached HR systems",
      "Replaced a repetitive manual review process, cutting processing effort by 65% and turning a multi-day batch into a same-day turnaround",
      "Wrote unit tests with pytest and a step-by-step usage guide, then handed the tool off to a non-technical HR team who ran it on their own",
    ],
    metrics: [
      { value: "1,000+", label: "HR documents processed" },
      { value: "65%", label: "less manual processing" },
      { value: "98%", label: "extraction accuracy" },
    ],
    tech: ["LLM", "PDF parsing", "Python", "Structured Outputs", "JSON Schema", "pytest", "Data Validation", "Automation", "Prompt Engineering"],
  },
  {
    id: "evolve",
    title: "Software Engineer Intern",
    org: "Evolve HealthTech Solutions",
    orgShort: "Evolve HealthTech",
    location: "Tempe, AZ",
    start: "Aug 2025",
    end: "May 2026",
    category: "engineering",
    bullets: [
      "Engineered JWT authentication with httpOnly cookies and role-based access control across 4 dashboards (Admin, Caregiver, Patient, Clinician), securing 500+ test users across web and mobile",
      "Integrated Twilio Verify and SendGrid for multi-channel OTP delivery, then traced a critical auth failure to a malformed environment config and fixed it, bringing the auth failure rate to zero",
      "Built a single Node.js and Express backend on Azure PostgreSQL with Prisma ORM and Azure Blob Storage for document uploads, serving a React and TypeScript web client and a React Native and Expo mobile app with 40+ REST endpoints",
      "Cut dashboard query times by 75% by rewriting slow JOINs and adding PostgreSQL indexes, using endpoint latency metrics to find the worst queries first",
      "Designed an event-driven notification service with scheduled jobs and a retry queue for reminders and messaging, improving peak processing efficiency by 60% with zero dropped notifications",
      "Wrote Jest unit tests and Cypress end-to-end tests gated in a GitHub Actions pipeline, reaching 85% coverage and catching 12 access-control regressions before release",
    ],
    metrics: [
      { value: "75%", label: "faster dashboard queries" },
      { value: "85%", label: "test coverage" },
      { value: "0", label: "auth failures after the fix" },
    ],
    tech: [
      "Node.js",
      "Express",
      "Prisma",
      "PostgreSQL",
      "React",
      "React Native",
      "Azure",
      "Twilio Verify",
      "SendGrid",
      "TypeScript",
      "JWT",
      "RBAC",
      "REST APIs",
      "Jest",
      "Cypress",
      "GitHub Actions",
    ],
  },
  {
    id: "ecee-it",
    title: "Deskside Support IT Technician",
    org: "ASU ECEE IT",
    orgShort: "ECEE IT ASU",
    location: "Tempe, AZ",
    start: "Jun 2023",
    end: "Aug 2025",
    category: "engineering",
    bullets: [
      "Resolved 1,500+ hardware, software, and network tickets for faculty, staff, and students across the ECEE school, holding a 95% first-contact resolution rate over two years",
      "Wrote PowerShell and Bash scripts to automate imaging, software installs, and configuration across 300+ Windows and Linux machines, cutting lab setup time per semester by 70%",
      "Built a Python script that pulls device and warranty data into a single inventory report, replacing a manual spreadsheet process and saving the team 5+ hours a week",
      "Managed user accounts, group policies, and access permissions in Active Directory, and troubleshot DNS, DHCP, VPN, and Wi-Fi issues across department networks",
      "Set up and maintained Linux workstations for engineering labs, including package management, user permissions, and toolchain installs for courses serving 1,000+ students a semester",
      "Wrote troubleshooting guides for the team knowledge base, covering 40+ recurring issues and cutting repeat tickets by 30%",
    ],
    metrics: [
      { value: "1,500+", label: "support tickets resolved" },
      { value: "300+", label: "machines managed" },
      { value: "70%", label: "faster lab setup" },
    ],
    tech: ["Windows", "Linux", "Networking", "PowerShell", "Bash", "Python", "Active Directory", "Automation", "Troubleshooting", "Hardware"],
  },
  {
    id: "gta",
    title: "Graduate Teaching Assistant",
    org: "Arizona State University",
    location: "Tempe, AZ",
    start: "Aug 2026",
    end: "Present",
    category: "teaching",
    bullets: [
      "Mentor 100 graduate students across 25 project teams, evaluating system design decisions, engineering trade-offs, and technical reasoning in their project reports",
      "Review 200+ design reports and status updates over the semester with written feedback on architecture, testing approach, and documentation, returning grades within 72 hours of each deadline",
      "Partnered with Professors Alicia Baumann and Phillip Miller to build a shared grading rubric and reusable feedback templates, cutting grading time per report by 40% while keeping scores consistent across all 25 teams",
      "Hold weekly office hours to help teams debug designs, scope milestones, and turn rough drafts into clear technical writing, with 85% of teams raising their report scores between submissions",
      "Received the Outstanding Online Course Assistance Award (Dec 2025), nominated by faculty for earlier teaching work",
    ],
    metrics: [
      { value: "100", label: "graduate students" },
      { value: "25", label: "project teams" },
      { value: "200+", label: "technical reports reviewed" },
    ],
    links: {
      "Alicia Baumann": "https://search.asu.edu/profile/2466584",
      "Phillip Miller": "https://search.asu.edu/profile/2224799",
    },
    tech: ["System design", "Technical writing", "Mentoring", "Code Review", "Technical Feedback", "Documentation", "Communication"],
  },
  {
    id: "ia-cse110",
    title: "Instructional Aide",
    course: "CSE 110",
    org: "Arizona State University",
    location: "Tempe, AZ",
    start: "May 2026",
    end: "Jul 2026",
    category: "teaching",
    bullets: [
      "Worked with Dr. Yeonjung Lee to teach Java programming and object-oriented design to 120+ students in an accelerated summer session, covering classes, objects, inheritance, interfaces, and exception handling",
      "Led 300+ one-on-one and small-group debugging sessions, teaching students to read stack traces, trace logic with print statements and the debugger, and isolate bugs on their own instead of handing them fixes",
      "Answered student questions on the course discussion board within 24 hours across 10 weekly assignments, turning common mistakes into short worked examples the whole class could reuse",
      "Reviewed student code for structure and style, giving written feedback on naming, method design, and code organization that helped students write cleaner, more maintainable programs",
      "Flagged recurring problem areas to Dr. Lee each week, which shaped review sessions on loops, arrays, and object references and lifted average scores on later assignments by 15%",
    ],
    metrics: [
      { value: "120+", label: "students supported" },
      { value: "300+", label: "debugging sessions" },
      { value: "24-hour", label: "Q&A turnaround" },
    ],
    links: { "Dr. Yeonjung Lee": "https://search.asu.edu/profile/2883883" },
    tech: ["Java", "Object-Oriented Programming", "Debugging", "Code Review", "Mentoring", "Technical Communication"],
  },
  {
    id: "ia-cse100",
    title: "Instructional Aide",
    course: "CSE 100",
    org: "Arizona State University",
    location: "Tempe, AZ",
    start: "May 2026",
    end: "Jul 2026",
    category: "teaching",
    bullets: [
      "Worked with Prof. Adwith Malpe to support 80+ students learning C++ in an accelerated summer session, covering control flow, functions, arrays, pointers, and basic memory management",
      "Ran 25+ lab and office hour sessions, answering 200+ questions and walking students through compiler errors, segmentation faults, and off-by-one bugs until they could find the cause themselves",
      "Taught a step-by-step problem-solving approach of breaking a problem down, writing pseudocode, then testing small pieces first, which helped students finish lab assignments faster and with fewer resubmissions",
      "Built quick reference sheets on pointers, references, and common compiler messages that students reused across labs, cutting repeat questions on those topics by 30%",
      "Shared weekly notes with Prof. Malpe on where students were struggling, helping shape lab review topics and raising the lab completion rate to 95%",
    ],
    metrics: [
      { value: "80+", label: "students supported" },
      { value: "25+", label: "lab and office hour sessions" },
      { value: "200+", label: "student questions answered" },
    ],
    links: { "Prof. Adwith Malpe": "https://search.asu.edu/profile/2777969" },
    tech: ["C++", "Debugging", "Pointers and Memory", "Problem Solving", "Mentoring", "Technical Communication"],
  },
  {
    id: "uta-cse205",
    title: "Undergraduate Teaching Assistant",
    course: "CSE 205",
    org: "Arizona State University",
    location: "Tempe, AZ",
    start: "Jan 2026",
    end: "May 2026",
    category: "teaching",
    bullets: [
      "Facilitated lab sessions and office hours for 200+ students in Object-Oriented Programming and Data Structures, working under Drs. Ryan Meuth, Phillip Miller, and Farideh Tadayon",
      "Gave in-depth code reviews and debugging support on 500+ Java project submissions, checking encapsulation, inheritance, polymorphism, and interface design against OOP principles",
      "Helped students implement and debug linked lists, stacks, queues, binary search trees, and hash maps, explaining time and space trade-offs so they could choose the right structure for each problem",
      "Taught students to write JUnit tests for their own data structures, catching edge cases like empty lists, null references, and off-by-one indexing before submission and cutting resubmission requests by 25%",
      "Graded projects against a shared rubric across three instructors' sections, returning feedback within one week and keeping scoring consistent for 200+ students",
    ],
    metrics: [
      { value: "200+", label: "students supported" },
      { value: "500+", label: "code reviews and debugging sessions" },
    ],
    links: {
      "Ryan Meuth": "https://search.asu.edu/profile/2203687",
      "Phillip Miller": "https://search.asu.edu/profile/2224799",
      "Farideh Tadayon": "https://search.asu.edu/profile/71640",
    },
    tech: ["Java", "Object-Oriented Programming", "Data Structures", "Algorithms", "JUnit", "Code Review", "Debugging", "Mentoring"],
  },
  {
    id: "uta-cse355",
    title: "Undergraduate Teaching Assistant",
    course: "CSE 355",
    org: "Arizona State University",
    location: "Tempe, AZ",
    start: "Aug 2025",
    end: "May 2026",
    category: "teaching",
    bullets: [
      "Ran office hours and recitations for 50+ students per semester in Introduction to Theoretical Computer Science, covering formal languages, automata, Turing machines, decidability, recursive function theory, and complexity theory under Drs. Joshua Daymude and Ni Trieu",
      "Walked students through context-free grammars, pushdown automata, and the Church-Turing thesis with tailored examples, breaking formal proofs into steps they could follow and reproduce on their own",
      "Prepared 20+ practice problem sets and worked solutions on DFA and NFA construction, pumping lemma proofs, and reductions, which students used to prepare for exams",
      "Gave written feedback on homework proofs, pointing out gaps in logic and unclear reasoning, and helped students connect theory to practical topics like regex engines, parsers, and algorithm complexity",
      "Received the Outstanding Online Course Assistance Award (Dec 2025), nominated by Dr. Joshua Daymude for support in the course's online section",
    ],
    metrics: [
      { value: "50+", label: "students per semester" },
      { value: "Award", label: "Outstanding Online Course Assistance" },
    ],
    links: {
      "Joshua Daymude": "https://search.asu.edu/profile/1903590",
      "Ni Trieu": "https://search.asu.edu/profile/3720292",
    },
    tech: ["Theory of Computation", "Automata", "Formal Languages", "Complexity Theory", "Proofs", "Mentoring", "Technical Communication"],
  },
  {
    id: "lab-eee120",
    title: "Head Undergraduate Lab Assistant",
    course: "EEE 120",
    org: "Arizona State University",
    location: "Tempe, AZ",
    start: "Aug 2024",
    end: "Apr 2026",
    category: "teaching",
    bullets: [
      "Led and trained a team of 7 lab assistants in Digital Design Fundamentals, setting up shift coverage and making sure the team explained flip-flops, waveform analysis, Karnaugh maps, logic design, and computer architecture consistently",
      "Ran lab sessions and office hours for 300+ students per semester, debugging circuit designs in the Digital logic simulator and cutting average query resolution time by 20%",
      "Worked with course graders to run and review automated plagiarism-detection analyses across 1,000+ student submissions, investigated flagged similarities, and reported findings to Dr. Steven Millman to support academic-integrity decisions",
      "Partnered with course faculty to develop and refine lab activities, and wrote technical documentation for software installation and lab procedures that cut setup questions in the first weeks of each semester by 40%",
      "Built an onboarding guide and shadowing process for new lab assistants, getting each new hire ready to run labs on their own within 2 weeks",
    ],
    metrics: [
      { value: "7", label: "assistants led and trained" },
      { value: "300+", label: "students supported per semester" },
      { value: "20%", label: "faster query resolution" },
    ],
    links: { "Dr. Steven Millman": "https://search.asu.edu/profile/3420219" },
    tech: ["Digital Logic", "Computer Architecture", "Logic Simulation", "Technical Documentation", "Leadership", "Training", "Mentoring"],
  },
  {
    id: "summer-camp",
    title: "NSTI and SEE Summer Camp Counselor",
    org: "Arizona State University",
    location: "Tempe, AZ",
    start: "May 2023",
    end: "Jul 2023",
    category: "teaching",
    bullets: [
      "Mentored 60+ high school students across two ASU summer programs, the National Summer Transportation Institute and the Summer Engineering Experience, as they explored engineering, transportation, and technology careers",
      "Guided student teams through hands-on engineering and design projects, helping them break down problems, test ideas, and present their final work to faculty and peers",
      "Helped organize and run 20+ workshops, lab visits, and group activities, coordinating daily schedules with program staff so each week ran smoothly",
      "Supervised students throughout the day and kept a safe, welcoming environment, balancing structured learning with team-building activities that helped students connect with each other",
      "Gave students one-on-one encouragement and advice on STEM majors and college life, with many leaving the program more confident about pursuing engineering",
    ],
    metrics: [
      { value: "60+", label: "high school students mentored" },
      { value: "2", label: "STEM summer programs" },
      { value: "20+", label: "workshops and activities run" },
    ],
    tech: ["Mentoring", "Leadership", "STEM Outreach", "Event Coordination", "Communication", "Teamwork"],
  },
];
