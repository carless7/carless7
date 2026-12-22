// npm run spotify:login
// Signs in to Spotify in the browser and saves a new refresh token in .env.
// Spotify refresh tokens last 180 days and using them does not extend that.
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';

const ENV_FILE = fileURLToPath(new URL('../.env', import.meta.url));
const HOST = '127.0.0.1';
const PORT = 8888;
const REDIRECT_URI = `http://${HOST}:${PORT}/callback`;
const SCOPES = ['user-read-currently-playing', 'user-top-read', 'playlist-read-private'];
const TOKEN_LIFETIME_DAYS = 180;
const WAIT_MINUTES = 5;

export const setEnvValue = (source, name, value) => {
  const line = `${name}=${value}`;
  const existing = new RegExp(`^[ \\t]*(?:export[ \\t]+)?${name}[ \\t]*=.*$`, 'm');
  if (existing.test(source)) return source.replace(existing, () => line);
  const newline = source.includes('\r\n') ? '\r\n' : '\n';
  return `${source}${source && !source.endsWith('\n') ? newline : ''}${line}${newline}`;
};

const openInBrowser = (url) => {
  const [command, args] = {
    win32: ['rundll32', ['url.dll,FileProtocolHandler', url]],
    darwin: ['open', [url]],
  }[process.platform] ?? ['xdg-open', [url]];
  spawn(command, args, { stdio: 'ignore', detached: true }).on('error', () => {}).unref();
};

const waitForCode = (state, onReady) => new Promise((resolve, reject) => {
  const server = createServer((request, response) => {
    const url = new URL(request.url, REDIRECT_URI);
    if (url.pathname !== '/callback') return void response.writeHead(404).end();

    // Ignore anything that did not come from the sign-in we started.
    if (url.searchParams.get('state') !== state) {
      return void response.writeHead(400, { 'Content-Type': 'text/plain' }).end('This is not the sign-in in progress.');
    }

    const code = url.searchParams.get('code');
    response.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', Connection: 'close' })
      .end(code ? 'Done. You can close this tab and go back to the terminal.' : 'Spotify did not give access. Check the terminal.');
    finish(() => code
      ? resolve(code)
      : reject(new Error(`Spotify did not give access (${url.searchParams.get('error') ?? 'no reason given'}).`)));
  });
  const timer = setTimeout(
    () => finish(() => reject(new Error(`Nobody signed in within ${WAIT_MINUTES} minutes. Run the command again.`))),
    WAIT_MINUTES * 60_000,
  );
  const finish = (settle) => {
    clearTimeout(timer);
    server.close();
    settle();
  };
  server.on('error', (error) => finish(() => reject(error.code === 'EADDRINUSE'
    ? new Error(`Port ${PORT} is in use. Close the program using it and try again.`)
    : error)));
  server.listen(PORT, HOST, onReady);
});

const exchangeCode = async (code, clientId, clientSecret) => {
  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${btoa(`${clientId}:${clientSecret}`)}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: REDIRECT_URI }),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok || !body.refresh_token) {
    throw new Error(`Spotify rejected the sign-in (${body.error_description ?? body.error ?? response.status}).`);
  }
  const granted = (body.scope ?? '').split(' ');
  const missing = SCOPES.filter((scope) => !granted.includes(scope));
  if (missing.length) throw new Error(`Spotify did not grant these permissions: ${missing.join(', ')}.`);
  return body.refresh_token;
};

const main = async () => {
  let source;
  try {
    source = readFileSync(ENV_FILE, 'utf8');
  } catch {
    throw new Error(`Could not read ${ENV_FILE}. Create it with SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET.`);
  }
  const { SPOTIFY_CLIENT_ID: clientId, SPOTIFY_CLIENT_SECRET: clientSecret } = parseEnv(source);
  if (!clientId || !clientSecret) throw new Error('SPOTIFY_CLIENT_ID or SPOTIFY_CLIENT_SECRET is missing from .env.');

  const state = randomBytes(16).toString('hex');
  const signInUrl = `https://accounts.spotify.com/authorize?${new URLSearchParams({
    client_id: clientId,
    response_type: 'code',
    redirect_uri: REDIRECT_URI,
    scope: SCOPES.join(' '),
    state,
  })}`;

  const code = await waitForCode(state, () => {
    console.log(`Sign in to Spotify in your browser. If it does not open, go to:\n\n${signInUrl}\n`);
    console.log('If Spotify says the redirect URI is invalid, add this one to your app at');
    console.log(`https://developer.spotify.com/dashboard and run the command again:\n\n${REDIRECT_URI}\n`);
    if (!process.argv.includes('--no-open')) openInBrowser(signInUrl);
  });

  const refreshToken = await exchangeCode(code, clientId, clientSecret);
  // Read the file again in case it changed while waiting for the sign-in.
  writeFileSync(ENV_FILE, setEnvValue(readFileSync(ENV_FILE, 'utf8'), 'SPOTIFY_REFRESH_TOKEN', refreshToken));

  const expires = new Date(Date.now() + TOKEN_LIFETIME_DAYS * 86_400_000);
  console.log('Saved the new SPOTIFY_REFRESH_TOKEN in .env.');
  console.log(`It works until about ${expires.toLocaleDateString('en-GB', { dateStyle: 'long' })}.`);
  console.log('Now copy it to the Worker in Cloudflare: Settings > Variables and Secrets.');
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
