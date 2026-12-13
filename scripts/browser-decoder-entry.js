/** @fileoverview Browser entry of the actual Decoder SMTPL implementation. @module browser-decoder-entry */
import {parseSmtpl,BlueprintTemplate,templatePositionKey,templatePositionFromKey} from '../vendor/sdk/decoder/dist/smd3/SmtplParser.js';
import {writeSmtpl} from '../vendor/sdk/decoder/dist/smd3/SmtplWriter.js';
globalThis.SML_BROWSER_DECODER=Object.freeze({parseSmtpl,writeSmtpl,BlueprintTemplate,templatePositionKey,templatePositionFromKey});
