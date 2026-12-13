/**
 * @fileoverview
 * Loopback-only HTTP host for the authoring prototype and optional Decoder I/O.
 * The game installation is never writable through this server. Uploaded files
 * stay in memory and exports are returned as downloads. No caller-provided path
 * is used to open a file. Host/Origin checks prevent cross-site local writes.
 *
 * @module app
 * @author InitSysRev
 * @version 0.1.0-alpha.2
 */
'use strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { LogicError } from '../core/LogicError.js';
import { readProject } from '../adapters/ProjectFile.js';
import { SmtplAdapter } from '../adapters/SmtplAdapter.js';
import { MAX_PROJECT_BYTES } from '../core/validation.js';
import { SIMULATION_MODEL,SERVER_TICK_MILLISECONDS } from '../simulation/BehaviorRegistry.js';

/**
 * Create an unstarted local HTTP server with an explicit optional SDK provider.
 * @param {{root:URL,loadDecoder:()=>Promise<object>,nativeAssets?:object|null,nativeError?:string|null,publicOrigin?:string|null}} options Static project root and SDK provider.
 * @returns {import('node:http').Server} Server; caller must bind to 127.0.0.1.
 */
export function createApp({root, loadDecoder, nativeAssets = null, nativeError = null, publicOrigin = null}) {
  if (publicOrigin && (!/^https:\/\//.test(publicOrigin) || new URL(publicOrigin).origin !== publicOrigin)) {
    throw new LogicError('E_ORIGIN','Public origin must be an exact HTTPS origin.');
  }
  const publicHost = publicOrigin ? new URL(publicOrigin).host : null;
  return createServer(async (request, response) => {
    response.setHeader('X-Content-Type-Options','nosniff');
    response.setHeader('Referrer-Policy','no-referrer');
    response.setHeader('Cache-Control','no-store');
    response.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; connect-src 'self' blob:; font-src 'self' blob:; worker-src 'self' blob:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'");
    try {
      const port = request.socket.localPort;
      const host = request.headers.host;
      const localHost = [ `127.0.0.1:${port}`, `localhost:${port}` ].includes(host);
      if (!localHost && host !== publicHost) throw new LogicError('E_ORIGIN','Untrusted Host header.');
      const expectedOrigin = localHost ? `http://${host}` : publicOrigin;
      if (request.headers.origin && request.headers.origin !== expectedOrigin) throw new LogicError('E_ORIGIN','Cross-origin requests are not permitted.');
      if (!localHost && request.method === 'POST' && request.headers.origin !== publicOrigin) throw new LogicError('E_ORIGIN','Public writes require a same-origin browser request.');
      if (request.headers['sec-fetch-site'] === 'cross-site') throw new LogicError('E_ORIGIN','Cross-site requests are not permitted.');
      const url = new URL(request.url, `http://${host}`);
      if (request.method === 'GET' && url.pathname === '/api/status') {
        try {
          const sdk = await loadDecoder(); new SmtplAdapter(sdk);
          sendJson(response,200,{decoder:true,version:'2.5.0',simulation:true,native3D:Boolean(nativeAssets),smoothSymbols:true,simulationModel:SIMULATION_MODEL,serverTickMilliseconds:SERVER_TICK_MILLISECONDS,nativeGameQualified:false});
        } catch (error) { sendJson(response,200,{decoder:false,message:error.message,simulation:true,native3D:Boolean(nativeAssets),smoothSymbols:true,simulationModel:SIMULATION_MODEL,serverTickMilliseconds:SERVER_TICK_MILLISECONDS,nativeGameQualified:false}); }
        return;
      }
      if (request.method === 'GET' && url.pathname === '/api/native/status') {
        sendJson(response,200,nativeAssets ? nativeAssets.status() : {ready:false,message:nativeError || 'Start the complete application with --game pointing to your StarMade installation, or set STARMADE_DIR.'}); return;
      }
      if (request.method === 'GET' && url.pathname.startsWith('/native/')) {
        const asset = nativeAssets ? await nativeAssets.asset(url.pathname) : null;
        if (!asset) {sendJson(response,404,{code:'E_NOT_FOUND',message:'Native resource not found.'});return;}
        response.writeHead(200,{'Content-Type':asset.mime});response.end(asset.data);return;
      }
      if (request.method === 'POST' && url.pathname === '/api/import') {
        if (request.headers['content-type'] !== 'application/octet-stream') throw new LogicError('E_FORMAT','SMTPL uploads require application/octet-stream.');
        const body = await readBody(request);
        const adapter = new SmtplAdapter(await loadDecoder());
        const document = adapter.read(body, url.searchParams.get('name') || 'Imported template');
        sendJson(response,200,document.snapshot()); return;
      }
      if (request.method === 'POST' && url.pathname === '/api/export') {
        if (request.headers['content-type'] !== 'application/json') throw new LogicError('E_FORMAT','Project export requires application/json.');
        const body = await readBody(request);
        const document = readProject(new TextDecoder('utf-8',{fatal:true}).decode(body));
        const adapter = new SmtplAdapter(await loadDecoder());
        const data = adapter.write(document);
        response.writeHead(200,{'Content-Type':'application/octet-stream','Content-Disposition':'attachment; filename="circuit.smtpl"'}); response.end(data); return;
      }
      if (request.method !== 'GET') { sendJson(response,405,{code:'E_METHOD',message:'Method not allowed.'}); return; }
      const path = decodeURIComponent(url.pathname === '/' ? '/web/index.html' : url.pathname);
      if (!/^\/(?:web|src|assets)\/[A-Za-z0-9_\-/]+\.(?:html|css|js|svg|json)$/.test(path) || path.includes('..')) { sendJson(response,404,{code:'E_NOT_FOUND',message:'Resource not found.'}); return; }
      // Server modules are never served to browser clients.
      if (path.startsWith('/src/server/')) { sendJson(response,404,{code:'E_NOT_FOUND',message:'Resource not found.'}); return; }
      const data = await readFile(fileURLToPath(new URL(`.${path}`,root)));
      const extension = path.split('.').at(-1);
      const mime = {html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8',svg:'image/svg+xml; charset=utf-8',json:'application/json; charset=utf-8'}[extension];
      response.writeHead(200,{'Content-Type':mime}); response.end(data);
    } catch (error) {
      if (response.headersSent) { response.destroy(); return; }
      const status = error.code === 'E_ORIGIN' ? 403 : error.code === 'E_DEPENDENCY' ? 503 : error.code === 'ENOENT' ? 404 : error.code === 'E_LIMIT' ? 413 : 400;
      if (status === 413) response.setHeader('Connection','close');
      sendJson(response,status,{code:error.code || 'E_REQUEST',message:status === 404 ? 'Resource not found.' : error.message});
    }
  });
}

/**
 * Read one bounded request body without interpreting caller-controlled paths.
 * @param {import('node:http').IncomingMessage} request HTTP input.
 * @returns {Promise<Uint8Array>} Concatenated bytes.
 * @throws {LogicError} When the upload exceeds the input budget.
 */
async function readBody(request) {
  const declared = Number(request.headers['content-length']);
  if (declared > MAX_PROJECT_BYTES) throw new LogicError('E_LIMIT','Request exceeds the 64 MiB budget.');
  const chunks = []; let length = 0;
  // Keep the stream alive long enough to return HTTP 413 on chunked overflow.
  // The error response explicitly closes this connection; no excess body is retained.
  for await (const chunk of request.iterator({destroyOnReturn:false})) {
    length += chunk.length;
    if (length > MAX_PROJECT_BYTES) throw new LogicError('E_LIMIT','Request exceeds the 64 MiB budget.');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks, length);
}

/**
 * @param {import('node:http').ServerResponse} response HTTP output.
 * @param {number} status HTTP status code.
 * @param {object} value JSON-safe response payload.
 * @returns {void}
 */
function sendJson(response,status,value) {
  response.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});
  response.end(JSON.stringify(value));
}
