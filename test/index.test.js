import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import small from '../index.js';
import large from '../large.js';

const samples = {
  de: 'Wir gehen morgen mit unseren Freunden in die Stadt und kaufen Brot.',
  en: 'We are going into town with our friends tomorrow to buy some bread.',
  fr: 'Nous allons en ville demain avec nos amis pour acheter du pain.',
  sw: 'Kesho tutaenda mjini pamoja na marafiki zetu kununua mkate.',
  yo: 'Bawo ni, se daadaa ni?',
  nl: 'ik hou van jou',
};
const size = (f) => readFileSync(new URL(f, import.meta.url)).length;

for (const [name, detect] of Object.entries({ small, large })) {
  for (const [lang, text] of Object.entries(samples)) {
    test(`${name}: detects ${lang}`, () => assert.equal(detect(text)[0][0], lang));
  }
  test(`${name}: ranks all 43 languages, best first`, () => {
    const r = detect(samples.en);
    assert.equal(r.length, 43);
    assert.ok(r.every((x, i) => !i || r[i - 1][1] >= x[1]));
    assert.equal(r.sure, true);
  });
  test(`${name}: limits the choice of languages`, () => {
    assert.equal(detect('Ina kwana', ['ha', 'yo', 'en'])[0][0], 'ha');
    assert.equal(detect('Ina kwana', ['ha']).length, 1);
  });
  test(`${name}: returns nothing for text without Latin letters`, () => {
    for (const t of ['', '123 !!', 'Привет', '你好']) {
      assert.equal(detect(t).length, 0);
      assert.ok(!detect(t).sure);
    }
  });
  test(`${name}: knows common greetings`, () => {
    const lines = readFileSync(new URL('../training/greetings.txt', import.meta.url), 'utf8').trim().split('\n');
    for (const line of lines.filter((x) => x[0] !== '#')) {
      const [lang, words] = line.split(': ');
      for (const w of words.split(', ')) {
        const r = detect(`${w[0].toUpperCase()}${w.slice(1)}!`);
        assert.equal(r[0][0], lang, w);
        assert.equal(r.sure, true, w);
      }
    }
    assert.equal(detect('hi', ['fr', 'de']).some((x) => x[0] === 'en'), false);
  });
  test(`${name}: is not sure about other very short text`, () => {
    for (const t of ['ok', 'no', 'a', 'super']) assert.equal(detect(t).sure, false, t);
  });
  test(`${name}: is sure about short sentences`, () => {
    for (const t of ['wer bist du', 'where are you', 'lol this sucks']) assert.equal(detect(t).sure, true, t);
  });
}
test('small stays under 20 KB', () => assert.ok(size('../index.js') < 20000));
test('large stays under 100 KB', () => assert.ok(size('../large.js') < 100000));
test('both files credit paxmod', () => {
  for (const f of ['../index.js', '../large.js']) assert.match(readFileSync(new URL(f, import.meta.url), 'utf8'), /^\/\*! langpebble \(c\) 2026 paxmod, Apache-2\.0/);
});
