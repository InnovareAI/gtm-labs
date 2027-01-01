#!/usr/bin/env node
import fs from 'node:fs';
import { lintCopy } from '../src/linter.mjs';

const args = process.argv.slice(2);
let channel = 'linkedin';
let filePath = null;
let comparePath = null;
let jsonOut = false;

for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--channel' || a === '-c') channel = args[++i];
  else if (a === '--file' || a === '-f') filePath = args[++i];
  else if (a === '--compare') comparePath = args[++i];
  else if (a === '--json') jsonOut = true;
}

const text = filePath ? fs.readFileSync(filePath, 'utf8') : fs.readFileSync(0, 'utf8');
let previousMessages = [];
if (comparePath) {
  const raw = fs.readFileSync(comparePath, 'utf8').trim();
  previousMessages = raw
    .split('\n')
    .filter(Boolean)
    .map((line) => {
      try {
        const parsed = JSON.parse(line);
        return typeof parsed === 'string' ? parsed : parsed.text || '';
      } catch {
        return line;
      }
    });
}

const result = lintCopy(text, { channel, previousMessages });
if (jsonOut) {
  console.log(JSON.stringify(result, null, 2));
} else {
  const status = result.passed ? 'PASS' : 'FAIL';
  console.log(`[${status}] score=${result.score}/100 channel=${result.channel} words=${result.stats.words} chars=${result.stats.chars}`);
  for (const issue of result.issues) {
    console.log(`  - [${issue.severity.toUpperCase()}] ${issue.rule}: ${issue.message}`);
  }
}

process.exit(result.passed ? 0 : 1);
