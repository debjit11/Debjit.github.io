const header = document.querySelector('.site-header');
const nav = document.querySelector('nav');
const menu = document.querySelector('.menu-toggle');
const links = [...nav.querySelectorAll('a')];
const sections = links.map(link => document.querySelector(link.hash));
const contact = document.querySelector('#contact');

function setMenu(open) {
  header.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}

menu.hidden = false;
menu.addEventListener('click', () => {
  const opening = !header.classList.contains('open');
  setMenu(opening);
  if (opening) links[0].focus({ preventScroll: true });
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
header.addEventListener('focusout', event => {
  if (!header.contains(event.relatedTarget)) setMenu(false);
});
matchMedia('(min-width: 62.01rem)').addEventListener('change', () => setMenu(false));

// Keep section links usable without JavaScript and keep the root address clean.
function showSection(target) {
  target.tabIndex = -1;
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: 'start' });
}
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const target = document.getElementById(link.hash.slice(1));
  if (!target) return;
  event.preventDefault();
  showSection(target);
});
if (location.hash) {
  const target = document.getElementById(location.hash.slice(1));
  if (target) {
    history.replaceState(null, '', location.pathname + location.search);
    window.addEventListener('load', () => showSection(target), { once: true });
  }
}

// Select the section at the reading position, including short sections near the footer.
function updateNav() {
  const readingLine = Math.max(innerHeight * .32, header.offsetHeight + 24);
  const index = sections.findLastIndex(section => section.getBoundingClientRect().top <= readingLine);
  const atContact = contact.getBoundingClientRect().top <= readingLine ||
    Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight;
  header.classList.toggle('solid', scrollY > 16);
  links.forEach((link, i) => {
    if (index === i && !atContact) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
let frame = 0;
function scheduleNav() {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    updateNav();
  });
}
window.addEventListener('scroll', scheduleNav, { passive: true });
window.addEventListener('resize', scheduleNav);
window.addEventListener('pageshow', scheduleNav);
document.querySelector('details').addEventListener('toggle', scheduleNav);
updateNav();

const localTime = document.querySelector('#local-time');
const clock = new Intl.DateTimeFormat('en-US', {
  hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata'
});
function tick() {
  const now = new Date();
  localTime.textContent = clock.format(now);
  localTime.dateTime = now.toISOString();
  setTimeout(tick, 60010 - now.getTime() % 60000);
}
tick();
document.querySelector('#year').textContent = new Date().getFullYear();

const copy = document.querySelector('.copy');
const statusLabel = document.querySelector('.copy-status');
const email = document.querySelector('.email');
if (navigator.clipboard?.writeText) {
  copy.hidden = false;
  let clearMessage;
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(email.textContent.trim());
      statusLabel.textContent = 'Email copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(email);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      statusLabel.textContent = 'Email selected. Use Copy to save it.';
    }
    clearTimeout(clearMessage);
    clearMessage = setTimeout(() => { statusLabel.textContent = ''; }, 3000);
  });
}
