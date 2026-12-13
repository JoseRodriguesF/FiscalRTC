#!/usr/bin/env node
/**
 * fiscalRTC — Thin Local STDIO Proxy para Claude Desktop, Claude Code, Google Antigravity, Cursor e Codex CLI
 * Uso: npx @fiscalrtc/mcp --key rtc_live_...
 */
import readline from 'node:readline';

const args = process.argv.slice(2);
const keyIndex = args.indexOf('--key');
const API_KEY = (keyIndex !== -1 && args[keyIndex + 1]) ? args[keyIndex + 1] : process.env.FISCALRTC_API_KEY || process.env.RTC_API_KEY || 'rtc_live_98a7c402e19b88f31c';
const GATEWAY_URL = process.env.FISCALRTC_GATEWAY_URL || process.env.RTC_GATEWAY_URL || 'http://localhost:4000/mcp';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  terminal: false,
});

rl.on('line', async (line) => {
  if (!line.trim()) return;
  try {
    const payload = JSON.parse(line);
    const res = await fetch(GATEWAY_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': API_KEY,
      },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    process.stdout.write(JSON.stringify(data) + '\n');
  } catch (err: any) {
    process.stdout.write(
      JSON.stringify({
        jsonrpc: '2.0',
        id: null,
        error: { code: -32603, message: `Erro de conexão com o fiscalRTC Gateway: ${err?.message}` },
      }) + '\n'
    );
  }
});
