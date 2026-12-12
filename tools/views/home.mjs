import { articleRow, icon, projectCard, resumes } from '../layout.mjs';

const profileLinks = [
  ['about', '02', 'About', 'Interests and how I work'],
  ['education', '03', 'Education', 'Academic background'],
  ['experience', '04', 'Experience', 'Work and responsibilities'],
  ['contact', '07', 'Contact', 'Email and other profiles'],
];

export function home({ projects, posts }) {
  const featured = projects.filter((project) => project.featured);
  return `<section class="hero" id="home" aria-labelledby="home-title">
  <div class="hero-copy">
    <p class="eyebrow">The Lone Operator <span aria-hidden="true">/</span> Personal portfolio</p>
    <h1 id="home-title">Adarsh <span>Kumar</span></h1>
    <p class="hero-role">AI/ML Engineer · Software Developer · Security Enthusiast</p>
    <p class="hero-lede">Building intelligent systems, exploring security, and turning ideas into working software.</p>
    <p class="hero-summary">I work across machine learning and full-stack development. I’m drawn to practical AI, Linux, and the details that explain how systems behave under the surface.</p>
    <div class="actions">
      <a class="button primary" href="./projects/">View Projects ${icon('arrow')}</a>
      <a class="button" href="./posts/">Read My Writing</a>
      <a class="text-link" href="./${resumes.ai}" download>Download Résumé ${icon('down')}</a>
    </div>
    <div class="hero-social"><span>ELSEWHERE</span><a class="text-link" href="https://github.com/akn714" rel="noreferrer">GitHub ${icon('external')}</a><a class="text-link" href="https://www.linkedin.com/in/akn714" rel="noreferrer">LinkedIn ${icon('external')}</a></div>
  </div>
  <figure class="workstation">
    <figcaption class="workstation-caption"><span>Operator profile</span><span>India · UTC+05:30</span></figcaption>
    <div class="station">
      <div class="station-bar"><span class="station-dots" aria-hidden="true"><i></i><i></i><i></i></span><span>~/operator/profile</span></div>
      <div class="station-screen">
        <dl class="station-log">
          <div><dt><span aria-hidden="true">01</span><code>$ whoami</code></dt><dd>adarsh_kumar</dd></div>
          <div><dt><span aria-hidden="true">02</span><code>$ cat interests.txt</code></dt><dd><span>artificial_intelligence</span><span>generative_ai</span><span>cybersecurity</span><span>software_engineering</span><span>linux_and_networking</span></dd></div>
          <div><dt><span aria-hidden="true">03</span><code>$ cat now.txt</code></dt><dd>studying_ai_at_dtu<span class="cursor" aria-hidden="true"></span></dd></div>
        </dl>
      </div>
      <div class="station-foot"><strong><span class="signal" aria-hidden="true"></span>Open to opportunities</strong><span>Read-only profile</span></div>
    </div>
  </figure>
</section>
<section class="home-section" id="project" aria-labelledby="selected-work">
  <header class="section-head">
    <div><p class="eyebrow"><span class="section-index">01</span> / Project files</p><h2 id="selected-work">Selected work</h2></div>
    <a class="text-link" href="./projects/">All ${projects.length} projects ${icon('arrow')}</a>
  </header>
  <ul class="project-grid" id="projects" role="list">${featured.map((project, index) => projectCard(project, index + 1)).join('\n')}</ul>
</section>
<section class="home-section" aria-labelledby="recent-writing">
  <header class="section-head">
    <div><p class="eyebrow"><span class="section-index">02</span> / Field notes</p><h2 id="recent-writing">Recent writing</h2></div>
    <a class="text-link" href="./posts/">Writing archive ${icon('arrow')}</a>
  </header>
  <ol class="archive-list" role="list">${posts.slice(0, 3).map((post, index) => articleRow(post, index + 1, { prefix: './posts/' })).join('\n')}</ol>
</section>
<section class="home-section" aria-labelledby="site-directory">
  <header class="section-head"><div><p class="eyebrow"><span class="section-index">03</span> / Directory</p><h2 id="site-directory">More about me</h2></div></header>
  <ul class="home-index" role="list">${profileLinks.map(([route, index, title, description]) => `
    <li id="${route}"><a href="./${route}/"><span class="micro-label" aria-hidden="true">/${index}</span><span class="index-name">${title} ${icon('arrow')}</span><span>${description}</span></a></li>`).join('')}
  </ul>
</section>`;
}
