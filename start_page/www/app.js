/* A single directory for the host port and Home Assistant ingress. */
'use strict';

const $ = (selector) => document.querySelector(selector);
const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
};

// Ingress allows popups, but the destinations may refuse to load in a frame.
const framed = window.self !== window.top;
function resolver(ha) {
  const base = framed || !ha ? location.origin
    : `${ha.ssl ? 'https' : 'http'}://${location.hostname}:${ha.port}`;
  return (url) => url.replaceAll('[HA]', base).replaceAll('[HOST]', location.hostname);
}

const filter = $('#filter');
const jump = $('#jump');
const nav = $('#navigation');
const favorites = $('#favorites');
const details = $('#details');
const groups = [];
const services = new Map();
const preferenceKey = 'start-page.preferences.v1';
let saved;
try { saved = JSON.parse(localStorage.getItem(preferenceKey)); } catch { /* Private window */ }
const pins = new Set(Array.isArray(saved?.pins) ? saved.pins : []);

function savePreferences() {
  try {
    localStorage.setItem(preferenceKey, JSON.stringify({
      pins: [...pins], details: details.getAttribute('aria-pressed') === 'true'
    }));
  } catch {
    $('#saved').className = 'warning';
    $('#saved').textContent = 'Browser storage is unavailable. Changes last until you reload.';
  }
}

function setDetails(show) {
  $('#main').classList.toggle('detailed', show);
  details.setAttribute('aria-pressed', String(show));
  details.title = show ? 'Hide service descriptions' : 'Show service descriptions';
}
setDetails(saved?.details === true);
details.addEventListener('click', () => {
  // Keep the same row in sight when descriptions above it change height.
  const anchor = scrollY > 0 && [...document.querySelectorAll('main h2, .links li')]
    .find(row => row.getBoundingClientRect().top >= header.offsetHeight);
  const before = anchor && anchor.getBoundingClientRect().top;
  setDetails(details.getAttribute('aria-pressed') !== 'true');
  if (anchor) window.scrollBy(0, anchor.getBoundingClientRect().top - before);
  savePreferences();
  markCurrent();
});

// The full list remains in configuration order. A favorite is a shortcut to the
// same link, so it always uses this load's resolved address and monitor state.
function refreshFavorites() {
  const list = favorites.querySelector('ul');
  list.replaceChildren();
  for (const key of pins) {
    const item = services.get(key);
    if (!item) continue;
    const shortcut = item.row.cloneNode(true);
    shortcut.hidden = false;
    list.append(shortcut);
  }
  groups[0].count.textContent = list.childElementCount;
  groups[0].entry.hidden = !list.childElementCount;
  favorites.hidden = !list.childElementCount || !!filter.value.trim();
  $('#hint').hidden = !!list.childElementCount;
}

function labelStar(button, item) {
  button.setAttribute('aria-pressed', String(pins.has(item.key)));
  button.setAttribute('aria-label', `Favorite ${item.name}`);
  button.title = pins.has(item.key) ? 'Remove from Favorites' : 'Add to Favorites';
}

$('#main').addEventListener('click', (event) => {
  const button = event.target.closest('.star');
  if (!button) return;
  const item = services.get(button.parentElement.dataset.key);
  const index = [...favorites.querySelectorAll('.star')].indexOf(button);
  const removing = pins.has(item.key);
  if (removing) pins.delete(item.key);
  else pins.add(item.key);
  labelStar(item.row.querySelector('.star'), item);
  refreshFavorites();
  if (index !== -1) {
    const next = favorites.querySelectorAll('.star');
    (next[index] || next[index - 1] || groups[1].heading).focus();
  } else {
    button.scrollIntoView({block: 'nearest'});
  }
  $('#saved').textContent = `${item.name} ${removing ? 'removed from' : 'added to'} Favorites.`;
  savePreferences();
  markCurrent();
});

function addService(c, group, resolve) {
  const row = el('li');
  const a = el('a', 'service');
  a.href = resolve(c.url);
  if (framed) { a.target = '_blank'; a.rel = 'noopener'; }
  a.append(el('span', 'name', c.name));
  if (c.monitor) {
    a.dataset.monitor = c.monitor;
    const dot = el('span', 'dot');
    dot.setAttribute('aria-hidden', 'true');
    a.append(dot, el('span', 'status-word', 'Checking'));
  }
  if (c.description) {
    a.title = c.description;
    a.append(el('span', 'description', c.description));
  }
  const key = c.id;
  const text = [c.name, c.description, a.href, group.heading.textContent].join(' ').toLowerCase();
  const item = {name: c.name, key, row, text};
  const button = $('#star').content.firstElementChild.cloneNode(true);
  labelStar(button, item);
  row.dataset.key = key;
  row.append(button, a);
  services.set(key, item);
  group.items.push(item);
  group.list.append(row);
}

