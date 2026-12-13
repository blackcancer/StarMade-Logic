/**
 * @fileoverview
 * Bounded, side-effect-free Display text operations.
 *
 * Source contract: SendableSegmentController.DisplayReplace.afterReplaceBlock,
 * StarMade-Open e5a3b49. Supports copy, [ADD], [DEL], and a deliberately literal
 * subset of [REPLACEFIRST]/[REPLACEALL] ... [WITH] .... No JavaScript eval or
 * backtracking regular expression is used on user-controlled patterns.
 *
 * General Java regex stops with E_UNSUPPORTED. Arithmetic expressions and
 * Display variables follow the source grammar with workbench bounds. Syntax errors that the native handler catches retain the old
 * text and return a diagnostic. Safety limits are workbench limits, NOT inferred
 * server defaults. Reaching a limit stops before mutation rather than pretending
 * to reproduce StringTools.limit with unknown server settings.
 *
 * @module DisplayOperations
 * @author InitSysRev
 * @version 0.1.0-alpha.2
 */
'use strict';
import { LogicError } from '../core/LogicError.js';
import { integer, record, text } from '../core/validation.js';
import { evaluateDisplayExpression } from './DisplayExpressions.js';

/** @typedef {'copy'|'add'|'delete'|'replace-first'|'replace-all'|'expression'} DisplayOperation */
/** @typedef {{maxCharacters?:number,maxLines?:number}} DisplayBudgets */
/** @typedef {{text:string,operation:DisplayOperation,diagnostic:null|{code:string,message:string},variables:Record<string,string>}} DisplayResult */

/**
 * Java String.trim removes code units <= U+0020, unlike JavaScript trim.
 * @param {string} value Raw Java string equivalent.
 * @returns {string} Trimmed UTF-16 string.
 */
export function javaTrim(value) { return value.replace(/^[\u0000-\u0020]+|[\u0000-\u0020]+$/g,''); }

/**
 * Apply a supported Display command without mutating either operand.
 * @param {string|null} source Current raw source; null means no text record.
 * @param {string|null} target Current raw target; null means no text record.
 * @param {DisplayBudgets} [budgets={}] Explicit workbench execution bounds.
 * @param {Record<string,string>} [variables={}] Current entity-scoped Display variables.
 * @returns {DisplayResult} Result and any native-style syntax diagnostic.
 * @throws {LogicError} Unsupported semantics or a resource budget violation.
 * @remarks Deletion counts UTF-16 code units, including isolated surrogates.
 * @example
 * applyDisplayOperation('[ADD] ready', 'System:'); // { text: 'System: ready', ... }
 */
