// The guide shows one lesson at a time and remembers which are done, in this
// browser only. Without this script, every lesson is on the page in order.
const { t } = window.kuboLanguage;
const STORE = 'kubo.guide.done';
const guide = document.getElementById('guide');
const lessons = [...guide.querySelectorAll('.lesson')];
const links = [...guide.querySelectorAll('.lesson-link')];
const ids = lessons.map((lesson) => lesson.id);

function readDone() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE));
    return new Set(Array.isArray(saved) ? saved.filter((id) => ids.includes(id)) : []);
  } catch {
    return new Set();
  }
}

function saveDone() {
  try {
    localStorage.setItem(STORE, JSON.stringify([...done]));
  } catch {
    // Private windows may refuse; the ticks then last until the page closes.
  }
}

const done = readDone();

function currentId() {
  const id = decodeURIComponent(location.hash.slice(1));
  return ids.includes(id) ? id : null;
}

function openLesson(id, { focus = false } = {}) {
  lessons.forEach((lesson) => lesson.classList.toggle('is-open', lesson.id === id));
  links.forEach((link) => {
    if (link.hash === `#${id}`) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
  if (!focus) return;
  const lesson = document.getElementById(id);
  lesson.focus({ preventScroll: true });
  lesson.scrollIntoView({ block: 'nearest' });
  // On a phone the lesson list sits above, so bring the title into view.
  if (matchMedia('(max-width: 940px)').matches) lesson.scrollIntoView({ block: 'start' });
}

function drawProgress() {
  const all = done.size === ids.length;
  document.querySelector('.progress-house').style.setProperty('--built', `${(done.size / ids.length) * 100}%`);
  document.getElementById('progress-title').textContent = t(all ? 'Your kubo is built!' : 'Build your kubo');
  document.getElementById('progress-text').textContent = t('{done} of {all} lessons done', { done: done.size, all: ids.length });
  links.forEach((link) => {
    const isDone = done.has(link.hash.slice(1));
    link.classList.toggle('is-done', isDone);
    link.querySelector('.sr-only')?.remove();
    if (isDone) link.insertAdjacentHTML('beforeend', `<span class="sr-only" data-live>${t('(done)')}</span>`);
  });
  lessons.forEach((lesson) => {
    lesson.querySelector('[data-done]').textContent = t(done.has(lesson.id) ? 'Done. Undo?' : 'Mark as done');
  });
}

lessons.forEach((lesson) => {
  lesson.querySelector('[data-done]').addEventListener('click', () => {
    if (!done.delete(lesson.id)) done.add(lesson.id);
    saveDone();
    drawProgress();
  });
});

document.getElementById('guide-reset').addEventListener('click', () => {
  done.clear();
  saveDone();
  drawProgress();
});

addEventListener('hashchange', () => {
  const id = currentId();
  if (id) openLesson(id, { focus: true });
});

document.addEventListener('kubo:language', drawProgress);

guide.classList.add('is-live');
const linked = currentId();
// Pick up where the reader left off, or open the lesson the link names.
openLesson(linked ?? ids.find((id) => !done.has(id)) ?? ids[0], { focus: Boolean(linked) });
drawProgress();
