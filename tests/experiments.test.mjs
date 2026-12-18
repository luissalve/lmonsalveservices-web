import assert from 'node:assert/strict';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { experiment, initExperiment } from '../scripts/experiments.mjs';

// Mount the generated controls in a small, isolated fixture. Running the serialized
// function also catches dependencies that would be missing on the static pages.
function mount(slug, es, serialized = false) {
  const html = experiment(slug, es);
  const elements = [...html.matchAll(/<[\w-]+\b([^>]*?\bdata-[^>]+)>/g)].map(([, tag]) => {
    const attrs = [...tag.matchAll(/\bdata-(\w+)(?:="([^"]*)")?/g)];
    return {
      dataset: Object.fromEntries(attrs.map(([, name, value]) => [name, value ?? ''])),
      setAttribute(name, value) { this[name] = String(value); },
      addEventListener(name, callback) { this[name] = callback; },
    };
  });
  const all = selector => elements.filter(el => Object.hasOwn(el.dataset, selector.slice(6, -1)));
  const root = { querySelectorAll: all, querySelector: selector => all(selector)[0] };
  if (serialized) {
    runInNewContext('(' + initExperiment.toString() + ')(root, slug, es)', { root, slug, es });
  } else {
    initExperiment(root, slug, es);
  }
  return (name, i = 0) => all('[data-' + name + ']')[i];
}

for (const es of [false, true]) {
  const lang = es ? 'es' : 'en';
  for (const slug of ['migration', 'documents', 'voice']) {
    test(lang + ' ' + slug + ' has a local, keyboard-accessible path to a new result', () => {
      const html = experiment(slug, es);
      assert.doesNotMatch(html, /<form|<script|<iframe|https?:|<input|onclick=/i);
      assert.equal(html.match(/\bdata-try\b/g)?.length, 1);
      assert.match(html, /<button[^>]+data-try/);
      assert.match(html, /aria-live="polite"/);
      assert.match(html, /<fieldset[\s\S]*?<legend>[^<]+<\/legend>/);
      const el = mount(slug, es, true);
      const before = el('out').textContent;
      assert.ok(before);
      el('try').click();
      assert.ok(el('out').textContent);
      assert.notEqual(el('out').textContent, before);
    });
  }

  test(lang + ' customer decisions are reversible and persist between records', () => {
    const el = mount('migration', es);
    el('decision').click();
    assert.match(el('out').textContent, /1\s*\/\s*3/);
    el('decision').click();
    assert.match(el('out').textContent, /1\s*\/\s*3/);
    el('choice', 1).click();
    assert.equal(el('view').hidden, true);
    assert.equal(el('view', 1).hidden, false);
    el('decision', 1).click();
    assert.match(el('out').textContent, es ? /revisión/i : /review/i);
    el('choice').click();
    assert.equal(el('decision')['aria-pressed'], 'true');
    el('decision', 1).click();
    assert.match(el('out').textContent, /0\s*\/\s*3/);
  });

  test(lang + ' the OCR modes expose distinct findings and only one transcript', () => {
    const el = mount('documents', es);
    const summaries = new Set();
    for (const n of [0, 1, 2]) {
      el('choice', n).click();
      summaries.add(el('out').textContent);
      assert.equal(el('choice', n)['aria-pressed'], 'true');
      assert.deepEqual([0, 1, 2].filter(i => !el('view', i).hidden), [n]);
    }
    assert.equal(summaries.size, 3);
  });

  test(lang + ' an interruption produces a different switch result with protection', () => {
    const el = mount('voice', es);
    for (let i = 0; i < 3; i++) el('step').click();
    assert.match(el('out').textContent, es ? /sin confirmar/i : /unconfirmed/i);
    el('choice', 1).click();
    assert.match(el('out').textContent, es ? /conectada/i : /connected/i);
    el('step').click();
    assert.match(el('out').textContent, /1\s*\/\s*4/);
  });
}