function addGroup(section) {
  const heading = section.querySelector('h2');
  const link = el('a', null, heading.textContent);
  const count = el('span', 'count');
  link.href = '#' + section.id;
  link.append(count);
  const entry = el('li');
  entry.append(link);
  $('#shortcuts').append(entry);
  const group = {section, heading, list: section.querySelector('ul'), link, count, entry, items: []};
  groups.push(group);
  link.addEventListener('click', (e) => {
    e.preventDefault();
    closeMenu();
    filter.value = '';
    applyFilter();
    heading.focus({preventScroll: true});
    section.scrollIntoView({block: 'start'});
    selected = {group, y: scrollY};
    markCurrent();
  });
  return group;
}

function render(model) {
  document.title = model.title ? `${model.title} · Start` : 'Start';
  $('#title').textContent = model.title || 'Home';
  $('#title').title = $('#title').textContent;
  $('#tagline').textContent = model.tagline || '';
  $('#lede').textContent = model.lede || '';
  const resolve = resolver(model.home_assistant);
  addGroup(favorites);
  for (const g of model.groups) {
    const section = el('section', 'group');
    section.id = 'group-' + groups.length;
    const heading = el('h2', null, g.name);
    heading.tabIndex = -1;
    section.append(heading, el('ul', 'links'));
    $('#groups').append(section);
    const group = addGroup(section);
    group.count.textContent = g.cards.length;
    for (const c of g.cards) addService(c, group, resolve);
  }
  $('#total').textContent = serviceCount(services.size);
  if (model.problems?.length) {
    $('#problems').textContent = 'Services left off the page:\n' + model.problems.join('\n');
    $('#problems').hidden = false;
  }
  if (!services.size) {
    const why = model.discovery_error ? ` Home Assistant's apps could not be read: ${model.discovery_error}.` : '';
    $('#nocards').textContent = 'No services yet. Add them under Settings, Apps, Start Page, Configuration, '
      + 'Services, or turn on Discover cards there.' + why;
    $('#nocards').hidden = false;
  }
  refreshFavorites();
  applyFilter();
}

function serviceCount(n) {
  return `${n} service${n === 1 ? '' : 's'}`;
}

// Filter only model entries. Status words, favorites and the page introduction
// must never add hits or change the results during a status refresh.
function applyFilter() {
  selected = null;
  const query = filter.value.trim().toLowerCase();
  const words = query ? query.split(/\s+/) : [];
  let shown = 0;
  for (const group of groups.slice(1)) {
    let matches = 0;
    for (const item of group.items) {
      item.row.hidden = !words.every(word => item.text.includes(word));
      if (!item.row.hidden) matches++;
    }
    group.section.hidden = !matches;
    shown += matches;
  }
  favorites.hidden = !!query || !favorites.querySelector('li');
  $('#empty').hidden = !!shown || !services.size;
  $('#results').textContent = query && services.size ? `${shown} of ${serviceCount(services.size)}` : '';
  markCurrent();
}

filter.addEventListener('input', () => {
  window.scrollTo(0, 0);
  applyFilter();
});

function clearSearch() {
  filter.value = '';
  applyFilter();
  window.scrollTo(0, 0);
  filter.focus();
}
$('#clear').addEventListener('click', clearSearch);

function closeMenu() {
  if (!nav.classList.contains('open')) return;
  jump.setAttribute('aria-expanded', 'false');
  nav.classList.remove('open');
}
jump.addEventListener('click', () => {
  if (nav.classList.contains('open')) return closeMenu();
  jump.setAttribute('aria-expanded', 'true');
  nav.classList.add('open');
  const active = nav.querySelector('[aria-current]') || nav.querySelector('li:not([hidden]) a');
  active?.focus();
});
function outside(event) {
  if (!nav.contains(event.target) && !jump.contains(event.target)) closeMenu();
}
document.addEventListener('pointerdown', outside);
document.addEventListener('focusin', outside);

