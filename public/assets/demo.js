'use strict';

const embedded = window !== parent;
document.documentElement.classList.toggle('embedded', embedded);
const picker = document.querySelector('#screen');
const mode = document.querySelector('#mode');
const groups = [...document.querySelectorAll('main')];
const tools = document.querySelector('.tools');
const jumps = [...tools.querySelectorAll('button')];
let visible;

function resize() {
  if (!visible) return;
  const wrap = visible.closest('.wrap');
  const scale = Math.min(wrap.clientWidth / 412, embedded ? window.innerHeight / 915 : 1);
  visible.style.transform = 'scale(' + scale + ')';
}

function draw() {
  const index = Number(picker.value);
  tools.hidden = index !== 8;
  groups.forEach((group, i) => {
    group.hidden = i !== index;
    if (group.hidden) return;
    visible = group.querySelector('section.' + mode.value);
    group.querySelectorAll('article').forEach(article => {
      article.hidden = !article.contains(visible);
    });
  });
  resize();
}

function go(index) {
  picker.value = String(index);
  draw();
  const area = visible.querySelector('.scroll');
  if (area) {
    area.scrollTop = 0;
    area.focus({ preventScroll: true });
  }
  if (embedded) parent.postMessage({ type: 'hero-view', view: picker.value }, location.origin);
}

function activate(node, callback) {
  node.tabIndex = 0;
  node.setAttribute('role', 'button');
  node.addEventListener('click', callback);
  node.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      callback();
    }
  });
}

document.querySelectorAll('nav').forEach(nav => {
  [...nav.children].forEach((item, i) => activate(item, () => go([2, 3, 6, 7, 8][i])));
});
groups[2].querySelectorAll('section').forEach(section => {
  const card = section.querySelector('.card');
  activate(card, () => go(4));
  activate(section.querySelector('.gold'), () => go(3));
  activate(section.querySelector('.action:not(.gold)'), () => {
    section.querySelector('.scroll').scrollTop = card.offsetTop - 80;
    card.focus({ preventScroll: true });
  });
});
document.querySelectorAll('[data-go]').forEach(button => {
  button.addEventListener('click', () => go(Number(button.dataset.go)));
});
document.querySelectorAll('[data-act="thread"]').forEach(card => activate(card, () => go(4)));
document.querySelectorAll('[data-act="safety"]').forEach(button => {
  button.addEventListener('click', () => go(6));
});
document.querySelectorAll('[data-act="history"]').forEach(button => {
  button.addEventListener('click', () => {
    const resolved = button.nextElementSibling;
    resolved.hidden = !resolved.hidden;
    button.setAttribute('aria-expanded', String(!resolved.hidden));
  });
});
jumps.forEach(button => button.addEventListener('click', () => {
  jumps.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  visible.querySelector('.scroll').scrollTop = visible.querySelector(button.dataset.jump).offsetTop - 48;
}));
picker.addEventListener('change', draw);
mode.addEventListener('change', draw);
window.addEventListener('resize', resize);
if (embedded) window.addEventListener('message', event => {
  if (event.source !== parent || event.origin !== location.origin) return;
  const { screen, theme } = event.data || {};
  if (!Number.isInteger(screen) || screen < 0 || screen >= groups.length) return;
  if (theme !== 'day' && theme !== 'night') return;
  picker.value = String(screen);
  mode.value = theme;
  draw();
});
document.querySelector('.preview').hidden = false;
draw();
