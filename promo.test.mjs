import test from 'node:test';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';

const { getTopRightAdState, parsePromo } = await import(pathToFileURL('src/services/topRightAdService.ts'));
const example = { enabled: true, text: '演示内容', ctaLabel: '了解', ctaUrl: 'https://example.org/site' };
const empty = { ad: null, ads: [] };

test('config is JSON, and disabled or blank banners are hidden', () => {
  const current = JSON.parse(readFileSync(new URL('promo.json', import.meta.url)));
  assert.equal(typeof current.enabled, 'boolean');
  assert.equal(Boolean(parsePromo(current)), current.enabled);
  for (const value of [null, {}, { ...example, enabled: false }, { ...example, text: '  ' }]) {
    assert.equal(parsePromo(value), null);
  }
});

test('allow plain text or HTTPS, reject invalid links', () => {
  assert.equal(parsePromo({ ...example, ctaUrl: '' }).ctaUrl, '');
  for (const ctaUrl of ['http://example.org', 'file:///example', 'javascript:void(0)', 'bad', 1, 'https://a@b.org/']) {
    assert.equal(parsePromo({ ...example, ctaUrl }), null);
  }
});

test('re-read text and URL, hide on remote disable, invalid JSON, HTTP error or offline', async t => {
  let config = example;
  const fetchMock = t.mock.method(globalThis, 'fetch', (url, options) => {
    assert.equal(url, 'https://raw.githubusercontent.com/hao858712-dot/cockpit-tools-promo/main/promo.json');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.cache, 'no-store');
    return Response.json(config);
  });
  const first = (await getTopRightAdState()).ad;
  assert.equal(first.text, example.text);
  assert.equal(first.ctaLabel, example.ctaLabel);
  assert.equal(first.displayMode, 'dashboard');
  config = { ...example, text: '改后', ctaUrl: 'https://example.org/new' };
  const second = (await getTopRightAdState()).ads[0];
  assert.equal(second.text, config.text);
  assert.equal(second.ctaUrl, config.ctaUrl);
  config = { ...example, enabled: false };
  assert.deepEqual(await getTopRightAdState(), empty);
  for (const run of [() => new Response('{'), () => Response.json(example, { status: 404 }), () => { throw Error('offline'); }]) {
    fetchMock.mock.mockImplementation(run);
    assert.deepEqual(await getTopRightAdState(), empty);
  }
});
