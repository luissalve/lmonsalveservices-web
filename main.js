const root = document.documentElement;
const spanish = root.lang === 'es';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const saveData = Boolean(navigator.connection?.saveData);
const themeToggle = document.querySelector('.theme-toggle');

function applyTheme(theme) {
  const light = theme === 'light';
  root.dataset.theme = theme;
  const labels = spanish ? ['Tema claro', 'Tema oscuro'] : ['Light theme', 'Dark theme'];
  const label = labels[Number(light)];
  themeToggle.setAttribute('aria-label', label);
  themeToggle.title = label;
  themeToggle.querySelector('use').setAttribute('href', light ? '#moon' : '#sun');
  document.querySelector('[name="theme-color"]').content = light ? '#faf8f3' : '#0c0d10';
}

applyTheme(root.dataset.theme);
themeToggle.hidden = false;
themeToggle.addEventListener('click', () => {
  applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
  try {
    localStorage.setItem('lm-theme', root.dataset.theme);
  } catch {
    /* The current page still supports switching without storage. */
  }
});

const menuToggle = document.querySelector('.menu-toggle');
const menu = document.querySelector('#menu');
const narrow = matchMedia('(max-width: 900px)');

function showMenu(expanded) {
  menuToggle.hidden = !narrow.matches;
  menuToggle.setAttribute('aria-expanded', String(expanded));
  menu.hidden = narrow.matches && !expanded;
}

showMenu(false);
menuToggle.addEventListener('click', () => {
  showMenu(menu.hidden);
  if (!menu.hidden) menu.querySelector('a').focus({ preventScroll: true });
});
narrow.addEventListener('change', () => showMenu(false));
document.querySelector('.mast').addEventListener('focusout', (event) => {
  if (!event.currentTarget.contains(event.relatedTarget)) showMenu(false);
});
document.addEventListener('click', (event) => {
  if (!menuToggle.contains(event.target)) showMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && narrow.matches && !menu.hidden) {
    showMenu(false);
    menuToggle.focus();
  }
});

const language = document.querySelector('.lang-toggle');
const languagePath = language.getAttribute('href');
const anchors = [
  '#main', '#top', '#work', '#examples', '#capabilities', '#proof', '#manufacturing', '#migration', '#freight', '#documents', '#voice', '#about', '#it-services', '#contact',
];
function preserveSection() {
  const hash = anchors.includes(location.hash) ? location.hash : '';
  language.setAttribute('href', languagePath + hash);
}
preserveSection();
window.addEventListener('hashchange', preserveSection);

function connectPicker(section, state) {
  const choices = section.querySelectorAll('[data-step]');
  const panels = section.querySelectorAll('[data-panel]');
  function select(index) {
    state.step = index;
    choices.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    panels.forEach((panel, i) => {
      panel.hidden = i !== index;
    });
    state.scene?.refresh();
  }
  choices.forEach((button, index) => {
    button.addEventListener('click', () => select(index));
  });
  section.querySelector('.picker').hidden = false;
  select(0);
}

function connectPlayback(section, state) {
  const button = section.querySelector('[data-motion-toggle]');
  const labels = spanish ? ['Animar', 'Pausar'] : ['Play', 'Pause'];
  const name = button.getAttribute('aria-label').split(' · ')[1];
  function setPlayback(playing) {
    state.playing = playing;
    const next = labels[Number(playing)];
    button.setAttribute('aria-label', next + ' · ' + name);
    button.querySelector('span').textContent = next;
    button.querySelector('use').setAttribute('href', playing ? '#pause' : '#play');
    state.scene.refresh();
  }
  button.hidden = false;
  button.addEventListener('click', () => setPlayback(!state.playing));
  reduced.addEventListener('change', (event) => {
    if (event.matches) setPlayback(false);
  });
  setPlayback(state.playing && !reduced.matches);
}

function prepareScene(section) {
  const canvas = section.querySelector('canvas');
  const poster = section.querySelector('img');
  const state = { step: 0, playing: !reduced.matches && !saveData, scene: null };
  connectPicker(section, state);

  async function load() {
    if (!canvas.getContext('2d')) return;
    try {
      const [{ mountScene }, { default: draw }] = await Promise.all([
        import('./assets/motion/motor.mjs'),
        section.dataset.scene === 'signal'
          ? import('./assets/motion/senal.mjs')
          : import('./assets/motion/red.mjs'),
      ]);
      canvas.hidden = false;
      poster.hidden = true;
      state.scene = mountScene(canvas, draw, state);
      connectPlayback(section, state);
    } catch {
      state.scene?.destroy();
      state.scene = null;
      canvas.hidden = true;
      poster.hidden = false;
    }
  }

  if (!('IntersectionObserver' in window)) {
    load();
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        load();
      }
    },
    { rootMargin: '300px' },
  );
  observer.observe(section);
}

document.querySelectorAll('[data-scene]').forEach(prepareScene);
