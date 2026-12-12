import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path/posix';
import { dateLabel, layout, number } from './layout.mjs';
import { home } from './views/home.mjs';
import { about, contact, education, experience, notFound, projects, resume } from './views/pages.mjs';
import { article, writing } from './views/writing.mjs';

const root = new URL('../', import.meta.url);
const at = (path) => new URL(path, root);
const read = (path) => readFileSync(at(path), 'utf8');

function readingTime(markdown) {
  let fence = '';
  let words = 0;
  for (const line of markdown.split(/\r?\n/)) {
    const marker = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    if (marker) {
      const [, delimiter, rest] = marker;
      if (!fence) fence = delimiter;
      else if (delimiter[0] === fence[0] && delimiter.length >= fence.length && !rest.trim()) fence = '';
      continue;
    }
    if (fence || /^ {4}|^\t/.test(line)) continue;
    const prose = line.replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/<[^>]+>|\bhttps?:\/\/\S+|&[a-z]+;/gi, ' ');
    words += (prose.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) ?? []).length;
  }
  return Math.ceil(words / 200) || undefined;
}

const seen = new Set();
const posts = JSON.parse(read('posts/blogs.json')).blogs
  .sort((a, b) => b.date.localeCompare(a.date))
  .map((post, index) => {
    assert.match(post.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(!seen.has(post.id), `Duplicate article ID: ${post.id}`);
    seen.add(post.id);
    assert.match(post.file, /^[a-z0-9-]+\.md$/);
    assert.match(post.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(new Date(`${post.date}T00:00:00Z`).toISOString().slice(0, 10), post.date);
    assert.ok(post.title && post.excerpt && post.category, `Missing metadata for ${post.id}`);
    const markdown = read(`posts/content/${post.file}`);
    assert.ok(markdown.trim(), `Empty article: ${post.file}`);
    return { ...post, index: number(index + 1, 3), dateLabel: dateLabel(post.date), minutes: readingTime(markdown) };
  });

const projectData = JSON.parse(read('projects/projects.json'));
for (const project of projectData) {
  for (const href of [project.github, project.live].filter(Boolean)) assert.equal(new URL(href).protocol, 'https:');
  assert.ok(project.categories.length && project.tags.length, `Missing project tags: ${project.title}`);
  assert.ok(project.categories.every((category) => ['ai', 'fullstack', 'security', 'other'].includes(category)));
}

const data = { posts, projects: projectData };
const pages = [
  { key: 'home', path: 'index.html', title: 'The Lone Operator', description: 'Portfolio of Adarsh Kumar, an AI/ML engineer, software developer, and security enthusiast in India. Explore projects, writing, and experience.', view: home },
  { key: 'about', path: 'about/index.html', title: 'About', description: 'About Adarsh Kumar: interests, development philosophy, and postgraduate work in artificial intelligence.', view: about },
  { key: 'education', path: 'education/index.html', title: 'Education', description: 'Academic record, from computer science and engineering to artificial intelligence at Delhi Technological University.', view: education },
  { key: 'experience', path: 'experience/index.html', title: 'Experience', description: 'Software engineering experience at HashedBit Innovations and Ecomsgenie.', view: experience },
  { key: 'projects', path: 'projects/index.html', title: 'Projects', description: 'Project archive covering AI, full-stack software, and cybersecurity, including NYX, Rocket07, and an ML-based web application firewall.', view: projects },
  { key: 'writing', path: 'posts/index.html', title: 'Writing archive', description: 'Technical notes on AI, Linux, networking, backend engineering, and building software.', view: writing },
  { key: 'writing', path: 'posts/blog.html', title: 'Reading room', description: 'Read a technical article from the writing archive.', view: article, article: true, styles: ['./styles.css'], scripts: ['../assets/vendor/marked.umd.js', '../assets/vendor/purify.min.js', '../assets/vendor/highlight.min.js', './scripts.js'] },
  { key: 'contact', path: 'contact/index.html', title: 'Contact', description: 'Connect by email or find Adarsh Kumar on GitHub, LinkedIn, and other technical platforms.', view: contact },
  { key: 'resume', path: 'pdf.html', title: 'Résumé', description: 'View or download the AI/ML engineer or full-stack developer résumé.', view: resume },
  { key: '404', path: '404.html', title: 'Page not found', description: 'The requested page was not found on this portfolio.', view: notFound },
];

const check = process.argv.includes('--check');
const changed = [];
for (const { view, ...page } of pages) {
  const html = layout({ ...page, content: view(data) });
  const target = at(page.path);
  const existing = existsSync(target) ? read(page.path).replace(/\r\n/g, '\n') : '';
  if (html === existing) continue;
  changed.push(page.path);
  if (!check) {
    mkdirSync(at(`${dirname(page.path)}/`), { recursive: true });
    writeFileSync(target, html);
  }
}
if (check && changed.length) {
  console.error(`Regenerate these pages with node tools/build.mjs: ${changed.join(', ')}`);
  process.exitCode = 1;
} else {
  console.log(`${check ? 'Verified' : 'Built'} ${pages.length} pages, ${posts.length} articles, and ${projectData.length} projects.`);
}
