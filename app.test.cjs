const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const test = require('node:test');
const { loadScorecard, formatChange, formatValue, importNotice, sample } = require('./app.js');

const headers = 'UNITID,INSTNM,STABBR,CONTROL,NPT4_PUB,NPT4_PRIV,C150_4,MD_EARN_WNE_P10,GRAD_DEBT_MDN';
const publicSchool = '101,"A College, ""North""",MA,1,12000,,0.66,53600,PrivacySuppressed';
const privateSchool = '102,B College,RI,2,30000,22900,0.79,NULL,0';
const fixture = `\ufeff${headers}\r\n${privateSchool}\r\n${publicSchool}\r\n`;

test('loads quoted institution names and picks the sector-specific net price', () => {
  const [a, b] = loadScorecard(fixture);
  assert.deepEqual([a.name, a.price, b.price], ['A College, "North"', 12000, 22900]);
  assert.deepEqual([a.completion, b.completion], [.66, .79]);
});

test('keeps suppressed values distinct from real zeroes', () => {
  const [a, b] = loadScorecard(fixture);
  assert.deepEqual([a.debt, b.earnings, b.debt], [null, null, 0]);
  assert.equal(formatValue(a.debt, false), 'Unavailable');
  assert.equal(formatValue(b.debt, false), '$0');
  assert.equal(formatChange(a.debt, b.debt, false), '—');
});

test('calculates directional differences in dollars and percentage points', () => {
  assert.equal(formatChange(.66, .79, true), '+13 pp');
  assert.equal(formatChange(.79, .66, true), '−13 pp');
  assert.equal(formatChange(12000, 22900, false), '+$10,900');
});

test('rejects wrong files, duplicate IDs, and malformed rows', () => {
  assert.throws(() => loadScorecard('name,cost\nOne,1000'), /Missing columns/);
  assert.throws(() => loadScorecard(`${headers}\n${publicSchool}\n${publicSchool}`), /repeated institution IDs/);
  assert.throws(() => loadScorecard(`${headers}\n${publicSchool}\n102,"unfinished`), /inside a quoted field/);
  assert.throws(() => loadScorecard(`${headers}\n${publicSchool}\n102,Incomplete`), /different number/);
});

test('imports the downloadable sample with the built-in values and a fictional label', () => {
  const filename = 'scorecard-sample.csv';
  const records = loadScorecard(readFileSync(join(__dirname, filename), 'utf8'));
  const byId = (a, b) => a.id.localeCompare(b.id);
  assert.deepEqual(records.slice().sort(byId), sample.slice().sort(byId));
  assert.match(importNotice(filename, records), /3 institutions\. Fictional sample data\./);
  assert.doesNotMatch(importNotice('other.csv', loadScorecard(fixture)), /fictional/i);
});
