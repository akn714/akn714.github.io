import { articleRow, icon, medium } from '../layout.mjs';
import { pageHead } from './pages.mjs';

export function writing({ posts }) {
  const groups = Map.groupBy(posts, (post) => post.date.slice(0, 4));
  let index = 0;
  return `${pageHead('06 / Writing archive', 'Field <span>notes.</span>', 'Thoughts, experiments, and notes from the terminal. I write about AI, networks, Linux, and building software.', `<p class="micro-label">$ ls ./writing</p><p>${posts.length} entries · Newest first</p>`)}
${[...groups].map(([year, entries]) => `<section class="archive-group" aria-labelledby="year-${year}">
  <h2 class="archive-year" id="year-${year}">${year}</h2>
  <ol class="archive-list" role="list" start="${index + 1}">${entries.map((post) => articleRow(post, ++index, { showRaw: true })).join('\n')}</ol>
</section>`).join('\n')}
<div class="archive-end"><p>I also publish on Medium.</p><a class="text-link" href="${medium}" rel="noreferrer">Medium profile ${icon('external')}</a></div>`;
}

export function article({ posts }) {
  const metadata = JSON.stringify(posts).replaceAll('<', '\\u003c');
  return `<div class="article-topline">
  <a class="text-link" href="./">${icon('back')} Back to the archive</a>
  <span class="micro-label">Writing / Reader</span>
</div>
<div class="reader" id="reader">
  <section class="reader-message" id="reader-message" aria-labelledby="reader-message-title">
    <h1 id="reader-message-title">Reading room</h1>
    <p id="reader-message-detail">Open an entry from the <a href="./">writing archive</a>.</p>
    <a class="text-link" id="reader-source-link" hidden>Read Markdown ${icon('arrow')}</a>
    <noscript><p>JavaScript is needed for the reading view. The <a href="./">archive</a> has direct links to the Markdown files.</p></noscript>
  </section>
  <article class="reader-article" id="reader-article" hidden>
    <header class="reader-header">
      <p class="eyebrow" id="reader-topic"></p>
      <h1 id="reader-title"></h1>
      <p class="reader-intro" id="reader-excerpt"></p>
      <div class="reader-meta"><time id="reader-date"></time><span id="reader-time" hidden></span><a class="text-link" id="reader-markdown">Markdown ${icon('external')}</a></div>
    </header>
    <div class="reader-layout" id="reader-layout">
      <aside class="reader-sidebar" id="reader-sidebar" hidden>
        <details id="reader-outline"><summary>On this page</summary><nav aria-label="Article outline"><ol id="reader-outline-links" role="list"></ol></nav></details>
      </aside>
      <div class="prose" id="reader-body"></div>
    </div>
    <nav class="reader-pager" id="reader-pager" aria-label="More articles"></nav>
  </article>
</div>
<script type="application/json" id="post-index">${metadata}</script>
<template id="reader-pager-link"><a><span class="micro-label"></span><strong></strong></a></template>`;
}
