'use strict';

const opener = document.querySelector('.menu');
const links = document.querySelector('#primary-links');
if (opener && links) {
  // A fragment link already opens the drawer if JavaScript is late or blocked.
  const menu = document.createElement('button');
  menu.type = 'button';
  menu.className = 'menu';
  menu.setAttribute('aria-label', 'Menu');
  menu.setAttribute('aria-controls', links.id);
  const narrow = matchMedia('(max-width: 960px)');
  function setOpen(open) {
    links.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.textContent = open ? '×' : '☰';
  }
  menu.addEventListener('click', () => setOpen(!links.classList.contains('open')));
  links.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && links.classList.contains('open')) {
      setOpen(false);
      menu.focus();
    }
  });
  function closeOutside(event) {
    if (!menu.contains(event.target) && !links.contains(event.target)) setOpen(false);
  }
  document.addEventListener('click', closeOutside);
  document.addEventListener('focusin', closeOutside);
  narrow.addEventListener('change', () => setOpen(false));
  const restoreFocus = document.activeElement === opener;
  const openedEarly = narrow.matches && links.matches(':target');
  setOpen(openedEarly);
  opener.replaceWith(menu);
  menu.closest('nav').classList.add('enhanced');
  if (restoreFocus) menu.focus({ preventScroll: true });
}

const shareButton = document.querySelector('#share-fundraiser');
if (shareButton) {
  const url = document.querySelector('.fund-actions a.donate').href;
  const status = document.querySelector('#share-status');
  const manualShare = 'Copy this link to share the fundraiser: ' + url;
  if (navigator.share || navigator.clipboard?.writeText) {
    if (!navigator.share) shareButton.querySelector('span').textContent = 'Copy fundraiser link';
    shareButton.hidden = false;
    shareButton.addEventListener('click', async () => {
      status.textContent = '';
      try {
        if (navigator.share) {
          await navigator.share({ title: 'Help build Everyday Hero, a free app for neighbours', url });
        } else {
          await navigator.clipboard.writeText(url);
          status.textContent = 'Fundraiser link copied.';
        }
      } catch (error) {
        if (error.name !== 'AbortError') status.textContent = manualShare;
      }
    });
  } else {
    status.textContent = manualShare;
  }
}

const frame = document.querySelector('.phone iframe');
const picker = document.querySelector('.switch select');
const themes = [...document.querySelectorAll('.switch button')];
if (frame && picker && themes.length === 2) {
  // The sandbox assigns the child an opaque origin. Only send public view settings.
  function update() {
    frame.contentWindow.postMessage({
      screen: Number(picker.value),
      theme: themes[0].getAttribute('aria-pressed') === 'true' ? 'day' : 'night'
    }, '*');
  }
  window.addEventListener('message', event => {
    if (event.source !== frame.contentWindow || event.origin !== 'null') return;
    if (event.data?.type === 'hero-view' && /^[0-8]$/.test(event.data.view)) {
      picker.value = event.data.view;
    }
  });
  frame.addEventListener('load', update);
  picker.addEventListener('change', update);
  themes.forEach(button => button.addEventListener('click', () => {
    themes.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    update();
  }));
  document.querySelector('.tour').classList.add('interactive');
  frame.src = frame.dataset.src;
}
