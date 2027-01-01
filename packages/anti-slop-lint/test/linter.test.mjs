import test from 'node:test';
import assert from 'node:assert/strict';
import { checkSimilarity, lintCopy } from '../src/linter.mjs';

test('catches AI slop phrases, em-dashes, and throat-clearers', () => {
  const res = lintCopy(
    'Great question! In today\'s fast-paced world, our AI-powered platform will revolutionize your workflow — seamlessly.',
    { channel: 'linkedin' }
  );
  assert.equal(res.passed, false);
  const rules = res.issues.map((i) => i.rule);
  assert.ok(rules.includes('throat-clearer'));
  assert.ok(rules.includes('banned-phrase'));
  assert.ok(rules.includes('em-dash'));
});

test('passes crisp human Reddit comment with zero AI tells', () => {
  const res = lintCopy(
    'Ask 10 people in that niche to prepay $20 before you write another line.',
    { channel: 'reddit' }
  );
  assert.equal(res.passed, true);
  assert.equal(res.score, 100);
});

test('flags bullets and rule-of-three on reddit profile', () => {
  const res = lintCopy(
    'Here are my thoughts:\n- Fast, cheap, and scalable\n- Works great',
    { channel: 'reddit' }
  );
  assert.equal(res.passed, false);
  assert.ok(res.issues.some((i) => i.rule === 'no-bullets'));
  assert.ok(res.issues.some((i) => i.rule === 'rule-of-three'));
});

test('detects template fingerprinting via trigram similarity', () => {
  const prior = [
    'Hey Sarah, noticed Acme Corp is hiring two account executives this quarter and thought our outbound workflow could help.',
  ];
  const next =
    'Hey Mark, noticed Beta Inc is hiring two account executives this quarter and thought our outbound workflow could help.';
  const sim = checkSimilarity(next, prior, 0.35);
  assert.equal(sim.passed, false);
  assert.ok(sim.maxSimilarity > 0.5);

  const res = lintCopy(next, { channel: 'cold-email', previousMessages: prior });
  assert.equal(res.passed, false);
  assert.ok(res.issues.some((i) => i.rule === 'template-fingerprint'));
});

test('enforces X 280-char and zero-hashtag limits', () => {
  const res = lintCopy('Short sharp take on 2027. #AI #Growth', { channel: 'x' });
  assert.equal(res.passed, false);
  assert.ok(res.issues.some((i) => i.rule === 'hashtag-spam'));
});
