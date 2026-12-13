/**
 * @fileoverview Display editing grammar, from StarMade-Open e5a3b49:
 * SendableSegmentController.DisplayReplace and ExpressionEvaluator.
 * Recognition is separate from simulation capability and never evaluates input.
 */
'use strict';

const definitions=[
 ['[ADD]','[ADD]text','Append text to the target'],['[DEL]','[DEL]1','Delete UTF-16 characters from the target'],
 ['[REPLACEFIRST]','[REPLACEFIRST]old[WITH]new','Replace the first Java pattern match'],
 ['[REPLACEALL]','[REPLACEALL]old[WITH]new','Replace all Java pattern matches'],
 ['[=]','[=]x + 1','Arithmetic using the current target value x'],
 ['[set:]','[set:name=value]','Define an entity Display variable'],['[unset:]','[unset:name]','Remove an entity Display variable'],
 ['[WITH]','[WITH]new','Separate replacement pattern and replacement'],
];
/** Source-backed command snippets; these are suggestions, never persisted automatically. */
export const DISPLAY_COMMANDS=Object.freeze(definitions.map(([label,insert,detail])=>Object.freeze({label,insert,detail,kind:'command'})));
/** Native function names and their effective arity; trig functions use degrees. */
export const DISPLAY_FUNCTIONS=Object.freeze(['sin','cos','tan','asin','acos','atan','atan2','abs','round','floor','ceil','sqrt','min','max','pow','mod','clamp']);
const two=new Set(['atan2','min','max','pow','mod','clamp']);
const names=new Set(DISPLAY_FUNCTIONS);
const identifier=/^[A-Za-z_][A-Za-z0-9_]*$/;
const space=char=>/[\t\n\v\f\r\u001c-\u0020\u1680\u2000-\u2006\u2008-\u200a\u2028\u2029\u205f\u3000]/.test(char);
const trim=value=>value.replace(/^[\u0000-\u0020]+|[\u0000-\u0020]+$/g,'');

/** @param {string} raw Saved raw text. @returns {string[]} Locally declared variable names. */
export function displayVariables(raw){return [...new Set([...raw.matchAll(/\[set:([^\[\]=]+)=[^\[\]]*\]/gi)].map(match=>match[1].trim()).filter(name=>identifier.test(name)))];}

/** Validate structure only: numeric results and unknown runtime variable values are not evaluated. */
function expressionDiagnostics(expression,variables,base){
 const diagnostics=[];let pos=0,depth=0;
 const issue=(message,start=Math.min(pos,expression.length-1),end=start+1)=>{
  throw Object.assign(new Error(message),{from:expression?base+start:0,to:expression?base+end:3});
 };
 function closing(open,message){
  if(expression[pos]!==')')issue(message,pos===expression.length?open:pos);
  pos++;
 }
 const skip=()=>{while(pos<expression.length&&space(expression[pos]))pos++;};
 const nested=fn=>{if(++depth>32)issue('Expression nesting exceeds 32 levels.');fn();depth--;};
 function expr(){term();skip();while(expression[pos]==='+'||expression[pos]==='-'){pos++;term();skip();}}
 function term(){power();skip();while(expression[pos]==='*'||expression[pos]==='/'||expression[pos]==='%'){pos++;power();skip();}}
 function power(){unary();skip();if(expression[pos]==='^'){pos++;unary();}}
 function unary(){skip();if(expression[pos]==='-'){pos++;unary();}else primary();}
 function primary(){
  skip();const char=expression[pos];
  if(char==='('){const open=pos++;nested(expr);skip();closing(open,'Missing closing parenthesis.');return;}
  if(char==='.'||/[0-9]/.test(char??'')){
   const start=pos;while(/[0-9.]/.test(expression[pos]??''))pos++;if(!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(expression.slice(start,pos)))issue('Invalid decimal number.',start,pos);return;
  }
  if(/[A-Za-z_]/.test(char??'')){
   const start=pos;while(/[A-Za-z0-9_]/.test(expression[pos]??''))pos++;const name=expression.slice(start,pos).toLowerCase();skip();
   if(expression[pos]==='('){
    const open=pos++;let count=1;nested(()=>{expr();skip();if(expression[pos]===','){count++;pos++;expr();skip();}closing(open,'Missing closing parenthesis or too many arguments.');});
    if(!names.has(name))issue(`Unknown function: ${name}.`,start,start+name.length);if(two.has(name)&&count!==2)issue(`${name} requires two arguments.`,start,start+name.length);
   }else if(!['pi','e','x'].includes(name)&&!variables.includes(name))diagnostics.push({severity:'warning',scope:'context',code:'W_VARIABLE',from:base+start,to:base+start+name.length,message:`Variable ${name} must be defined and numeric at execution time.`});
   return;
  }
  issue(pos>=expression.length?'Incomplete expression.':`Unexpected expression character: ${char}.`);
 }
 try{if(expression.length>256)issue('Expression exceeds 256 characters.',256,expression.length);expr();skip();if(pos!==expression.length)issue(`Unexpected expression character: ${expression[pos]}.`);}
 catch(error){diagnostics.push({severity:'error',scope:'syntax',code:'E_EXPRESSION',from:error.from,to:error.to,message:error.message});}
 return diagnostics;
}

