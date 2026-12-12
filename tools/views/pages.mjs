import { escapeHtml, icon, medium, number, projectCard, resumes } from '../layout.mjs';

export function pageHead(label, title, subtitle, aside = '') {
  return `<header class="page-head${aside ? ' page-head-split' : ''}">
  <div>
    <p class="eyebrow">${label}</p>
    <h1>${title}</h1>
    <p class="lede">${subtitle}</p>
  </div>${aside ? `\n  <aside class="page-aside">${aside}</aside>` : ''}
</header>`;
}

export function about() {
  return `${pageHead('02 / Operator profile', 'About <span>me.</span>', 'I’m a software engineer and an AI postgraduate student. I like building things I can use, test, and understand end to end.')}
<section class="page-section page-split" aria-labelledby="about-intro">
  <div class="copy-block">
    <h2 class="subheading" id="about-intro">What I’m working on</h2>
    <p>I’m Adarsh Kumar. I build full-stack applications and experiment with AI agents, natural language processing, and computer vision. I’m happiest when I can take a rough idea all the way from the interface to the backend and deployment.</p>
    <p>I’m studying artificial intelligence at Delhi Technological University and deepening my understanding of language models and computer vision. I also explore Linux, networking, and the security choices that determine how an application holds up outside a demo.</p>
    <p>I learn best by building a small version first, then using what breaks to decide what to study next. I write down what I learn so the next experiment starts a little further along.</p>
    <div class="actions"><a class="text-link" href="../projects/">See my projects ${icon('arrow')}</a><a class="text-link" href="../posts/">Read my notes ${icon('arrow')}</a></div>
  </div>
  <aside class="profile-box" aria-labelledby="profile-file">
    <p class="micro-label">~/profile</p><h2 id="profile-file">At a glance</h2>
    <dl>
      <div><dt>Based in</dt><dd>India</dd></div>
      <div><dt>Current study</dt><dd>M.Tech in Artificial Intelligence, DTU</dd></div>
      <div><dt>Languages</dt><dd>Python, Java, JavaScript</dd></div>
      <div><dt>Open to</dt><dd>AI/ML, software engineering, full-stack, and backend roles</dd></div>
    </dl>
  </aside>
</section>
<section class="page-section" aria-labelledby="interests-title">
  <p class="eyebrow">Technical interests</p>
  <h2 class="subheading" id="interests-title">What I like to dig into</h2>
  <ul class="interest-grid" role="list">
    <li><span class="micro-label warm" aria-hidden="true">/01</span><h3>Applied AI</h3><p>Retrieval, NLP, and computer vision, with a focus on tools that solve concrete problems.</p></li>
    <li><span class="micro-label warm" aria-hidden="true">/02</span><h3>Software systems</h3><p>Interfaces, APIs, and data flows that are understandable, reliable, and straightforward to operate.</p></li>
    <li><span class="micro-label warm" aria-hidden="true">/03</span><h3>Security and Linux</h3><p>Learning how networks, operating systems, and web applications behave at their boundaries.</p></li>
  </ul>
</section>`;
}

const study = [
  {
    start: '2026', current: true, heading: 'Master of Technology',
    subtitle: 'Artificial Intelligence', detail: 'Delhi Technological University (DTU)',
  },
  {
    start: '2022', end: '2026', heading: 'Bachelor of Technology',
    subtitle: 'Computer Science and Engineering', detail: 'Dr. APJ Abdul Kalam Technical University, Lucknow',
  },
  {
    start: '2021', heading: 'Intermediate', subtitle: 'Science', detail: 'Sarvajanik Vidhyalaya, Daman',
  },
  {
    start: '2019', heading: 'High School', detail: 'Coast Guard Public School, Daman',
  },
];

const experienceRecords = [
  {
    start: '2025-06', end: '2025-09', startLabel: 'June 2025', endLabel: 'September 2025', place: 'Gurugram, India',
    heading: 'Full Stack Developer Intern', subtitle: 'HashedBit Innovations',
    points: [
      'Developed 15+ full-stack features for a production e-commerce platform using React, Node.js, and Express.',
      'Implemented JWT authentication, secure image uploads, and role-based access control.',
      'Built and tested REST APIs and helped maintain production workflows, using Git, Postman, and Jira.',
      'Contributed to a platform serving 1,000+ monthly users.',
    ],
    tags: ['React', 'Node.js', 'Express', 'JWT', 'REST APIs'],
  },
  {
    start: '2023-07', end: '2023-11', startLabel: 'July 2023', endLabel: 'November 2023', place: 'Remote',
    heading: 'AI Engineer (Contract)', subtitle: 'Ecomsgenie',
    points: [
      'Developed a Discord-based AI support assistant using retrieval-augmented generation (RAG).',
      'Integrated OpenAI APIs and Pinecone vector embeddings and indexed documentation and YouTube learning resources.',
      'Deployed the application using Docker and AWS Lightsail.',
      'Supported a community of 500+ members.',
    ],
    tags: ['RAG', 'OpenAI', 'Pinecone', 'Docker', 'AWS Lightsail'],
  },
];