document.addEventListener('keydown', (e) => {
  if (e.defaultPrevented || e.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    closeMenu();
    jump.focus();
  } else if (e.key === '/' && document.activeElement !== filter) {
    e.preventDefault();
    filter.focus();
    filter.select();
  } else if (e.key === 'Escape' && filter.value) {
    e.preventDefault();
    clearSearch();
  } else if (e.key === 'Enter' && document.activeElement === filter && filter.value.trim()) {
    const hits = $('#groups').querySelectorAll('li:not([hidden]) a');
    if (hits.length === 1) hits[0].click();
  }
});

// Several short groups may share the bottom of the page. Honor an explicit
// jump until the user scrolls, even when the heading cannot reach the top.
const header = $('header');
let selected;
let current;
function markCurrent() {
  if (selected && (selected.y !== scrollY || selected.group.section.hidden)) selected = null;
  const top = header.offsetHeight + 30;
  const visible = groups.filter(g => !g.section.hidden);
  const atEnd = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 1;
  const group = selected?.group || (atEnd && visible.at(-1))
    || visible.findLast(g => g.section.getBoundingClientRect().top <= top) || visible[0];
  if (current !== group) {
    current?.link.removeAttribute('aria-current');
    group?.link.setAttribute('aria-current', 'location');
    current = group;
  }
}
window.addEventListener('scroll', markCurrent);
new ResizeObserver(() => {
  document.documentElement.style.setProperty('--bar', header.offsetHeight + 'px');
  if (!jump.offsetWidth) closeMenu();
  markCurrent();
}).observe(header);

// Only Uptime Kuma checks the services. Keep the last state visible if it stops answering.
function clock(iso) {
  try { return new Date(iso).toLocaleTimeString(); } catch { return iso; }
}
function applyStatus(s) {
  const stale = !!s.error;
  for (const card of document.querySelectorAll('.service[data-monitor]')) {
    const dot = card.querySelector('.dot');
    const word = card.querySelector('.status-word');
    const m = s.monitors[card.dataset.monitor];
    dot.className = 'dot';
    word.className = 'status-word';
    if (!m) {
      dot.title = `no monitor named "${card.dataset.monitor}" in Uptime Kuma`;
      delete word.dataset.last;
      word.textContent = s.setup ? 'Not set up' : stale ? 'Unavailable' : s.checked_at ? 'No monitor' : 'Checking';
      word.classList.add('unknown');
      continue;
    }
    dot.classList.add(m.status);
    if (stale) dot.classList.add('stale');
    word.dataset.last = m.status;
    word.textContent = stale ? `Last: ${m.status}` : m.status;
    word.classList.add(m.status);
    if (stale) word.classList.add('stale');
    const ms = m.response_ms != null ? ` · ${Math.round(m.response_ms)} ms` : '';
    dot.title = `${m.status}${ms} · checked ${clock(s.checked_at)}`;
  }
  const line = $('#status');
  line.className = stale || s.setup ? 'warning' : '';
  if (s.setup) line.textContent = s.setup;
  else if (stale) line.textContent = `Uptime Kuma unreachable since ${clock(s.error_since)} (${s.error}). Showing the last check.`;
  else if (s.checked_at) line.textContent = `Uptime Kuma\nChecked ${clock(s.checked_at)}`;
  else line.textContent = 'Waiting for Uptime Kuma.';
}
async function pollStatus(interval) {
  try {
    const r = await fetch('status.json', { cache: 'no-store' });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    applyStatus(await r.json());
  } catch (e) {
    $('#status').textContent = `The page server did not answer (${e.message}).`;
    $('#status').className = 'warning';
    for (const card of document.querySelectorAll('.service[data-monitor]')) {
      card.querySelector('.dot').classList.add('stale');
      const word = card.querySelector('.status-word');
      word.textContent = word.dataset.last ? `Last: ${word.dataset.last}` : 'Unavailable';
      word.classList.add('stale');
    }
  } finally {
    setTimeout(() => pollStatus(interval), interval * 1000);
  }
}

/* ---------- boot ---------- */
(async () => {
  let model;
  try {
    const r = await fetch('services.json', { cache: 'no-store' });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    model = await r.json();
  } catch (e) {
    $('#nocards').hidden = false;
    $('#nocards').textContent = `Could not load services (${e.message}). Reload the page to try again.`;
    $('#status').hidden = $('#hint').hidden = true;
    return;
  }
  render(model);
  pollStatus(Math.max(10, model.status_interval || 30));
})();
