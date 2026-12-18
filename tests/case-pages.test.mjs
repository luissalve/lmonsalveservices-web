import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { formatSize, compareShipment } from '../scripts/workshop.mjs';

const base = new URL('../', import.meta.url);
const nova = existsSync(new URL('src/CNAME', base)) || existsSync(new URL('src/index.html', base));
const site = nova ? new URL('src/', base) : base;
const domain = nova ? 'https://novaiflow.com' : 'https://lmonsalveservices.com';
const names = ['manufacturing', 'migration', 'freight', 'documents', 'voice'];
const routes = ['/cases/', '/es/casos/'];
const read = path => readFileSync(new URL(path, site), 'utf8');
const signals = [/73\s?%.*94\s?%/, /90\s?%.*99\s?%/, /hundreds|cientos/i, /27.*5[.,]6/s, /1,000|mil llamadas/i];

for (const [i, slug] of names.entries()) {
  for (const [index, lang] of ['en', 'es'].entries()) {
    test(lang + ' ' + slug + ' is a full, first-party article with a working counterpart', () => {
      const path = routes[index] + slug + '/';
      const html = read(path.slice(1) + 'index.html');
      const content = html.split('<main')[1].split('</main>')[0];
      assert.ok(html.includes('<html lang="' + lang + '"'));
      assert.ok(html.includes('rel="canonical" href="' + domain + path + '"'));
      assert.ok(html.includes('id="language" href="' + routes[1 - index] + slug + '/"'));
      assert.ok(html.includes('id="next-case" href="' + routes[index] + names[(i+1)%5] + '/"'));
      assert.ok(html.includes('id="all-cases" href="' + (index ? '/es/' : '/') + (nova ? '#case-studies' : '#proof') + '"'));
      assert.equal((html.match(/<h1\b/g) || []).length, 1);
      assert.ok(signals[i].test(content), 'Missing scoped result');
      assert.ok(html.includes('hreflang="x-default"'));
      const cover = 'assets/cases/' + slug + '.webp';
      const src = nova ? '/' + cover : 'data:image/webp;base64,' + readFileSync(new URL(cover, site)).toString('base64');
      assert.ok(content.includes('src="' + src + '"'), 'Wrong cover');
      assert.ok(content.includes('id="lab"') && content.includes('data-try') && content.includes('data-out'));
      assert.ok(content.includes('id="reset"'));
      assert.ok(/fictional|fictici/i.test(content));
      assert.ok(!/github\.com|<iframe|<form\b|\bfetch\(|XMLHttpRequest|\.innerHTML\s*=/i.test(html));
      assert.ok(read(nova ? 'case-sitemap.xml' : 'sitemap.xml').includes('<loc>' + domain + path + '</loc>'));
    });
  }
}

test('the same dimensions can use different notations', () => {
  assert.equal(formatSize(36, 84, 'slash'), '3/0 × 7/0');
  assert.equal(formatSize(34, 80, 'feet'), '2′ 10″ × 6′ 8″');
  assert.equal(formatSize(34, 80, 'inch'), '34″ × 80″');
});

test('matching references do not hide an incorrect consignee or weight', () => {
  const source = {ref:'FD-42', sender:'A', receiver:'B', weight:125};
  assert.deepEqual(compareShipment(source, {...source}), []);
  assert.deepEqual(compareShipment(source, {...source, sender:'B', receiver:'A'}), ['sender','receiver']);
  assert.deepEqual(compareShipment(source, {...source, weight:152}), ['weight']);
});
