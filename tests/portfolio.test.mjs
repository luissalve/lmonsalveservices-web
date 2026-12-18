import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const origin = 'https://lmonsalveservices.com';
const locales = { en: '/', es: '/es/' };
const anchors = ['work', 'examples', 'contact', 'about', 'capabilities', 'it-services'];
const projects = ['voice-rag-agent', 'multi-agent-mcp', 'ai-engineering-cookbook'];

// Inspect actual opening tags regardless of attribute order or quoted whitespace.
function tags(html) {
  // Template content is inert until the article replaces the home document.
  const source = html.replace(/<!--[\s\S]*?-->|<(script|style|template)\b[^>]*>[\s\S]*?<\/\1>/gi, '');
  return Array.from(source.matchAll(/<([a-z][\w-]*)\b((?:[^>"']|"[^"]*"|'[^']*')*)>/gi), (match) => {
    const attrs = [...match[2].matchAll(/\s+([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)];
    return {
      tag: match[1].toLowerCase(),
      ...Object.fromEntries(attrs.map(([, key, a, b, c]) => [key.toLowerCase(), a ?? b ?? c ?? ''])),
    };
  });
}

for (const [lang, route] of Object.entries(locales)) {
  const page = () => tags(read(route.slice(1) + 'index.html'));

  test(lang + ': static page has its own canonical and reciprocal language links', () => {
    const nodes = page();
    assert.equal(nodes.find((el) => el.tag === 'html')?.lang?.split('-')[0], lang);
    const links = nodes.filter((el) => el.tag === 'link');
    const canonical = links.filter((el) => el.rel === 'canonical');
    assert.deepEqual(
      canonical.map((el) => el.href),
      [origin + route],
    );
    for (const [locale, path] of Object.entries(locales)) {
      assert.ok(
        links.some((el) => el.rel === 'alternate' && el.hreflang === locale && el.href === origin + path),
        'Missing hreflang for ' + locale,
      );
    }
  });

  test(lang + ': preserves deep links, contact, public projects and NovAIFlow', () => {
    const nodes = page();
    for (const id of anchors) {
      assert.equal(nodes.filter((el) => el.id === id).length, 1, 'Expected a unique #' + id);
    }
    const hrefs = nodes
      .filter((el) => el.tag === 'a' && el.href)
      .map((el) => new URL(el.href, origin + route).href.split(/[?#]/)[0].replace(/\/$/, ''));
    assert.ok(hrefs.includes('mailto:admin@lmonsalveservices.com'), 'Missing existing contact address');
    const agency = hrefs.filter((href) => href.startsWith('https://novaiflow.com'));
    assert.ok(agency.length > 0, 'Missing NovAIFlow link');
    assert.ok(agency.every((href) => href + '/' === 'https://novaiflow.com' + route));
    for (const project of projects) {
      assert.ok(hrefs.includes('https://github.com/luissalve/' + project), 'Missing project ' + project);
    }
  });

  test(lang + ': motion examples link to the live studies with local previews', () => {
    const gallery = 'https://luissalve.github.io/motion-studies/';
    const html = read(route.slice(1) + 'index.html');
    const section = html.match(/<section\b[^>]*id="examples"[^>]*>([\s\S]*?)<\/section>/)?.[1];
    assert.ok(section, 'Missing the motion examples');
    const nodes = tags(section);
    const links = nodes.filter((node) => node.tag === 'a').map((node) => node.href);
    const studies = [
      ['halden-peaks', 'Halden Peaks'],
      ['pelagic', 'Pelagic'],
      ['synthora', 'Synthora'],
      ['energy-fibres', 'Ambrel Grid'],
    ];
    assert.deepEqual(links, [gallery, ...studies.map(([slug]) => gallery + slug + '/')]);
    const previews = nodes.filter((node) => node.tag === 'img');
    assert.equal(previews.length, studies.length);
    assert.equal(new Set(previews.map((image) => image.src)).size, studies.length);
    for (const [slug, title] of studies) {
      const card = section.split('href="' + gallery + slug + '/"')[1].split('</a>')[0];
      assert.equal(tags(card).filter((node) => node.tag === 'img').length, 1, title);
      assert.ok(card.includes('<h3>' + title + ' '), title);
    }
    for (const image of previews) {
      assert.ok(image.src.startsWith('data:image/webp;base64,'), 'Expected a self-contained preview');
      const data = Buffer.from(image.src.split(',')[1], 'base64');
      assert.equal(data.toString('ascii', 0, 4), 'RIFF');
      assert.equal(data.toString('ascii', 8, 12), 'WEBP');
      assert.equal(data.readUInt32LE(4) + 8, data.length);
      assert.ok(data.length > 1000 && data.length < 40000, 'Keep each preview under 40 KB');
      assert.equal(image.loading, 'lazy');
      assert.ok(image.width && image.height);
    }
  });

  test(lang + ': local artwork, fonts, scripts and section targets resolve', () => {
    const html = read(route.slice(1) + 'index.html');
    const nodes = page();
    const ids = nodes.filter((node) => node.id).map((node) => node.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const node of nodes) {
      if (node.href?.startsWith('#')) assert.ok(ids.includes(node.href.slice(1)), node.href);
      if (node['aria-controls']) assert.ok(ids.includes(node['aria-controls']), node['aria-controls']);
    }
    const files = [...html.matchAll(/(?:src|href)="\/(?!\/)([^"]+\.[a-z0-9]+)"/gi)].map((match) => match[1]);
    const preview = new URL(nodes.find((node) => node.property === 'og:image').content);
    assert.equal(preview.origin, origin);
    for (const file of [...files, preview.pathname.slice(1)]) {
      assert.ok(readFileSync(new URL('../' + file, import.meta.url)).length, file);
    }
  });

  test(lang + ': both scenes have playback controls', () => {
    const nodes = page();
    const canvases = nodes.filter((el) => el.tag === 'canvas');
    assert.equal(canvases.length, 2);
    const controls = nodes.filter((el) => el.tag === 'button' && 'data-motion-toggle' in el);
    assert.ok(controls.length >= canvases.length, 'Each scene needs a pause button');
  });
}

test('ships the two renderers and an engine with visibility and teardown handling', () => {
  for (const file of ['senal', 'red']) assert.ok(read('assets/motion/' + file + '.mjs').trim());
  const engine = read('assets/motion/motor.mjs');
  assert.match(engine, /\bvisibilitychange\b/);
  assert.match(engine, /\bdestroy\b/);
});