export function applyDisplayOperation(source,target,budgets = {},variables = {}) {
  record(budgets,['maxCharacters','maxLines'],'Display budgets');
  if (variables === null || typeof variables !== 'object' || Array.isArray(variables)) throw new LogicError('E_FORMAT','Display variables must be an object.');
  const maxCharacters = integer(budgets.maxCharacters ?? 65535,'maxCharacters',1,65535);
  const maxLines = integer(budgets.maxLines ?? 10000,'maxLines',1,65536);
  if (source !== null) text(source,'Display source');
  if (target !== null) text(target,'Display target');
  const before = target ?? '';
  /** @type {DisplayOperation} */ let operation = 'copy';
  /** @type {DisplayResult['diagnostic']} */ let diagnostic = null;
  let result = source ?? '[no data]';
  const lower = result.toLowerCase();
  if (lower.startsWith('[add]')) {
    operation = 'add'; result = before + result.slice(5);
  } else if (lower.startsWith('[del]')) {
    operation = 'delete';
    const operand = javaTrim(result.slice(5));
    if (/[^\x00-\x7f]/.test(operand) && /\p{Decimal_Number}/u.test(operand.replace(/[0-9]/g,''))) {
      throw new LogicError('E_UNSUPPORTED','Non-ASCII Java integer digits are outside this Display command subset.');
    }
    const count = Number(operand);
    if (!/^[+-]?[0-9]+$/.test(operand) || !Number.isInteger(count) || count < -2147483648 || count > 2147483647 || Math.max(0,(before.length-count)|0) > before.length) {
      diagnostic = {code:'W_DISPLAY_SYNTAX',message:'[DEL] has invalid integer or substring bounds; the previous text was retained.'};
      result = before;
    } else result = before.slice(0,Math.max(0,(before.length-count)|0));
  } else if (lower.startsWith('[replacefirst]') || lower.startsWith('[replaceall]')) {
    const all = lower.startsWith('[replaceall]');
    operation = all ? 'replace-all' : 'replace-first';
    const parts = javaTrim(result.slice(all ? 12 : 14)).split(/\[[wW][iI][tT][hH]\]/);
    // Java split(regex) drops trailing empty strings. Additional tokens are ignored
    // by the native handler, which reads only split[0] and split[1].
    while (parts.length > 0 && parts.at(-1) === '') parts.pop();
    if (parts.length < 2) {
      diagnostic = {code:'W_DISPLAY_SYNTAX',message:'Replacement requires both a pattern and replacement after [WITH]; the previous text was retained.'};
      result = before;
    } else {
      const [pattern,replacement] = parts;
      if (pattern.length === 0 || /[\uD800-\uDFFF]/.test(pattern) || /[\\.^$|?*+()[\]{}]/.test(pattern) || /[$\\]/.test(replacement)) {
        throw new LogicError('E_UNSUPPORTED','This Java regex/replacement is outside the literal Display subset. The target was not changed.');
      }
      if (all) {
        let count = 0; let offset = 0; let index;
        while ((index = before.indexOf(pattern,offset)) !== -1) { count++; offset = index+pattern.length; }
        if (before.length+count*(replacement.length-pattern.length) > maxCharacters) {
          throw new LogicError('E_LIMIT','Display replacement expansion exceeds the workbench budget.');
        }
        result = before.split(pattern).join(replacement);
      }
      else {
        const index = before.indexOf(pattern);
        result = index < 0 ? before : before.slice(0,index)+replacement+before.slice(index+pattern.length);
      }
    }
  } else if (lower.startsWith('[=]')) {
    operation = 'expression';
    /** @type {Record<string,number>} */ const numeric = Object.create(null);
    const parseDouble = value => /^(?:[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?|NaN|[+-]?Infinity)$/.test(javaTrim(value)) ? Number(javaTrim(value)) : null;
    numeric.x = parseDouble(before) ?? 0;
    for (const [name,value] of Object.entries(variables)) {
      if (typeof value !== 'string') throw new LogicError('E_FORMAT','Display variable values must be strings.');
      const number = parseDouble(value); if (number !== null) numeric[name] = number;
    }
    try {
      const number = evaluateDisplayExpression(javaTrim(result.slice(3)),numeric);
      if (!Number.isFinite(number)) throw new Error('Expression result is not finite.');
      result = Number.isInteger(number)
        ? number >= 9223372036854775808 ? '9223372036854775807'
          : number <= -9223372036854775808 ? '-9223372036854775808' : BigInt(number).toString()
        : String(number);
    } catch (error) {
      diagnostic = {code:'W_DISPLAY_EXPRESSION',message:`Expression error: ${error.message}; the previous text was retained.`};
      result = before;
    }
  }
  /** @type {Record<string,string>} */ const nextVariables = Object.assign(Object.create(null),variables);
  for (const match of result.matchAll(/\[([^\[\]]*)\]/g)) {
    const token = match[1];
    if (/^set:/i.test(token)) {
      const rest = token.slice(4); const index = rest.indexOf('=');
      if (index > 0) {
        const name = rest.slice(0,index).trim();
        if (name) nextVariables[name] = rest.slice(index+1);
      }
    } else if (/^unset:/i.test(token)) delete nextVariables[token.slice(6).trim()];
  }
  if (Object.keys(nextVariables).length > 1024) throw new LogicError('E_LIMIT','Display variable budget exceeded.');
  if (result.length > maxCharacters || result.split('\n').length > maxLines) {
    throw new LogicError('E_LIMIT','Display result exceeds the configured workbench budget. Native server truncation is not approximated.');
  }
  return {text:result,operation,diagnostic,variables:nextVariables};
}
