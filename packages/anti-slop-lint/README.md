# `@innovareai/anti-slop-lint`

Zero-dependency CLI and MCP server that catches AI writing tells, banned SaaS buzzwords, em-dashes, contrast loops, and outbound template fingerprinting before your copy ships.

Built for founders, GTM engineers, and agentic workflows across **Reddit, X, LinkedIn, Cold Email, and Medium**.

---

## Why This Exists

Most AI-drafted outreach and social posts fail for structural reasons, not grammar:
- Banned SaaS buzzwords (`revolutionize`, `seamless`, `AI-powered`, `game-changing`, `leverage`)
- Structural tells (`"It's not X, it's Y"` contrast loops, rule-of-three stacks, throat-clearing openers)
- Em-dashes and markdown formatting on casual platforms like Reddit and X
- Template fingerprinting (sending the same 80-word paragraph with only `{{first_name}}` swapped)

`anti-slop-lint` runs deterministically in milliseconds with zero external API calls.

---

## Quick Start (CLI)

```bash
# Lint a Reddit comment from stdin
echo "Ask 10 people in that niche to prepay \$20 before you write another line." \
  | node bin/cli.mjs --channel reddit

# Lint a cold email and check trigram similarity against past sends
node bin/cli.mjs --channel cold-email --file draft.txt --compare past_sends.jsonl --json
```

Supported channels: `reddit`, `x`, `cold-email`, `linkedin`, `medium`.

---

## Use as an MCP Server (Claude Code / Cursor / Antigravity)

Add to your MCP config:

```json
{
  "mcpServers": {
    "anti-slop-lint": {
      "command": "node",
      "args": ["/path/to/gtm-labs/packages/anti-slop-lint/bin/mcp.mjs"]
    }
  }
}
```

Exposes two tools:
- `lint_copy({ text, channel, previousMessages })`
- `check_similarity({ text, previousMessages, threshold })`

---

## Run Tests

```bash
npm test
```

MIT License — built by [InnovareAI](https://innovareai.com) & **GTM AI Exchange**.
