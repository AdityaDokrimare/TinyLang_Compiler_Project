import { lex } from './lexer.js';
import { parse } from './parser.js';
import { analyze } from './sema.js';
import { codegen } from './codegen.js';

export function compileSource(source){
  const errors=[];
  let tokens=[]; let ast={}; let bytecode=[];
  try{ tokens = lex(source); } catch(e){ errors.push('Lex error: '+e.message); return { tokens, ast:{}, bytecode:[], errors }; }
  try{ ast = parse(tokens); } catch(e){ errors.push('Parse error: '+e.message); return { tokens, ast:{}, bytecode:[], errors }; }
  try{ analyze(ast); } catch(e){ errors.push('Semantic error: '+e.message); return { tokens, ast, bytecode:[], errors }; }
  bytecode = codegen(ast);
  return { tokens, ast, bytecode, errors };
}


