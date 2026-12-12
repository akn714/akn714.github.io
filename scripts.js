(() => {
  if (document.body.dataset.page === 'home') {
    const legacySections = new Map([
      ['#about', 'about/'], ['#education', 'education/'], ['#experience', 'experience/'],
      ['#project', 'projects/'], ['#projects', 'projects/'], ['#contact', 'contact/'],
    ]);
    const followLegacyLink = () => {
      const route = legacySections.get(location.hash);
      if (route) location.replace(new URL(route, location.href));
    };
    followLegacyLink();
    addEventListener('hashchange', followLegacyLink);
  }

  const root = document.documentElement;
  const themeButton = document.querySelector('[data-theme-toggle]');
  const color = document.querySelector('meta[name="theme-color"]');
  const setTheme = (theme) => {
    root.dataset.theme = theme;
    themeButton.setAttribute('aria-label', `Switch to ${theme === 'light' ? 'dark' : 'light'} theme`);
    color.content = theme === 'light' ? '#f4f4ec' : '#0b0f0d';
  };
  setTheme(root.dataset.theme);
  themeButton.hidden = false;
  themeButton.addEventListener('click', () => {
    const theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    setTheme(theme);
    try { localStorage.setItem('theme', theme); } catch { /* The current page still switches theme. */ }
  });

  const header = document.querySelector('[data-site-header]');
  const menu = header.querySelector('[data-menu-toggle]');
  const mobile = matchMedia('(max-width: 66rem)');
  const setMenu = (open) => {
    header.classList.toggle('menu-expanded', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  header.classList.add('has-menu');
  menu.hidden = false;
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    setMenu(open);
    if (open) header.querySelector('.site-nav a').focus();
  });
  mobile.addEventListener('change', () => setMenu(false));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menu.focus();
    }
  });
  document.addEventListener('click', (event) => {
    if (!header.contains(event.target) || event.target.closest('.site-nav a')) setMenu(false);
  });
  header.addEventListener('focusout', (event) => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
  });

  const filters = document.querySelector('[data-project-filters]');
  if (filters) {
    const buttons = [...filters.querySelectorAll('[data-filter]')];
    const projects = [...document.querySelectorAll('[data-categories]')];
    const status = document.querySelector('[data-project-count]');
    filters.hidden = false;
    for (const button of buttons) {
      button.addEventListener('click', () => {
        const category = button.dataset.filter;
        for (const choice of buttons) choice.setAttribute('aria-pressed', String(choice === button));
        let visible = 0;
        for (const project of projects) {
          project.hidden = category !== 'all' && !project.dataset.categories.split(' ').includes(category);
          if (!project.hidden) visible++;
        }
        status.textContent = `Showing ${visible} of ${projects.length} projects`;
      });
    }
  }

  const copyButton = document.querySelector('[data-copy-email]');
  if (copyButton && navigator.clipboard?.writeText) {
    const email = document.querySelector('[data-email]');
    const status = document.querySelector('[data-copy-status]');
    copyButton.hidden = false;
    copyButton.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(email.textContent.trim());
        status.textContent = 'Email copied.';
      } catch {
        status.textContent = 'Could not copy. You can select and copy the address above.';
      }
    });
  }
})();
