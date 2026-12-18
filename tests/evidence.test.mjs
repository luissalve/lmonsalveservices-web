import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const cases = ['manufacturing', 'migration', 'freight', 'documents', 'voice'];
const caseRoot = 'https://github.com/luissalve/luissalve/blob/main/cases/';
const signals = {
  en: ['73%', '94%', '90%', '99%', 'hundreds', '5.6', 'thousand'],
  es: ['73 %', '94 %', '90 %', '99 %', 'cientos', '5,6', 'mil'],
};
for (const lang of ['en', 'es']) {
  const file = lang === 'en' ? '../index.html' : '../es/index.html';
  const html = readFileSync(new URL(file, import.meta.url), 'utf8');
  const proof = html.match(/<section [^>]*id="proof"[^>]*>([\s\S]*?)<\/section>/)?.[1] || '';

  test(lang + ': enterprise work leads into five measurable studies before the projects', () => {
    const hero = html.match(/<section class="hero split"[^>]*>([\s\S]*?)<\/section>/)?.[1];
    assert.match(hero, /href="#proof"/);
    assert.match(hero, /enterprise|empresarial/i);
    assert.match(hero, /production|producción/i);
    assert.ok(html.indexOf('id="proof"') < html.indexOf('id="work"'));
    assert.deepEqual([...proof.matchAll(/<article id="([^"]+)"/g)].map(m => m[1]), cases);
    assert.match(html, /datetime="2023"/);
  });

  test(lang + ': documented scope, small sample and human review stay visible', () => {
    for (const signal of signals[lang]) assert.ok(proof.includes(signal), signal);
    const studies = proof.split('<article id="').slice(1);
    assert.equal(studies.length, cases.length);
    for (const study of studies) {
      assert.match(study, /<details(?: open)?>\s*<summary>/);
      assert.match(study, /<h3>/);
    }
    assert.match(studies[1], /human review|revisión humana/i);
    assert.match(studies[3], /three (?:new )?checks|tres (?:pruebas|lecturas)/i);
    const withoutPublicLinks = cases.reduce(
      (content, slug) => content.replace('href="' + caseRoot + slug + '.md"', ''),
      proof,
    );
    assert.doesNotMatch(withoutPublicLinks, /\b(?:https?:|mailto:|data:|file:|[A-Z]:[\\/]|[a-f\d]{12,})/i);
  });

  test(lang + ': each study has its own local cover and matching public article', () => {
    assert.equal((proof.match(/<img\b/g) || []).length, cases.length);
    for (const slug of cases) {
      const article = proof.split('<article id="' + slug + '">')[1].split('</article>')[0];
      const cover = article.match(/<a\s[^>]*>[\s\S]*?<\/a>/)?.[0] || '';
      assert.ok(cover.includes('href="' + caseRoot + slug + '.md"'), slug);
      const src = '/assets/cases/' + slug + '.webp';
      assert.ok(cover.includes('src="' + src + '"'), slug);
      assert.match(cover, /width="860" height="450"/);
      assert.match(cover, /loading="lazy"/);
      assert.match(cover, /alt="[^"]+"/);
      assert.match(cover, lang === 'es' ? /GitHub \(EN\)/ : /GitHub/);
      const file = readFileSync(new URL('..' + src, import.meta.url));
      assert.equal(file.toString('ascii', 8, 12), 'WEBP');
    }
  });

  test(lang + ': illustrative work order runs locally without scripts or submitted data', () => {
    assert.match(proof, /<fieldset[\s\S]*?<legend>/);
    assert.equal((proof.match(/type="radio" name="notation"/g) || []).length, 3);
    assert.match(proof, /fictional|fictici/i);
    assert.doesNotMatch(proof, /<form|<script|<iframe/);
  });
}
