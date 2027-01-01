import {
  BANNED_PHRASES,
  CHANNEL_PROFILES,
  CONTRAST_LOOP_PATTERNS,
  RULE_OF_THREE_PATTERN,
  THROAT_CLEARERS,
} from './rules.mjs';

function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s']/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

export function ngrams(text, n = 3) {
  const words = tokenize(text);
  const set = new Set();
  if (words.length < n) {
    if (words.length > 0) set.add(words.join(' '));
    return set;
  }
  for (let i = 0; i <= words.length - n; i++) {
    set.add(words.slice(i, i + n).join(' '));
  }
  return set;
}

export function trigramSimilarity(a, b) {
  const setA = ngrams(a, 3);
  const setB = ngrams(b, 3);
  if (setA.size === 0 || setB.size === 0) return 0;
  let intersection = 0;
  for (const gram of setA) {
    if (setB.has(gram)) intersection++;
  }
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : Number((intersection / union).toFixed(3));
}

export function checkSimilarity(text, corpus = [], threshold = 0.35) {
  let maxScore = 0;
  let closestIndex = -1;
  for (let i = 0; i < corpus.length; i++) {
    const score = trigramSimilarity(text, corpus[i]);
    if (score > maxScore) {
      maxScore = score;
      closestIndex = i;
    }
  }
  return {
    passed: maxScore < threshold,
    maxSimilarity: maxScore,
    threshold,
    closestIndex,
  };
}

export function lintCopy(text, options = {}) {
  const channel = options.channel || 'linkedin';
  const profile = CHANNEL_PROFILES[channel] || CHANNEL_PROFILES.linkedin;
  const issues = [];
  const lower = text.toLowerCase();
  const words = tokenize(text);

  // 1. Banned AI / SaaS slop phrases
  for (const phrase of BANNED_PHRASES) {
    const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`\\b${escaped}\\b`, 'i');
    if (re.test(lower)) {
      issues.push({
        rule: 'banned-phrase',
        severity: 'error',
        match: phrase,
        message: `Remove banned AI/SaaS slop phrase "${phrase}".`,
      });
    }
  }

  // 2. Throat-clearing openings
  const trimmed = text.trim();
  for (const re of THROAT_CLEARERS) {
    const m = trimmed.match(re);
    if (m) {
      issues.push({
        rule: 'throat-clearer',
        severity: 'error',
        match: m[0].trim(),
        message: `Cut throat-clearing opener "${m[0].trim()}" and start with the point.`,
      });
    }
  }

  // 3. Em-dashes
  const emDashes = (text.match(/—/g) || []).length;
  if (emDashes > profile.maxEmDashes) {
    issues.push({
      rule: 'em-dash',
      severity: 'error',
      match: '—',
      count: emDashes,
      message: `Found ${emDashes} em-dash(es); ${channel} profile allows ${profile.maxEmDashes}. Use commas, colons, or periods.`,
    });
  }

  // 4. "Not X, it's Y" contrast loops
  for (const re of CONTRAST_LOOP_PATTERNS) {
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(text)) !== null) {
      issues.push({
        rule: 'contrast-loop',
        severity: 'warn',
        match: m[0],
        message: `AI contrast-loop tell ("${m[0]}"). State the point directly.`,
      });
    }
  }

  // 5. Rule-of-three stacks
  RULE_OF_THREE_PATTERN.lastIndex = 0;
  const threes = text.match(RULE_OF_THREE_PATTERN) || [];
  if (threes.length > profile.maxRuleOfThree) {
    issues.push({
      rule: 'rule-of-three',
      severity: 'warn',
      match: threes[0],
      count: threes.length,
      message: `Found ${threes.length} rule-of-three list(s) (e.g. "${threes[0]}"). Use 1-2 concrete examples instead.`,
    });
  }

  // 6. Channel formatting checks
  if (!profile.allowBullets && /(^|\n)\s*([-*•]|\d+\.)\s+/m.test(text)) {
    issues.push({
      rule: 'no-bullets',
      severity: 'error',
      message: `Bullets/numbered lists are flagged on ${channel}. Write plain conversational prose.`,
    });
  }
  if (!profile.allowBoldHeaders && /\*\*[^*\n]{2,50}\*\*/.test(text)) {
    issues.push({
      rule: 'no-bold-headers',
      severity: 'warn',
      message: `Bold markdown headers read like AI copy on ${channel}.`,
    });
  }
  if (typeof profile.maxHashtags === 'number') {
    const tags = text.match(/#[a-zA-Z0-9_]+/g) || [];
    if (tags.length > profile.maxHashtags) {
      issues.push({
        rule: 'hashtag-spam',
        severity: 'error',
        count: tags.length,
        message: `Found ${tags.length} hashtag(s); ${channel} profile allows at most ${profile.maxHashtags}.`,
      });
    }
  }

  // 7. Length bounds
  if (text.length > profile.maxChars) {
    issues.push({
      rule: 'max-chars',
      severity: 'error',
      message: `Text is ${text.length} chars (max ${profile.maxChars} for ${channel}).`,
    });
  }
  if (words.length > profile.maxWords) {
    issues.push({
      rule: 'max-words',
      severity: 'warn',
      message: `Text is ${words.length} words (target <= ${profile.maxWords} for ${channel}).`,
    });
  }

  // 8. Optional similarity check against previous messages
  let similarity = null;
  if (Array.isArray(options.previousMessages) && options.previousMessages.length > 0) {
    similarity = checkSimilarity(text, options.previousMessages, options.similarityThreshold ?? 0.35);
    if (!similarity.passed) {
      issues.push({
        rule: 'template-fingerprint',
        severity: 'error',
        message: `Trigram similarity ${(similarity.maxSimilarity * 100).toFixed(1)}% exceeds ${(similarity.threshold * 100).toFixed(0)}% ceiling against message #${similarity.closestIndex + 1}.`,
      });
    }
  }

  const errors = issues.filter((i) => i.severity === 'error').length;
  const warnings = issues.filter((i) => i.severity === 'warn').length;
  const score = Math.max(0, 100 - errors * 20 - warnings * 10);

  return {
    passed: errors === 0,
    score,
    channel,
    stats: {
      chars: text.length,
      words: words.length,
      emDashes,
    },
    similarity,
    issues,
  };
}
