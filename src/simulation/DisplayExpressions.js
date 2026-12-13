/** @fileoverview Source-derived bounded port of StarMade's Display ExpressionEvaluator. */
'use strict';

const FUNCTIONS = Object.freeze({
  sin:a=>Math.sin(a*Math.PI/180), cos:a=>Math.cos(a*Math.PI/180), tan:a=>Math.tan(a*Math.PI/180),
  asin:a=>Math.asin(a)*180/Math.PI, acos:a=>Math.acos(a)*180/Math.PI, atan:a=>Math.atan(a)*180/Math.PI,
  atan2:(a,b)=>Math.atan2(a,b)*180/Math.PI, abs:a=>Math.abs(a), round:a=>Math.floor(a+0.5),
  floor:a=>Math.floor(a), ceil:a=>Math.ceil(a), sqrt:a=>Math.sqrt(a), min:(a,b)=>Math.min(a,b),
  max:(a,b)=>Math.max(a,b), pow:(a,b)=>Math.pow(a,b), mod:(a,b)=>b===0?NaN:a%b,
  clamp:(a,b,vars)=>Math.max(a,Math.min(b,vars.x??0)),
});
const TWO_ARGS = new Set(['atan2','min','max','pow','mod','clamp']);

/**
 * Evaluate one expression with native operator order and 256-character/32-depth limits.
 * Invalid syntax throws; the calling Display operation retains the target text.
 * @param {string} expression Raw expression.
 * @param {Record<string,number>} variables Numeric Display variables.
 * @returns {number} Java-like double result.
 */
export function evaluateDisplayExpression(expression,variables = {}) {
  if (expression.length > 256) throw new Error('Expression too long.');
  const input = expression.replace(/^[\u0000-\u0020]+|[\u0000-\u0020]+$/g,''); let pos = 0; let depth = 0;
  const skip = () => { while (pos < input.length && /[\t\n\v\f\r\u001c-\u0020\u1680\u2000-\u2006\u2008-\u200a\u2028\u2029\u205f\u3000]/.test(input[pos])) pos++; };
  const nested = fn => { if (++depth > 32) throw new Error('Expression too deeply nested.'); const value=fn(); depth--; return value; };
  function expr() {
    let result = term(); skip();
    while (input[pos] === '+' || input[pos] === '-') {
      const op = input[pos++]; const rhs = term(); result = op === '+' ? result+rhs : result-rhs; skip();
    }
    return result;
  }
  function term() {
    let result = power(); skip();
    while (input[pos] === '*' || input[pos] === '/' || input[pos] === '%') {
      const op = input[pos++]; const rhs = power();
      result = op === '*' ? result*rhs : rhs === 0 ? NaN : op === '/' ? result/rhs : result%rhs; skip();
    }
    return result;
  }
  function power() {
    const base = unary(); skip();
    if (input[pos] === '^') { pos++; return Math.pow(base,unary()); }
    return base;
  }
  function unary() { skip(); return input[pos] === '-' ? (pos++,-unary()) : primary(); }
  function primary() {
    skip(); const char = input[pos];
    if (char === '(') {
      return nested(() => { pos++; const value=expr(); skip(); if (input[pos++] !== ')') throw new Error('Missing closing parenthesis.'); return value; });
    }
    if (char === '.' || /[0-9]/.test(char ?? '')) {
      const start=pos; while (/[0-9.]/.test(input[pos] ?? '')) pos++;
      const literal=input.slice(start,pos);
      if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(literal)) throw new Error(`Invalid number: ${literal}`);
      return Number(literal);
    }
    if (/[A-Za-z_]/.test(char ?? '')) {
      const start=pos; while (/[A-Za-z0-9_]/.test(input[pos] ?? '')) pos++;
      const name=input.slice(start,pos).toLowerCase(); skip();
      if (input[pos] === '(') {
        pos++;
        return nested(() => {
          const first=expr(); skip(); let second=NaN;
          if (input[pos] === ',') { pos++; second=expr(); skip(); }
          if (input[pos++] !== ')') throw new Error(`Missing closing parenthesis for ${name}.`);
          if (!(name in FUNCTIONS)) throw new Error(`Unknown function: ${name}`);
          if (TWO_ARGS.has(name) && Number.isNaN(second)) throw new Error(`${name} requires two arguments.`);
          return FUNCTIONS[name](first,second,variables);
        });
      }
      if (name === 'pi') return Math.PI;
      if (name === 'e') return Math.E;
      if (Object.hasOwn(variables,name)) return variables[name];
      throw new Error(`Unknown variable: ${name}`);
    }
    throw new Error(pos >= input.length ? 'Unexpected end of expression.' : `Unexpected character: ${char}`);
  }
  const result=expr(); skip();
  if (pos !== input.length) throw new Error(`Unexpected character at position ${pos}.`);
  return result;
}
