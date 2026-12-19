const body = document.body;
const menuToggle = document.getElementById('menuToggle');
const mobileNav = document.getElementById('mobileNav');
const themeToggle = document.getElementById('themeToggle');
const copyEmail = document.getElementById('copyEmail');
const toast = document.getElementById('toast');
const clock = document.getElementById('clock');

menuToggle.addEventListener('click', () => {
  const open = mobileNav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', open);
  menuToggle.innerHTML = open ? 'Close <span>×</span>' : 'Menu <span>+</span>';
});

mobileNav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    mobileNav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.innerHTML = 'Menu <span>+</span>';
  });
});

const syncThemeIcon = () => {
  themeToggle.textContent = body.classList.contains('light') ? '☼' : '◐';
};
syncThemeIcon();

themeToggle.addEventListener('click', () => {
  const light = body.classList.toggle('light');
  syncThemeIcon();
  try {
    localStorage.setItem('theme', light ? 'light' : 'dark');
  } catch {
    // Storage can be unavailable (e.g. private mode); the toggle still works for this page.
  }
});

const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

// Featured project descriptions come from projects.json (shared with the projects page);
// the text in the HTML is only a fallback if the file can't be loaded.
const repoDescriptions = document.querySelectorAll('[data-repo]');
if (repoDescriptions.length) {
  fetch('projects.json')
    .then((response) => (response.ok ? response.json() : {}))
    .then((projects) => {
      const byName = Object.fromEntries(Object.entries(projects).map(([name, details]) => [name.toLowerCase(), details]));
      repoDescriptions.forEach((element) => {
        const description = byName[element.dataset.repo.toLowerCase()]?.description;
        if (typeof description === 'string' && description) element.textContent = description;
      });
    })
    .catch(() => {});
}

copyEmail.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText('sameerg2330@gmail.com');
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2200);
  } catch {
    window.location.href = 'mailto:sameerg2330@gmail.com';
  }
});

const updateClock = () => {
  clock.textContent = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date());
};
updateClock();
setInterval(updateClock, 30000);

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));

const profileCard = document.querySelector('.profile-card');
if (profileCard && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  profileCard.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    const bounds = profileCard.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
    const y = ((event.clientY - bounds.top) / bounds.height) * 2 - 1;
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

const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.side-nav a');
window.addEventListener('scroll', () => {
  let current = 'top';
  sections.forEach((section) => {
    if (window.scrollY >= section.offsetTop - 260) current = section.id;
  });
  navLinks.forEach((link) => link.classList.toggle('active', link.getAttribute('href') === `#${current}`));
}, { passive: true });
