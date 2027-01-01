export const BANNED_PHRASES = [
  'in today\'s fast-paced world',
  'in today\'s competitive landscape',
  'in today\'s landscape',
  'unlock the power of',
  'unleash the potential of',
  'game-changing',
  'game changer',
  'paradigm shift',
  'revolutionize',
  'cutting-edge',
  'state-of-the-art',
  'next-generation',
  'best-in-class',
  'world-class',
  'industry-leading',
  'enterprise-grade',
  'ai-powered',
  'seamless',
  'seamlessly',
  'robust',
  'holistic',
  'synergy',
  'delve into',
  'tapestry',
  'actionable insights',
  'drive growth',
  'drive value',
  'drive results',
  'empower your team',
  'elevate your',
  'leverage',
];

export const THROAT_CLEARERS = [
  /^great question[!.,]?\s*/i,
  /^that'?s a great (point|question)[!.,]?\s*/i,
  /^honestly,\s+this resonates/i,
  /^this is such an important (point|topic)/i,
  /^as we all know,?\s*/i,
  /^it'?s no secret that\s*/i,
  /^in a world where\s*/i,
];

// Detects "It's not X, it's Y" / "not just X, but Y" contrast loops
export const CONTRAST_LOOP_PATTERNS = [
  /\b(?:it'?s|this is|they'?re|that'?s)\s+not\s+(?:just\s+|about\s+)?[^.?!\n]{3,60},\s*(?:it'?s|they'?re|but)\b/gi,
  /\bnot\s+just\s+[^.?!\n]{3,50},?\s+but\s+(?:also\s+)?[^.?!\n]{3,50}/gi,
  /\bmore\s+about\s+[^.?!\n]{3,40}\s+than\s+(?:about\s+)?[^.?!\n]{3,40}/gi,
];

// Detects repeated "A, B, and C" rule-of-three lists
export const RULE_OF_THREE_PATTERN = /\b[a-zA-Z0-9-]+\s*,\s+[a-zA-Z0-9-]+\s*,\s+and\s+[a-zA-Z0-9-]+\b/g;

export const CHANNEL_PROFILES = {
  reddit: {
    maxEmDashes: 0,
    allowBullets: false,
    allowBoldHeaders: false,
    maxRuleOfThree: 0,
    maxWords: 140,
    maxChars: 2000,
  },
  x: {
    maxEmDashes: 0,
    allowBullets: false,
    allowBoldHeaders: false,
    maxRuleOfThree: 1,
    maxWords: 55,
    maxChars: 280,
    maxHashtags: 0,
  },
  'cold-email': {
    maxEmDashes: 0,
    allowBullets: true,
    allowBoldHeaders: false,
    maxRuleOfThree: 1,
    maxWords: 130,
    maxChars: 1200,
  },
  linkedin: {
    maxEmDashes: 0,
    allowBullets: true,
    allowBoldHeaders: false,
    maxRuleOfThree: 1,
    maxWords: 220,
    maxChars: 2200,
    maxHashtags: 2,
  },
  medium: {
    maxEmDashes: 0,
    allowBullets: true,
    allowBoldHeaders: true,
    maxRuleOfThree: 2,
    maxWords: 2500,
    maxChars: 20000,
  },
};
