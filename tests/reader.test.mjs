import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { cases } from '../scripts/case-copy.mjs';

for (const es of [false,true]) {
  const home = readFileSync(new URL(es ? '../es/index.html' : '../index.html', import.meta.url),'utf8');
  const route = es ? '/es/?caso=' : '/?case=';
  const other = es ? '/?case=' : '/es/?caso=';
  test(route + ' contains only the five approved reading templates', () => {
    const templates = Array.from(home.matchAll(/<template data-case="([^"]+)">([\s\S]+?)<\/template>/g));
    assert.deepEqual(templates.map(match=>match[1]),cases);
    for (const [,slug,html] of templates) {
      const next = cases[(cases.indexOf(slug)+1)%cases.length];
      assert.ok(html.includes('id="language" href="'+other+slug+'"'));
      assert.ok(html.includes('id="next-case" href="'+route+next+'"'));
      assert.ok(html.includes('id="lab"') && html.includes('data-try'));
      assert.ok(html.includes('data-cover="'+slug+'"'));
      assert.ok(!/github\.com|<script|<iframe|<form|base64,|\son\w+=/i.test(html));
    }
    const reader = home.split('<!-- case-reader:start -->')[1].split('<!-- case-reader:end -->')[0];
    assert.ok(!/\.innerHTML|document\.write|eval\(|new Function|fetch\(/.test(reader));
  });
}