/**
 * @param {string} raw Raw Display source, preserved verbatim.
 * @param {string[]} [variables=[]] Known variable names; values are never evaluated.
 * @returns {{tokens:Array<{kind:string,text:string}>,diagnostics:Array<{severity:string,scope:string,code:string,message:string,from:number,to:number}>,variables:string[]}} Recognition and advisory diagnostics.
 */
export function analyzeDisplayText(raw,variables=[]){
 const local=displayVariables(raw),known=[...new Set([...variables,...local])],diagnostics=[],tokens=[];
 const prefix=/^\[(ADD|DEL|REPLACEFIRST|REPLACEALL|=)\]/i.exec(raw);
 const add=(severity,scope,code,message,from=0,to=raw.length)=>diagnostics.push({severity,scope,code,message,from,to});
 if(prefix?.[1]==='='){
  tokens.push({kind:'command',text:prefix[0]});const expression=raw.slice(3);
  for(const match of expression.matchAll(/[A-Za-z_][A-Za-z0-9_]*|[0-9.]+|[+*/%^(),-]|\s+|[^\s]/g)){
   const value=match[0],kind=identifier.test(value)?names.has(value.toLowerCase())?'function':'variable':/^[0-9.]+$/.test(value)?'number':/^[+*/%^(),-]$/.test(value)?'operator':'text';tokens.push({kind,text:value});
  }
  if(/[^\x00-\x7f]/.test(expression))add('warning','simulation','W_UNICODE','Non-ASCII expression identifiers or digits require native validation; the simulator supports an ASCII subset.');
  else diagnostics.push(...expressionDiagnostics(trim(expression),known,3+expression.indexOf(trim(expression))));
 }else{
  let cursor=0;for(const match of raw.matchAll(/\[[^\[\]\n]*\]/g)){
   if(match.index>cursor)tokens.push({kind:'text',text:raw.slice(cursor,match.index)});
   const value=match[0],recognized=match.index===0&&prefix||/^\[(set:|unset:)/i.test(value)||/^\[with\]$/i.test(value)&&/^\[replace(first|all)\]/i.test(raw);
   tokens.push({kind:recognized?'command':'text',text:value});cursor=match.index+value.length;
   if(/^\[set:/i.test(value)&&!/^\[set:[^=\]]+=[^\]]*\]$/i.test(value))add('warning','syntax','W_SET','Use [set:name=value]; an empty or missing name is ignored by StarMade.',match.index,cursor);
   if(/^\[unset:\s*\]$/i.test(value))add('warning','syntax','W_UNSET','Use [unset:name] to name the variable to remove.',match.index,cursor);
  }
  if(cursor<raw.length)tokens.push({kind:'text',text:raw.slice(cursor)});
  if(prefix?.[1].toUpperCase()==='DEL'){
   const value=trim(raw.slice(5)),start=value?raw.indexOf(value,5):0;
   if(/[^\x00-\x7f]/.test(value))add('warning','simulation','W_DEL_UNICODE','Non-ASCII integer digits require native validation; this simulator accepts ASCII digits.');
   else if(!/^[+-]?\d+$/.test(value)||Number(value)<-2147483648||Number(value)>2147483647)add('error','syntax','E_DEL','[DEL] expects a signed 32-bit integer.',start,value?start+value.length:5);
   else if(Number(value)<0)add('warning','context','W_DEL_BOUNDS','A negative deletion count can fail native substring bounds; the target text determines the result.');
  }
  if(/^\[replace(first|all)\]/i.test(raw)){
   const parts=trim(raw.slice(prefix[0].length)).split(/\[with\]/i);while(parts.length&&parts.at(-1)==='')parts.pop();
   if(parts.length<2)add('error','syntax','E_REPLACE','Replacement requires a pattern followed by [WITH] and replacement text.',0,prefix[0].length);
   else if(!parts[0]||/[\\.^$|?*+()[\]{}\uD800-\uDFFF]/.test(parts[0])||/[$\\]/.test(parts[1]))add('warning','simulation','W_REGEX','Java regex and capture replacement are not validated here and are outside the simulator’s literal replacement subset.');
  }
 }
 if(/^\[(?:ADD|DEL|REPLACEFIRST|REPLACEALL|WITH|=)$/i.test(raw))add('warning','syntax','W_INCOMPLETE','Complete the command with a closing ].');
 return {tokens,diagnostics,variables:known};
}

/**
 * @param {string} raw Raw editor contents.
 * @param {number} cursor UTF-16 caret position.
 * @param {string[]} [variables=[]] Available entity variables.
 * @returns {Array<{label:string,insert:string,detail:string,kind:string,from:number,to:number}>} Prefix-filtered, contextual suggestions.
 */
export function completeDisplayText(raw,cursor,variables=[]){
 const before=raw.slice(0,cursor),known=[...new Set([...variables,...displayVariables(raw)])].filter(name=>identifier.test(name));
 const bracket=/\[([^\[\]\n]*)$/.exec(before);
 if(bracket){
  const value=bracket[1],lower=value.toLowerCase(),from=cursor-bracket[0].length;
  if(/^unset:/i.test(value))return known.filter(name=>name.toLowerCase().startsWith(lower.slice(6))).map(name=>({label:name,insert:`[unset:${name}]`,detail:'Remove Display variable',kind:'variable',from,to:cursor}));
  return DISPLAY_COMMANDS.filter(item=>item.label.toLowerCase().startsWith('['+lower)&&((from===0&&item.label!=='[WITH]')||item.label==='[set:]'||item.label==='[unset:]'||item.label==='[WITH]'&&/^\[replace(first|all)\]/i.test(raw))).map(item=>({...item,from,to:cursor}));
 }
 if(raw.startsWith('[=]')&&cursor>=3){
  const word=/[A-Za-z_][A-Za-z0-9_]*$/.exec(before),prefix=word?.[0].toLowerCase()??'',from=cursor-prefix.length;
  const functions=DISPLAY_FUNCTIONS.map(name=>({label:name,insert:`${name}(${two.has(name)?'0, 1':'0'})`,detail:name==='clamp'?'clamp(min, max), using current target x':'Numeric function; angles in degrees',kind:'function'}));
  const values=[...new Set(['x','pi','e',...known])].map(name=>({label:name,insert:name,detail:name==='x'?'Current target Display numeric value':'Constant or Display variable',kind:'variable'}));
  return [...functions,...values].filter(item=>item.label.toLowerCase().startsWith(prefix)).map(item=>({...item,from,to:cursor}));
 }
 if(cursor===0)return DISPLAY_COMMANDS.filter(item=>item.label!=='[WITH]').map(item=>({...item,from:0,to:0}));
 return [];
}
