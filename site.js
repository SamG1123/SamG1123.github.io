// Shared by every page: top bar border, copy-email buttons, Bangalore clock, footer year.

const SITE_EMAIL = 'sameerg2330@gmail.com';

const topbar = document.querySelector('.topbar');
if (topbar) {
  const syncTopbar = () => topbar.classList.toggle('is-scrolled', window.scrollY > 8);
  syncTopbar();
  window.addEventListener('scroll', syncTopbar, { passive: true });
}

const toast = document.getElementById('toast');
let toastTimer = 0;
const showToast = (message) => {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2200);
};

document.querySelectorAll('[data-copy-email]').forEach((button) => {
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(SITE_EMAIL);
      showToast('Email address copied');
    } catch {
      window.location.href = `mailto:${SITE_EMAIL}`;
    }
  });
});

const clock = document.getElementById('clock');
if (clock) {
  const updateClock = () => {
    clock.textContent = new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false,
    }).format(new Date());
  };
  updateClock();
  setInterval(updateClock, 30000);
}

const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();
