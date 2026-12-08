(() => {
  const STORAGE_KEY = 'portfolio-theme';
  const THEMES = ['light', 'dark'];
  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* Tema */
  function readSavedTheme() {
    try {
      const savedTheme = window.localStorage.getItem(STORAGE_KEY);
      return THEMES.includes(savedTheme) ? savedTheme : null;
    } catch {
      // Sem acesso ao armazenamento, a página segue o tema do sistema.
      return null;
    }
  }

  function saveTheme(theme) {
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Sem acesso ao armazenamento, a escolha vale só durante esta visita.
    }
  }

  function systemTheme() {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function applyTheme(theme) {
    root.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'dark' ? '#0c0c0d' : '#f5f5f7';
  }

  function setupThemeToggle() {
    const button = document.getElementById('theme-toggle');
    const updateLabel = () => {
      const next = root.dataset.theme === 'dark' ? 'claro' : 'escuro';
      button.setAttribute('aria-label', `Usar tema ${next}`);
    };
    button.addEventListener('click', () => {
      const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme(nextTheme);
      saveTheme(nextTheme);
      updateLabel();
    });
    updateLabel();
  }

  /* Menu do celular */
  function setupMenu() {
    const button = document.getElementById('menu-toggle');
    const nav = document.getElementById('site-nav');
    const isOpen = () => nav.dataset.open === 'true';
    const setOpen = (open) => {
      nav.dataset.open = String(open);
      button.setAttribute('aria-expanded', String(open));
      button.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    };
    button.addEventListener('click', () => setOpen(!isOpen()));
    nav.addEventListener('click', (event) => {
      if (event.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || !isOpen()) return;
      setOpen(false);
      button.focus();
    });
    document.addEventListener('click', (event) => {
      if (isOpen() && !event.target.closest('.nav-capsule')) setOpen(false);
    });
  }

  /* Tela de carregamento: conta de 0 a 100 enquanto as imagens da abertura chegam */
  function setupLoader(onDone) {
    const loader = document.querySelector('.loader');
    if (!loader) { onDone(); return; }
    let seen = false;
    try { seen = window.sessionStorage.getItem('portfolio-loaded') === '1'; } catch { /* sem armazenamento */ }
    if (reduceMotion.matches || seen) {
      loader.classList.add('is-gone');
      onDone();
      return;
    }
    const digits = loader.querySelector('.loader-digits');
    const images = [...document.querySelectorAll('.hero-deck img')];
    const ready = Promise.all(images.map((img) => (img.complete ? Promise.resolve() : img.decode().catch(() => {}))));
    const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
    let loaded = false;
    Promise.race([Promise.all([ready, fonts]), new Promise((r) => setTimeout(r, 2500))]).then(() => { loaded = true; });

    const start = performance.now();
    let shown = 0;
    const tick = (now) => {
      const elapsed = now - start;
      // Sobe rápido até 80 e só termina quando tudo carregou (no mínimo 0,9 s)
      const target = loaded && elapsed > 900 ? 100 : Math.min(86, (elapsed / 900) * 80);
      shown += (target - shown) * 0.12;
      if (target === 100 && shown > 99.4) shown = 100;
      digits.textContent = Math.round(shown);
      loader.style.setProperty('--p', (shown / 100).toFixed(3));
      if (shown < 100) { requestAnimationFrame(tick); return; }
      try { window.sessionStorage.setItem('portfolio-loaded', '1'); } catch { /* sem armazenamento */ }
      setTimeout(() => {
        loader.classList.add('is-done');
        onDone();
        loader.addEventListener('transitionend', () => loader.classList.add('is-gone'), { once: true });
      }, 180);
    };
    requestAnimationFrame(tick);
  }

  /* Palavra que troca dentro dos parênteses */
  function setupParen() {
    const windowEl = document.querySelector('.paren-window');
    if (!windowEl) return;
    const track = windowEl.querySelector('.paren-track');
    const words = [...track.children];
    const measure = (i) => words[i].getBoundingClientRect().width;
    let index = 0;
    const set = () => windowEl.style.setProperty('--w', `${measure(index)}px`);
    set();
    window.addEventListener('resize', set);
    if (reduceMotion.matches) return;
    setInterval(() => {
      if (document.hidden) return;
      index += 1;
      track.style.setProperty('--i', index);
      windowEl.style.setProperty('--w', `${measure(index)}px`);
      // A última palavra repete a primeira: volta ao início sem pulo visível
      if (index === words.length - 1) {
        setTimeout(() => {
          track.classList.add('no-anim');
          index = 0;
          track.style.setProperty('--i', 0);
          track.offsetHeight; // aplica a posição antes de religar a transição
          track.classList.remove('no-anim');
        }, 900);
      }
    }, 2400);
  }

  /* Entradas ao rolar */
  function setupReveal() {
    const targets = document.querySelectorAll('[data-reveal], .contact .display-1, .hero-deck');
    if (!('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-in'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    targets.forEach((el) => io.observe(el));
  }

  /* Leque de prévias na abertura: segue o ponteiro e se abre com a rolagem */
  function setupDeck() {
    const deck = document.querySelector('.hero-deck');
    if (!deck || reduceMotion.matches) return;
    setTimeout(() => deck.classList.add('is-live'), 1600);
    window.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      const x = (event.clientX / window.innerWidth) * 2 - 1;
      deck.style.setProperty('--mx', x.toFixed(3));
    }, { passive: true });
  }

  /* Título com letras que somem aos poucos */
  function setupFadeWord() {
    const title = document.querySelector('.fade-word');
    if (!title) return null;
    const text = title.textContent;
    title.setAttribute('aria-label', text);
    title.textContent = '';
    const chars = [];
    // Cada palavra fica num bloco que não quebra, para a linha só quebrar entre palavras
    text.split(' ').forEach((word, w, words) => {
      const wordEl = document.createElement('span');
      wordEl.className = 'word';
      wordEl.setAttribute('aria-hidden', 'true');
      [...(w < words.length - 1 ? `${word} ` : word)].forEach((c) => {
        const span = document.createElement('span');
        span.className = 'ch';
        span.textContent = c;
        wordEl.append(span);
        chars.push(span);
      });
      title.append(wordEl);
    });
    return { title, chars };
  }

  /* Conversa da Red Dev: mensagens aparecem uma a uma */
  function setupChat() {
    const chat = document.querySelector('.chat');
    if (!chat) return;
    const msgs = [...chat.querySelectorAll('.msg')];
    if (reduceMotion.matches || !('IntersectionObserver' in window)) {
      msgs.forEach((m) => m.classList.add('is-shown'));
      return;
    }
    let started = false;
    const run = () => {
      msgs.forEach((m, i) => {
        setTimeout(() => {
          m.classList.add('is-shown');
          if (i > 1) msgs[i - 2].classList.add('is-old');
        }, 400 + i * 1100);
      });
    };
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started) {
        started = true;
        run();
        io.disconnect();
      }
    }, { threshold: 0.4 });
    io.observe(chat);
  }

  /* Tudo o que depende da rolagem roda num único quadro de animação */
  function setupScrollScenes(fade) {
    const header = document.querySelector('.site-header');
    const ruler = document.querySelector('.ruler');
    const deck = document.querySelector('.hero-deck');
    const plane = document.querySelector('.mosaic-plane');
    const work = document.querySelector('.work');
    const workItems = [...document.querySelectorAll('.work-item')];
    const workCurrent = document.querySelector('.work-current');
    const floaters = [...document.querySelectorAll('.work-floaters img')];
    const skills = [...document.querySelectorAll('.skill')];
    const skillsCurrent = document.querySelector('.skills-current');
    const navLinks = [...document.querySelectorAll('.site-nav a')];
    const sections = navLinks.map((a) => document.querySelector(a.getAttribute('href')));
    const desktop = window.matchMedia('(min-width: 64rem)');

    const TICKS = 64;
    const ticks = [];
    for (let i = 0; i < TICKS; i += 1) {
      const t = document.createElement('i');
      ruler.append(t);
      ticks.push(t);
    }

    work.style.setProperty('--items', workItems.length);
    let activeWork = -1;
    let lastY = window.scrollY;
    let queued = false;

    const setWork = (index) => {
      if (index === activeWork) return;
      workItems.forEach((item, i) => {
        item.classList.toggle('was-active', i === activeWork);
        item.classList.toggle('is-active', i === index);
        // Nomes mais perto do ativo ficam mais escuros
        const d = Math.abs(i - index);
        item.querySelector('.work-name').style.setProperty('--o', Math.max(0.12, 0.42 - d * 0.1).toFixed(2));
      });
      activeWork = index;
      workCurrent.textContent = String(index + 1).padStart(2, '0');
    };

    const update = () => {
      queued = false;
      const y = window.scrollY;
      const vh = window.innerHeight;
      const max = document.documentElement.scrollHeight - vh;
      const progress = max > 0 ? y / max : 0;

      // Cabeçalho: sombra e some ao descer
      root.classList.toggle('is-scrolled', y > 24);
      const menuOpen = document.getElementById('site-nav').dataset.open === 'true';
      root.classList.toggle('is-hidden-nav', y > lastY + 2 && y > vh * 0.8 && !menuOpen);
      if (y < lastY - 2) root.classList.remove('is-hidden-nav');
      lastY = y;

      // Régua
      const at = progress * (TICKS - 1);
      ticks.forEach((t, i) => {
        const l = Math.max(0, 1 - Math.abs(i - at) / 4);
        t.style.setProperty('--l', l.toFixed(2));
      });

      if (!reduceMotion.matches) {
        // Leque da abertura se abre ao rolar
        if (deck) deck.style.setProperty('--sy', Math.min(1, y / vh).toFixed(3));
        // Mosaico aproxima conforme passa
        if (plane) {
          const r = plane.parentElement.getBoundingClientRect();
          const p = Math.min(1, Math.max(0, 1 - (r.top + r.height) / (vh + r.height)));
          plane.style.setProperty('--zoom', (1.15 + p * 0.35).toFixed(3));
        }
      }

      // Projetos: o item ativo depende de quanto da seção já passou
      if (desktop.matches && workItems.length) {
        const r = work.getBoundingClientRect();
        const span = r.height - vh;
        const p = span > 0 ? Math.min(0.9999, Math.max(0, -r.top / span)) : 0;
        setWork(Math.floor(p * workItems.length));
        if (!reduceMotion.matches) {
          floaters.forEach((f, i) => {
            const speed = [0.35, -0.25, 0.5, -0.4, 0.2, 0.6][i % 6];
            f.style.setProperty('--fy', (r.top * speed * 0.35).toFixed(1));
          });
        }
      }

      // Competências: a mais perto do centro da tela fica em destaque
      let best = 0;
      let bestDist = Infinity;
      skills.forEach((s, i) => {
        const r = s.getBoundingClientRect();
        const d = Math.abs(r.top + r.height / 2 - vh * 0.5);
        if (d < bestDist) { bestDist = d; best = i; }
      });
      skills.forEach((s, i) => {
        s.classList.toggle('is-current', i === best);
        s.style.setProperty('--o', Math.max(0.18, 0.5 - Math.abs(i - best) * 0.12).toFixed(2));
      });
      if (skillsCurrent) skillsCurrent.textContent = String(best + 1).padStart(2, '0');

      // "Aprender sempre." perde tinta letra a letra conforme entra na tela
      if (fade) {
        const r = fade.title.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.9)));
        const n = fade.chars.length;
        fade.chars.forEach((c, i) => {
          const pos = i / (n - 1);
          const shade = Math.max(0, pos - p * 0.55) * 1.4;
          c.style.setProperty('--a', Math.max(0.16, 1 - shade).toFixed(2));
          c.style.setProperty('--y', `${(Math.max(0, shade) * 0.12).toFixed(3)}em`);
        });
      }

      // Menu: marca a seção visível
      let current = -1;
      sections.forEach((s, i) => {
        if (s && s.getBoundingClientRect().top < vh * 0.45) current = i;
      });
      navLinks.forEach((a, i) => {
        if (i === current) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    };

    const queue = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(update);
    };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    update();

    // Teclado: ao focar um link de um projeto escondido, rola até ele
    workItems.forEach((item, i) => {
      item.addEventListener('focusin', () => {
        if (!desktop.matches || i === activeWork) return;
        const span = work.offsetHeight - window.innerHeight;
        const top = work.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: top + span * ((i + 0.5) / workItems.length), behavior: 'auto' });
        setWork(i);
      });
    });
  }

  // O script roda no <head> para definir o tema antes de a página aparecer.
  root.classList.add('js');
  applyTheme(readSavedTheme() ?? systemTheme());

  document.addEventListener('DOMContentLoaded', () => {
    setupThemeToggle();
    setupMenu();
    const fade = setupFadeWord();
    setupScrollScenes(fade);
    setupParen();
    setupDeck();
    setupChat();
    setupLoader(() => {
      document.querySelector('.hero').classList.add('is-in');
      setupReveal();
    });
  });
})();
