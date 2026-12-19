// Home page only: hero sort animation, project text/screenshots from projects.json, profile card tilt.
// Shared behaviour (top bar, copy email, clock, year) is in site.js.

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Hero: messy fragments sort into a clean name ---------- */

const hero = document.querySelector('.hero');
const rawLayer = document.getElementById('heroRaw');
const heroLog = document.getElementById('heroLog');
const words = [...document.querySelectorAll('.hero__word')];

// Variants of each word; the last one in each list is the one that survives.
const variants = {
  sameer: ['sameer', 'SAMEER', ' Sameer ', 'samer', 'Sameer'],
  gupta: ['gupta,', 'GUPTA', 'Guptaa', ' gupta', 'Gupta'],
};
const junk = [
  'null', 'NaN', '""', 'undefined', 'row_1189', 'Sameer Gupta (2)', '{ }', 'n/a', 'sameer_gupta_final_v2',
  '7475', 'TODO', '\\n', 'id: 0042', 'ERROR', 'N/A', '[]', 'dup', '  ', 'None', '#REF!', 'S. Gupta?', '0.0',
  'tmp', 'lorem', 'select *', 'false', '???', 'v1_old', 'header,,', 'utf-8',
];

const random = (min, max) => min + Math.random() * (max - min);
const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

const runHero = async () => {
  const fragments = [...variants.sameer, ...variants.gupta, ...junk];
  const total = fragments.length;
  heroLog.textContent = `${total} fragments in, 2 words out`;

  if (reducedMotion) {
    hero.classList.add('is-sorted');
    return;
  }

  hero.classList.add('is-sorting');
  const bounds = hero.getBoundingClientRect();
  const width = bounds.width;
  const height = bounds.height;
  const compact = width < 640;
  const pool = compact ? junk.slice(0, 16) : junk;

  const tokens = [];
  const place = (text, { size, survivor = null }) => {
    const token = document.createElement('span');
    token.className = 'raw-token';
    token.textContent = text;
    token.style.fontSize = `${size}px`;
    rawLayer.append(token);
    const tokenWidth = token.offsetWidth;
    const x = random(width * 0.03, Math.max(width * 0.04, width - tokenWidth - width * 0.03));
    const y = random(height * 0.06, height * (compact ? 0.5 : 0.58));
    token.style.left = `${x}px`;
    token.style.top = `${y}px`;
    token.style.opacity = '0';
    tokens.push({ token, x, y, size, survivor });
    return { x, y };
  };

  // Scatter the losers first, then pick a spot for each surviving word.
  pool.forEach((text) => place(text, { size: random(compact ? 12 : 14, compact ? 22 : 30) }));
  Object.values(variants).forEach((list) => list.slice(0, -1).forEach((text) => {
    place(text, { size: random(compact ? 14 : 18, compact ? 26 : 40) });
  }));

  const titleSize = parseFloat(getComputedStyle(words[0]).fontSize);
  const survivorSize = compact ? 30 : 46;
  const starts = words.map((word) => {
    const rect = word.getBoundingClientRect();
    const left = rect.left - bounds.left;
    const top = rect.top - bounds.top;
    const x = random(width * 0.08, width * 0.6);
    const y = random(height * 0.12, height * 0.45);
    const scale = survivorSize / titleSize;
    word.style.transform = `translate(${x - left}px, ${y - top}px) scale(${scale})`;
    word.style.color = 'var(--muted)';
    return { word };
  });

  // 1. Fragments arrive.
  tokens.forEach(({ token }, index) => {
    token.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: index * 12, fill: 'forwards' });
  });
  await wait(650);

  // 2. Duplicates and junk get struck through and dropped.
  const order = tokens.slice().sort(() => Math.random() - 0.5);
  order.forEach(({ token }, index) => {
    setTimeout(() => {
      token.classList.add('is-struck');
      token.animate(
        [{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(14px)' }],
        { duration: 320, delay: 260, easing: 'ease-in', fill: 'forwards' },
      );
    }, index * 22);
  });
  await wait(order.length * 22 + 300);

  // 3. The survivors move into place.
  const moves = starts.map(({ word }, index) => {
    const from = word.style.transform;
    word.style.transform = '';
    word.style.color = '';
    return word.animate(
      [{ transform: from, color: getComputedStyle(document.body).getPropertyValue('--muted') }, { transform: 'none', color: getComputedStyle(document.body).color }],
      { duration: 820, delay: index * 90, easing: 'cubic-bezier(0.2, 0.75, 0.15, 1)' },
    ).finished;
  });
  await Promise.all(moves);

  // 4. Highlight the result and bring in the rest.
  hero.classList.remove('is-sorting');
  hero.classList.add('is-sorted');
  await wait(700);
  rawLayer.replaceChildren();
};

if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(runHero);
} else {
  runHero();
}

/* ---------- Project descriptions and screenshots from projects.json ---------- */
// The HTML carries fallbacks; projects.json (shared with the projects page) wins when it loads.
// Add an "image" to a project there and its screenshot appears in its row here too.

const repoDescriptions = document.querySelectorAll('[data-repo]');
const repoImages = document.querySelectorAll('[data-repo-image]');

repoImages.forEach((figure) => {
  const img = figure.querySelector('img');
  img.addEventListener('error', () => { figure.hidden = true; });
});

if (repoDescriptions.length || repoImages.length) {
  fetch('projects.json')
    .then((response) => (response.ok ? response.json() : {}))
    .then((projects) => {
      const byName = Object.fromEntries(Object.entries(projects).map(([name, details]) => [name.toLowerCase(), details]));
      repoDescriptions.forEach((element) => {
        const description = byName[element.dataset.repo.toLowerCase()]?.description;
        if (typeof description === 'string' && description) element.textContent = description;
      });
      repoImages.forEach((figure) => {
        const image = byName[figure.dataset.repoImage.toLowerCase()]?.image;
        if (typeof image !== 'string' || !image) return;
        const img = figure.querySelector('img');
        if (img.getAttribute('src') !== image) img.src = image;
        figure.hidden = false;
      });
    })
    .catch(() => {});
}

/* ---------- Profile card tilt ---------- */

const profileCard = document.querySelector('.profile-card');
if (profileCard && !reducedMotion) {
  profileCard.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    const box = profileCard.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * 2 - 1;
    const y = ((event.clientY - box.top) / box.height) * 2 - 1;
    profileCard.style.setProperty('--pc-pointer-x', `${((x + 1) * 50).toFixed(1)}%`);
    profileCard.style.setProperty('--pc-pointer-y', `${((y + 1) * 50).toFixed(1)}%`);
    profileCard.style.setProperty('--pc-rotate-x', `${(-y * 10).toFixed(2)}deg`);
    profileCard.style.setProperty('--pc-rotate-y', `${(x * 10).toFixed(2)}deg`);
    profileCard.style.setProperty('--pc-active', '1');
  });
  profileCard.addEventListener('pointerleave', () => {
    profileCard.style.setProperty('--pc-pointer-x', '50%');
    profileCard.style.setProperty('--pc-pointer-y', '50%');
    profileCard.style.setProperty('--pc-rotate-x', '0deg');
    profileCard.style.setProperty('--pc-rotate-y', '0deg');
    profileCard.style.setProperty('--pc-active', '0');
  });
}
