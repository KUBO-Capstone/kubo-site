// Switches the site between English and Filipino, and remembers the choice in
// this browser. The pages are written in English; `fil.js` holds the Filipino
// of each text, by its English, and is only fetched when someone needs it.
// Loaded in <head>, so a reader who chose Filipino never sees English first.
(() => {
  const STORE = 'kubo.language';
  const root = document.documentElement;
  const ready = new Promise((resolve) => {
    if (document.readyState !== 'loading') resolve();
    else document.addEventListener('DOMContentLoaded', resolve, { once: true });
  });

  let language = 'en';
  let wanted = 'en';
  let loading = null;
  let swaps = null;

  function readSaved() {
    try {
      return localStorage.getItem(STORE) === 'fil' ? 'fil' : 'en';
    } catch {
      return 'en';
    }
  }

  function save(value) {
    try {
      localStorage.setItem(STORE, value);
    } catch {
      // Private windows may refuse; the choice then lasts for this page.
    }
  }

  function loadFilipino() {
    loading ??= new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'fil.js';
      script.onload = resolve;
      script.onerror = () => {
        loading = null;
        script.remove();
        reject(new Error('fil.js did not load'));
      };
      document.head.append(script);
    });
    return loading;
  }

  const tidy = (text) => text.replace(/\s+/g, ' ').trim();
  const lookUp = (english) => (Object.hasOwn(window.KUBO_FIL, english) ? window.KUBO_FIL[english] : null);

  // Keeps "i-tap" and "mag-alok" on one line: an invisible joiner after the
  // hyphen of a short prefix. Tags are skipped, so links keep their addresses.
  const keepPrefixes = (html) => html.replace(
    /<[^>]*>|(?<![\p{L}-])(\p{L}{1,4}-)(?=\p{L})/gu,
    (match, prefix) => (prefix ? `${prefix}\u2060` : match),
  );

  // Every text on the page that has a translation, with a way to put either
  // language in place. Texts a script writes are marked data-live and left to
  // that script, which uses `t` below.
  function collect() {
    const found = [];
    const add = (en, fil, put) => found.push({ en, fil, put });

    const visit = (element) => {
      if (element.matches('script, style, [data-live]')) return;
      for (const name of ['alt', 'aria-label']) {
        const english = element.getAttribute(name);
        const filipino = english && lookUp(english);
        if (filipino) add(english, filipino, (text) => element.setAttribute(name, text));
      }
      if (element.dataset.srcFil) {
        add(element.getAttribute('src'), element.dataset.srcFil, (src) => element.setAttribute('src', src));
      }
      // A sentence with bold words or links inside is translated whole.
      if (element.children.length || element.dataset.t) {
        const filipino = lookUp(element.dataset.t ?? tidy(element.innerHTML));
        if (filipino) {
          add(element.innerHTML, keepPrefixes(filipino), (html) => { element.innerHTML = html; });
          return;
        }
      }
      for (const node of [...element.childNodes]) {
        if (node.nodeType === Node.ELEMENT_NODE) visit(node);
        if (node.nodeType !== Node.TEXT_NODE) continue;
        const filipino = lookUp(tidy(node.data));
        if (!filipino) continue;
        const [, before, after] = node.data.match(/^(\s*)[^]*?(\s*)$/);
        add(node.data, before + keepPrefixes(filipino) + after, (text) => { node.data = text; });
      }
    };

    visit(document.body);
    const title = lookUp(document.title);
    if (title) add(document.title, title, (text) => { document.title = text; });
    return found;
  }

  function draw() {
    if (language === 'fil') swaps ??= collect();
    swaps?.forEach((swap) => swap.put(swap[language]));
    root.lang = language;
    document.querySelectorAll('.lang button').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.value === language));
    });
    document.dispatchEvent(new Event('kubo:language'));
  }

  async function choose(next) {
    wanted = next;
    try {
      if (next === 'fil') await loadFilipino();
      await ready;
      // Someone may have tapped the other one while this was loading.
      if (wanted !== next || language === next) return;
      language = next;
      draw();
    } catch {
      // No connection: the page simply stays in English.
      wanted = language;
    } finally {
      root.classList.remove('is-switching');
    }
  }

  // The same as `tr` in the app: `t('{done} of {all}', { done: 1, all: 3 })`.
  function t(english, values = {}) {
    const text = (language === 'fil' && lookUp(english)) || english;
    return text.replace(/\{(\w+)\}/g, (match, name) => (name in values ? values[name] : match));
  }

  window.kuboLanguage = { t };
  root.classList.add('has-lang');

  if (readSaved() === 'fil') {
    root.classList.add('is-switching');
    // Never keep the page hidden for long if the connection is slow.
    setTimeout(() => root.classList.remove('is-switching'), 2500);
    choose('fil');
  }

  document.addEventListener('click', (event) => {
    const button = event.target.closest?.('.lang button');
    if (!button) return;
    save(button.value);
    choose(button.value);
  });

  // Going back shows the page as it was left, so catch up with the choice.
  addEventListener('pageshow', (event) => {
    if (event.persisted) choose(readSaved());
  });
})();
