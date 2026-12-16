(() => {
  const root = document.documentElement;
  const one = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const language = one('#language');
  const theme = one('#theme');
  const menu = one('#menu-toggle');
  const nav = one('#nav');
  const dialog = one('#citation');
  const status = one('#copy-status');
  const translations = all('[data-zh]').map(el => [el, el.textContent]);
  const storage = {
    get(key) { try { return localStorage.getItem('xw-' + key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem('xw-' + key, value); } catch {} }
  };
  let zh = storage.get('language') === 'zh-CN';

  function changeLanguage() {
    root.lang = zh ? 'zh-CN' : 'en';
    document.title = zh ? 'Xingfa Wang · 水下计算机视觉' : 'Xingfa Wang · Underwater Computer Vision';
    translations.forEach(([element, en]) => {
      element.textContent = zh ? element.dataset.zh : en;
    });
    all('p[lang]').forEach(el => { el.hidden = el.lang !== root.lang; });
    language.lang = zh ? 'en' : 'zh-CN';
    language.querySelector('span').textContent = zh ? 'EN' : '中文';
    language.title = zh ? 'Switch to English' : '切换到中文';
    theme.title = zh ? '深色模式' : 'Dark mode';
    theme.setAttribute('aria-label', theme.title);
    nav.setAttribute('aria-label', zh ? '主导航' : 'Main');
    menu.setAttribute('aria-label', zh ? '菜单' : 'Menu');
    one('#citation form button').setAttribute('aria-label', zh ? '关闭' : 'Close');
    document.dispatchEvent(new Event('languagechange'));
    updateNav();
  }

  function changeTheme(dark) {
    root.dataset.theme = dark ? 'dark' : 'light';
    theme.querySelector('use').setAttribute('href', dark ? '#sun' : '#moon');
    theme.setAttribute('aria-pressed', String(dark));
  }

  language.addEventListener('click', () => {
    zh = !zh;
    changeLanguage();
    storage.set('language', root.lang);
  });
  theme.addEventListener('click', () => {
    changeTheme(root.dataset.theme !== 'dark');
    storage.set('theme', root.dataset.theme);
  });

  function expandNav(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.querySelector('use').setAttribute('href', open ? '#x' : '#menu');
  }
  menu.addEventListener('click', () => {
    expandNav(!nav.classList.contains('open'));
    if (nav.classList.contains('open')) nav.querySelector('a').focus();
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) expandNav(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      expandNav(false);
      menu.focus();
    }
  });
  document.addEventListener('focusin', event => {
    if (!nav.contains(event.target) && !menu.contains(event.target)) expandNav(false);
  });

  const sections = all('#nav a').map(link => [link, one(link.hash)]);
  function updateNav() {
    const end = Math.ceil(scrollY + innerHeight) >= root.scrollHeight - 2;
    const target = document.getElementById(location.hash.slice(1));
    const requested = sections.find(([, el]) => el.contains(target));
    const nearTop = Math.min(250, Math.max(140, innerHeight * 0.24));
    let current = sections.filter(([, el]) => el.getBoundingClientRect().top < nearTop).at(-1) || sections[0];
    // A tall window can show the entire page, or several final sections at once.
    if (end) {
      const top = target?.getBoundingClientRect().top;
      if (requested && top > 65 && top < innerHeight) current = requested;
      else current = scrollY < 2 ? sections[0] : sections.at(-1);
    }
    for (const [link] of sections) {
      if (link === current[0] && !link.hasAttribute('aria-current')) link.setAttribute('aria-current', 'location');
      if (link !== current[0]) link.removeAttribute('aria-current');
    }
  }
  window.addEventListener('hashchange', updateNav);
  window.addEventListener('scroll', updateNav, { passive: true });
  window.addEventListener('resize', updateNav);

  // The two illustrations use hand-drawn SVG masks, not model outputs.
  for (const slider of all('.comparison input')) {
    const render = () => slider.parentElement.style.setProperty('--split', slider.value + '%');
    slider.addEventListener('input', render);
    slider.hidden = false;
    render();
  }

  if (typeof dialog.showModal === 'function') {
    for (const cite of all('.cite')) {
      cite.hidden = false;
      cite.addEventListener('click', () => {
        const entry = cite.closest('article').querySelector('template');
        one('#citation pre').textContent = entry.content.textContent;
        status.textContent = '';
        dialog.showModal();
      });
    }
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    });
    one('#copy-citation').addEventListener('click', async () => {
      const code = one('#citation pre');
      try {
        await navigator.clipboard.writeText(code.textContent);
        status.textContent = zh ? '已复制' : 'Copied';
      } catch {
        const selection = window.getSelection();
        selection.selectAllChildren(code);
        status.textContent = zh ? '已选中，请手动复制' : 'Text selected. Copy manually.';
      }
    });
  }

  root.classList.add('js');
  one('#year').textContent = new Date().getFullYear();
  one('.tools').hidden = false;
  changeTheme(root.dataset.theme === 'dark');
  changeLanguage();
})();
