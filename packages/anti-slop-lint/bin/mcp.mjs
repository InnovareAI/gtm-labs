#!/usr/bin/env node
/**
 * Zero-dependency MCP server over stdio (JSON-RPC 2.0) exposing:
 *   - lint_copy(text, channel?, previousMessages?)
 *   - check_similarity(text, previousMessages, threshold?)
 */
import readline from 'node:readline';
import { checkSimilarity, lintCopy } from '../src/linter.mjs';

const TOOLS = [
  {
    name: 'lint_copy',
    description:
      'Lint B2B outreach, LinkedIn, X, Reddit, or Medium copy for AI writing tells, banned buzzwords, em-dashes, contrast loops, and template fingerprinting.',
    inputSchema: {
      type: 'object',
      properties: {
        text: { type: 'string', description: 'Draft text to lint' },
        channel: {
          type: 'string',
          enum: ['reddit', 'x', 'cold-email', 'linkedin', 'medium'],
          description: 'Target publishing channel (default: linkedin)',
        },
        previousMessages: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional prior sent messages to check trigram similarity against',
        },
      },
      required: ['text'],
    },
  },
  {
    name: 'check_similarity',
    description: 'Compute trigram Jaccard similarity of a draft against previous messages to prevent template fingerprinting.',
    inputSchema: {
      type: 'object',
      properties: {
        text: { type: 'string' },
        previousMessages: { type: 'array', items: { type: 'string' } },
        threshold: { type: 'number', description: 'Max allowed similarity (default: 0.35)' },
      },
      required: ['text', 'previousMessages'],
    },
  },
];

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + '\n');
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', (line) => {
  if (!line.trim()) return;
  let req;
  try {
    req = JSON.parse(line);
  } catch {
    return;
  }
  const { id, method, params } = req;

  if (method === 'initialize') {
    send({
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: '2024-11-05',
        capabilities: { tools: {} },
        serverInfo: { name: 'anti-slop-lint', version: '0.1.0' },
      },
    });
    return;
  }
  if (method === 'notifications/initialized') return;
  if (method === 'tools/list') {
    send({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
    return;
  }
  if (method === 'tools/call') {
    const name = params?.name;
    const args = params?.arguments || {};
    let payload;
    if (name === 'lint_copy') {
      payload = lintCopy(args.text || '', {
        channel: args.channel || 'linkedin',
        previousMessages: args.previousMessages || [],
      });
    } else if (name === 'check_similarity') {
      payload = checkSimilarity(args.text || '', args.previousMessages || [], args.threshold ?? 0.35);
    } else {
      send({ jsonrpc: '2.0', id, error: { code: -32601, message: `Unknown tool: ${name}` } });
      return;
    }
    send({
      jsonrpc: '2.0',
      id,
      result: { content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }] },
    });
  }
});
