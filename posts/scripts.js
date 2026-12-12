(() => {
  const lookup = (id) => document.getElementById(id);
  const posts = JSON.parse(lookup('post-index').textContent);
  const id = new URLSearchParams(location.search).get('id');
  const position = posts.findIndex((post) => post.id === id);
  const post = posts[position];
  const sourceURL = (entry) => `./content/${encodeURIComponent(entry.file)}`;
  const articleURL = (entry) => `./blog.html?id=${encodeURIComponent(entry.id)}`;

  if (!id) return;
  if (id === 'fullstack-journey') {
    // The old JSON entry's Markdown duplicates this published note.
    location.replace(articleURL({ id: 'text-preprocessing-nlp' }));
    return;
  }
  if (!post) {
    lookup('reader-message-title').textContent = 'Article not found';
    return;
  }

  function updateMetadata() {
    const canonical = new URL(articleURL(post), 'https://akn714.github.io/posts/').href;
    document.title = `${post.title} · Adarsh Kumar`;
    document.querySelector('meta[name="description"]').content = post.excerpt;
    document.querySelector('meta[property="og:title"]').content = document.title;
    document.querySelector('meta[property="og:description"]').content = post.excerpt;
    const openGraphUrl = document.createElement('meta');
    openGraphUrl.setAttribute('property', 'og:url');
    openGraphUrl.content = canonical;
    const canonicalLink = document.createElement('link');
    canonicalLink.rel = 'canonical';
    canonicalLink.href = canonical;
    document.head.append(openGraphUrl, canonicalLink);
  }

  function addOutline(body) {
    const headings = [...body.querySelectorAll('h1, h2, h3, h4, h5, h6')];
    if (!headings.length) return;
    // The reader already supplies the article's h1. Keep each heading's text and
    // relative nesting, but normalize notes that start at h3 or skip a level.
    const rank = (heading) => Number(heading.tagName.slice(1));
    const shallowest = Math.min(...headings.map(rank));
    const used = new Set();
    const outline = [];
    let previousLevel = 1;
    for (const original of headings) {
      const level = Math.min(6, previousLevel + 1, 2 + rank(original) - shallowest);
      previousLevel = level;
      const heading = document.createElement(`h${level}`);
      heading.append(...original.childNodes);
      const text = heading.textContent.trim();
      const slug = text.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '')
        .replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'section';
      const base = `section-${slug}`;
      let anchor = base;
      for (let suffix = 2; used.has(anchor); suffix++) anchor = `${base}-${suffix}`;
      used.add(anchor);
      heading.id = anchor;
      original.replaceWith(heading);
      if (text && (level === 2 || level === 3)) outline.push({ anchor, text, level });
    }
    if (outline.length < 3) return;
    const list = lookup('reader-outline-links');
    for (const { anchor, text, level } of outline) {
      const item = document.createElement('li');
      if (level === 3) item.className = 'outline-nested';
      const link = document.createElement('a');
      link.href = `#${encodeURIComponent(anchor)}`;
      link.textContent = text;
      item.append(link);
      list.append(item);
    }
    lookup('reader-outline').open = matchMedia('(min-width: 61rem)').matches;
    lookup('reader-sidebar').hidden = false;
    lookup('reader-layout').classList.add('has-outline');
  }

  function prepareContent(body) {
    for (const table of body.querySelectorAll('table')) {
      const wrapper = document.createElement('div');
      wrapper.className = 'table-scroll';
      wrapper.tabIndex = 0;
      wrapper.setAttribute('role', 'region');
      wrapper.setAttribute('aria-label', 'Article table; scroll for more columns');
      table.before(wrapper);
      wrapper.append(table);
    }
    for (const pre of body.querySelectorAll('pre')) {
      pre.tabIndex = 0;
      pre.setAttribute('role', 'region');
      pre.setAttribute('aria-label', 'Code block');
      const code = pre.firstElementChild;
      if (code && [...code.classList].some((name) => name.startsWith('language-') && window.hljs?.getLanguage(name.slice(9)))) {
        window.hljs.highlightElement(code);
      }
    }
    for (const image of body.querySelectorAll('img')) {
      image.loading = 'lazy';
      image.decoding = 'async';
      image.referrerPolicy = 'no-referrer';
    }
    for (const link of body.querySelectorAll('a[href]')) {
      if (link.origin === 'https://akn714.github.io' && link.pathname === '/posts/blog.html') {
        link.href = `./blog.html${link.search}${link.hash}`;
      } else if (link.origin !== location.origin) {
        link.rel = 'noreferrer';
      }
    }
  }

  function addPagerLink(entry, label, kind) {
    if (!entry) return;
    const link = lookup('reader-pager-link').content.firstElementChild.cloneNode(true);
    link.href = articleURL(entry);
    link.className = `pager-${kind}`;
    link.querySelector('span').textContent = label;
    link.querySelector('strong').textContent = entry.title;
    lookup('reader-pager').append(link);
  }

  async function render() {
    const source = lookup('reader-source-link');
    source.href = sourceURL(post);
    updateMetadata();
    try {
      const response = await fetch(sourceURL(post));
      if (!response.ok) throw new Error(`Markdown request returned ${response.status}`);
      const markdown = await response.text();
      const fragment = window.DOMPurify.sanitize(window.marked.parse(markdown, { gfm: true, breaks: true }), {
        RETURN_DOM_FRAGMENT: true,
        ALLOWED_TAGS: ['a', 'abbr', 'b', 'blockquote', 'br', 'caption', 'code', 'del', 'em', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'hr', 'i', 'img', 'li', 'ol', 'p', 'pre', 's', 'strong', 'table', 'tbody', 'td', 'th', 'thead', 'tr', 'ul'],
        ALLOWED_ATTR: ['align', 'alt', 'class', 'href', 'src', 'start', 'title'],
        ALLOW_DATA_ATTR: false,
        ALLOW_ARIA_ATTR: false,
      });
      const firstHeading = fragment.firstElementChild;
      if (firstHeading?.tagName === 'H1' && firstHeading.textContent.trim() === post.title) firstHeading.remove();
      const body = lookup('reader-body');
      body.append(fragment);
      addOutline(body);
      prepareContent(body);
      lookup('reader-topic').textContent = `${post.index} / ${post.category}`;
      lookup('reader-title').textContent = post.title;
      lookup('reader-excerpt').textContent = post.excerpt;
      lookup('reader-date').dateTime = post.date;
      lookup('reader-date').textContent = post.dateLabel;
      if (post.minutes) {
        lookup('reader-time').textContent = `${post.minutes} min read`;
        lookup('reader-time').hidden = false;
      }
      lookup('reader-markdown').href = sourceURL(post);
      addPagerLink(posts[position - 1], '← Newer note', 'newer');
      addPagerLink(posts[position + 1], 'Older note →', 'older');
      lookup('reader-message').hidden = true;
      lookup('reader-article').hidden = false;
      if (location.hash) {
        try { lookup(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView(); } catch { /* Invalid fragment. */ }
      }
    } catch (error) {
      console.error('Unable to render the article:', error);
      lookup('reader-message-title').textContent = 'Could not load this article';
      lookup('reader-message-detail').textContent = 'Try reloading or open the Markdown source.';
      source.hidden = false;
    }
  }

  render();
})();
