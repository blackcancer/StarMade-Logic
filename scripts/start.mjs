#!/usr/bin/env node
/** @fileoverview Loopback-only launcher with optional read-only game assets. @module start */
import {createApp} from '../src/server/app.js';
import {NativeAssetHost} from '../src/server/NativeAssetHost.js';
import {loadDecoder} from './load-decoder.mjs';
const args=process.argv.slice(2);let game=process.env.STARMADE_DIR;
if(args.length){if(args.length!==2||args[0]!=='--game')throw new Error('Usage: node scripts/start.mjs [--game "path/to/StarMade"]');game=args[1];}
const port=Number(process.env.PORT??3848);
if(!Number.isInteger(port)||port<1||port>65535)throw new Error('Invalid PORT');
let nativeAssets=null,nativeError=null;
if(game){try{nativeAssets=await NativeAssetHost.open(game,loadDecoder);}catch(error){nativeError='Native asset setup failed: '+error.message;console.error(nativeError);}}
const server=createApp({root:new URL('../',import.meta.url),loadDecoder,nativeAssets,nativeError,
  publicOrigin:process.env.STARMADE_LOGIC_PUBLIC_ORIGIN??null});
server.requestTimeout=30000;server.headersTimeout=15000;
server.on('error',error=>{console.error(error.message);process.exitCode=1;});
server.listen(port,'127.0.0.1',()=>{console.log(`StarMade-Logic 2.0.0 — ${process.env.STARMADE_LOGIC_PUBLIC_ORIGIN??`http://127.0.0.1:${port}`}/`);console.log(nativeAssets?'Native StarMade-3D assets ready.':'2D + simulation + SMTPL ready. Set --game to enable native 3D.');});
for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>server.close());
