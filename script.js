(() => {
  const STORAGE_KEY = 'portfolio-theme';
  const THEMES = ['light', 'dark'];
  const root = document.documentElement;

  function readSavedTheme() {
    try {
      const savedTheme = window.localStorage.getItem(STORAGE_KEY);
      return THEMES.includes(savedTheme) ? savedTheme : null;
    } catch {
      // Sem acesso ao armazenamento, a página usa o tema do sistema.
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

  function getSystemTheme() {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function setupThemeToggle() {
    const button = document.getElementById('theme-toggle');
    const updateLabel = () => {
      const nextThemeName = root.dataset.theme === 'dark' ? 'claro' : 'escuro';
      button.setAttribute('aria-label', `Usar tema ${nextThemeName}`);
    };

    button.addEventListener('click', () => {
      const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = nextTheme;
      saveTheme(nextTheme);
      updateLabel();
    });
    updateLabel();
  }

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
  }

  // O script roda no <head> para definir o tema antes de a página aparecer.
  root.classList.add('js');
  root.dataset.theme = readSavedTheme() ?? getSystemTheme();

  document.addEventListener('DOMContentLoaded', () => {
    setupThemeToggle();
    setupMenu();
  });
})();
