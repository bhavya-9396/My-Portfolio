const root = document.documentElement;
const theme = document.querySelector('#theme');
const menu = document.querySelector('#menu');
const nav = document.querySelector('nav');
const canvas = document.querySelector('canvas');

// A closed ribbon of circles with a gently twisting cross section.
function draw() {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 1200, 1200);
  ctx.strokeStyle = getComputedStyle(root).getPropertyValue('--blue');
  ctx.lineWidth = 1.7;
  ctx.save();
  ctx.translate(600, 600);
  ctx.rotate(-0.55);
  for (let i = 0; i < 180; i++) {
    const t = i * Math.PI / 90;
    ctx.beginPath();
    for (let j = 0; j <= 160; j++) {
      const v = j * Math.PI / 80;
      const r = 353 + 158 * Math.cos(v);
      const x = r * Math.cos(t);
      const y = r * Math.sin(t) * .71 + 132 * Math.sin(v) + 96 * Math.cos(2*t);
      ctx.lineTo(x, y + 50);
    }
    ctx.stroke();
  }
  ctx.restore();
  for (const x of [32,1168]) for (const y of [32,1168]) {
    ctx.fillStyle = ctx.strokeStyle;
    ctx.fillRect(x-12,y,24,2);
    ctx.fillRect(x,y-12,2,24);
  }
}

function setTheme(dark) {
  root.classList.toggle('dark', dark);
  theme.setAttribute('aria-pressed', String(dark));
  draw();
}
let preference;
try { preference = localStorage.getItem('theme'); } catch {}
setTheme(preference === 'dark');
theme.onclick = () => {
  setTheme(!root.classList.contains('dark'));
  try { localStorage.setItem('theme', root.className); } catch {}
};

function toggleMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? '×' : '☰';
}
menu.onclick = () => toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
for (const link of document.links) {
  if (link.href.startsWith('https://')) {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  }
}
const links = [...nav.querySelectorAll('a')];
function highlight() {
  const active = links.filter(a => document.querySelector(a.hash).getBoundingClientRect().top <= 150).pop();
  for (const link of links) {
    link.classList.toggle('active', link === active);
    if (link === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', highlight, {passive:true});
highlight();
const reveal = new IntersectionObserver(entries => {
  for (const entry of entries) if (entry.isIntersecting) {
    entry.target.classList.add('appear');
    reveal.unobserve(entry.target);
  }
});
document.querySelectorAll('section > .wrap').forEach(el => reveal.observe(el));

const form = document.querySelector('form');
const statusText = form.querySelector('[role=status]');
const submit = form.querySelector('button');
form.onsubmit = async event => {
  event.preventDefault();
  if (submit.disabled || !form.reportValidity()) return;
  for (const field of form.querySelectorAll('[required]')) {
    if (!field.value.trim()) {
      field.focus();
      statusText.textContent = 'Please fill in all fields.';
      return;
    }
  }
  submit.disabled = true;
  statusText.textContent = 'Sending…';
  try {
    const response = await fetch(form.action, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
      signal: AbortSignal.timeout(15000)
    });
    const result = await response.json();
    if (!response.ok || !result.id) {
      statusText.textContent = response.status === 400
        ? 'Check your name, email, subject and message, then try again.'
        : response.status === 429
          ? 'Too many attempts. Please wait a minute and try again.'
          : 'Email service unavailable. Please use the email link above.';
      return;
    }
    statusText.textContent = 'Thank you! Your message was accepted for delivery.';
    form.reset();
  } catch {
    statusText.textContent = 'Submission could not be confirmed. Please email me directly.';
  } finally {
    submit.disabled = false;
  }
};