function timeline(items, label) {
  return `<ol class="timeline page-section" aria-label="${label}" role="list">
  ${items.map(({ start, end, startLabel = start, endLabel = end, current, place, heading, subtitle, detail, points, tags }) => `<li>
    <div class="timeline-when">
      <div><time datetime="${start}">${startLabel}</time>${current ? ' – Present' : end ? ` – <time datetime="${end}">${endLabel}</time>` : ''}</div>${place ? `\n      <span>${place}</span>` : ''}
    </div>
    <article class="timeline-card">
      <h2>${heading}</h2>${subtitle ? `\n      <p class="record-subtitle">${subtitle}</p>` : ''}${detail ? `\n      <p class="record-detail">${detail}</p>` : ''}${points ? `\n      <ul class="timeline-points">${points.map((point) => `<li>${point}</li>`).join('')}</ul>` : ''}${tags ? `\n      <ul class="tags" aria-label="Technologies">${tags.map((tag) => `<li>${tag}</li>`).join('')}</ul>` : ''}
    </article>
  </li>`).join('\n  ')}
</ol>`;
}

export function education() {
  return `${pageHead('03 / Academic record', 'Education<span>.</span>', 'From computer science and engineering to postgraduate study in artificial intelligence.')}
${timeline(study, 'Academic timeline')}`;
}

export function experience() {
  return `${pageHead('04 / Professional record', 'Experience<span>.</span>', 'Work on a production e-commerce platform and an AI support tool for an online community.')}
${timeline(experienceRecords, 'Employment timeline')}`;
}

export function projects({ projects }) {
  const filters = [['all', 'All'], ['ai', 'AI / ML'], ['fullstack', 'Full Stack'], ['security', 'Cybersecurity'], ['other', 'Other']];
  return `${pageHead('05 / Project archive', 'Projects<span>.</span>', 'Screen-aware AI, web security, delivery systems, and other tools I’ve built to solve a problem or learn something new.')}
<section aria-labelledby="project-list-title">
  <h2 id="project-list-title" class="sr-only">Project list</h2>
  <div class="project-controls">
    <div class="filter-buttons" aria-label="Filter projects" role="group" data-project-filters hidden>
      ${filters.map(([key, label]) => `<button type="button" data-filter="${key}" aria-pressed="${key === 'all'}">${label}</button>`).join('\n      ')}
    </div>
    <p class="project-count" data-project-count role="status">Showing ${projects.length} of ${projects.length} projects</p>
  </div>
  <ul class="project-grid" role="list">${projects.map((project, index) => projectCard(project, index + 1)).join('\n')}</ul>
</section>`;
}

const email = 'adarshk.main@gmail.com';
const profiles = [
  ['Profiles', [
    ['GitHub', 'akn714', 'https://github.com/akn714'],
    ['LinkedIn', 'akn714', 'https://www.linkedin.com/in/akn714'],
    ['X', '@akn714', 'https://x.com/akn714'],
    ['Medium', 'akn714', medium],
    ['Replit', 'AdarshKumar35', 'https://replit.com/@AdarshKumar35'],
  ]],
  ['Practice and security', [
    ['LeetCode', 'pio00', 'https://leetcode.com/pio00'],
    ['GeeksforGeeks', 'udhavakn', 'https://www.geeksforgeeks.org/user/udhavakn/'],
    ['HackerRank', 'akumark2004', 'https://www.hackerrank.com/profile/akumark2004'],
    ['CodeChef', 'adarsh714', 'https://www.codechef.com/users/adarsh714'],
    ['Codeforces', 'adarsh714', 'https://codeforces.com/profile/adarsh714'],
    ['TryHackMe', 'spyd3', 'https://tryhackme.com/p/spyd3'],
  ]],
];

export function contact() {
  return `${pageHead('07 / Establish connection', 'Let’s <span>connect.</span>', 'Have an interesting project, opportunity, or technical discussion? Email is the best place to start.')}
<section class="page-section contact-lead" aria-labelledby="email-heading">
  <div><h2 class="micro-label" id="email-heading">Direct email</h2><a class="email-address" href="mailto:${email}" data-email>${email}</a></div>
  <button class="button" type="button" data-copy-email hidden>Copy email</button>
  <p class="copy-status" role="status" data-copy-status></p>
</section>
<div class="page-section link-groups">
  ${profiles.map(([group, items], index) => `<section aria-labelledby="contact-group-${index}">
    <h2 class="subheading" id="contact-group-${index}">${group}</h2>
    <ul class="link-list" role="list">${items.map(([service, handle, url]) => `
      <li><a href="${escapeHtml(url)}" rel="noreferrer"><span>${service}</span><span class="account">${handle} ${icon('external')}</span></a></li>`).join('')}
    </ul>
  </section>`).join('\n  ')}
</div>`;
}

export function resume() {
  const variants = [
    ['AI / ML Engineer', 'AI engineering, applied machine learning, and software projects.', resumes.ai],
    ['Full Stack Developer', 'Full-stack development, backend engineering, and production experience.', resumes.fullStack],
  ];
  return `${pageHead('Résumé / PDF documents', 'Résumé<span>.</span>', 'Open or download the résumé that best matches the role.')}
<div class="page-section resume-grid">
  ${variants.map(([title, descriptor, href], index) => `<article class="resume-card">
    <p class="micro-label">/${number(index + 1)} · PDF</p>
    <h2>${title}</h2><p>${descriptor}</p>
    <div class="actions"><a class="button primary" href="./${href}" download aria-label="Download résumé: ${title}">Download ${icon('down')}</a><a class="text-link" href="./${href}" aria-label="View PDF: ${title}">View PDF ${icon('external')}</a></div>
  </article>`).join('\n  ')}
</div>`;
}

export function notFound() {
  return `<header class="page-head">
  <p class="eyebrow">404 / Link not found</p>
  <h1>Page not <span>found.</span></h1>
  <p class="lede">This page may have moved. Try the home page or the writing archive.</p>
</header>
<div class="actions page-section"><a class="button primary" href="/">Back home ${icon('back')}</a><a class="button" href="/posts/">Writing archive ${icon('arrow')}</a></div>`;
}
