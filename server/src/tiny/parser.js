import { Program, Block, VarDecl, Assign, If, While, Print, Literal, Var, BinOp, UnOp } from './ast.js';

export function parse(tokens){
  let i=0; const peek=()=> tokens[i];
  const match=(k)=>{ if (peek().kind===k) { return tokens[i++]; } throw new Error(`Expected ${k} but got ${peek().kind}`); };
  const accept=(k)=>{ if (peek().kind===k) { i++; return true; } return false; };

  function parseProgram(){
    const stmts=[]; while(peek().kind!=='EOF') stmts.push(parseStmt()); return Program(stmts);
  }
  function parseBlock(){ match('{'); const stmts=[]; while(peek().kind!=='}') stmts.push(parseStmt()); match('}'); return Block(stmts); }

  function parseStmt(){
    const k = peek().kind;
    if (k==='LET'){
      match('LET'); const t=peek().kind; if (t!=='INT' && t!=='BOOL') throw new Error('Expected type int/bool after let'); const typ = t==='INT'?'int':'bool'; i++;
      const name = match('IDENT').value; let init=null; if (accept('=')) init=parseExpr(); match(';'); return VarDecl(typ,name,init);
    }
    if (k==='IF'){
      match('IF'); match('('); const cond=parseExpr(); match(')'); const thenB=parseBlock(); let elseB=null; if (accept('ELSE')) elseB=parseBlock(); return If(cond, thenB, elseB);
    }
    if (k==='WHILE'){
      match('WHILE'); match('('); const cond=parseExpr(); match(')'); const body=parseBlock(); return While(cond, body);
    }
    if (k==='PRINT'){
      match('PRINT'); match('('); const e=parseExpr(); match(')'); match(';'); return Print(e);
    }
    if (k==='{') return parseBlock();
    if (k==='IDENT'){
      const name = match('IDENT').value; match('='); const e=parseExpr(); match(';'); return Assign(name,e);
    }
    throw new Error(`Unexpected token ${k} in statement`);
  }

  function parseExpr(){ return parseOr(); }
  function parseOr(){ let left=parseAnd(); while(accept('||')){ const right=parseAnd(); left=BinOp('||',left,right);} return left; }
  function parseAnd(){ let left=parseEq(); while(accept('&&')){ const right=parseEq(); left=BinOp('&&',left,right);} return left; }
  function parseEq(){ let left=parseRel(); while(true){ if(accept('==')){ const r=parseRel(); left=BinOp('==',left,r);} else if(accept('!=')){ const r=parseRel(); left=BinOp('!=',left,r);} else break;} return left; }
  function parseRel(){ let left=parseAdd(); while(true){ if(accept('<')){ const r=parseAdd(); left=BinOp('<',left,r);} else if(accept('<=')){ const r=parseAdd(); left=BinOp('<=',left,r);} else if(accept('>')){ const r=parseAdd(); left=BinOp('>',left,r);} else if(accept('>=')){ const r=parseAdd(); left=BinOp('>=',left,r);} else break;} return left; }
  function parseAdd(){ let left=parseMul(); while(true){ if(accept('+')){ const r=parseMul(); left=BinOp('+',left,r);} else if(accept('-')){ const r=parseMul(); left=BinOp('-',left,r);} else break;} return left; }
  function parseMul(){ let left=parseUnary(); while(true){ if(accept('*')){ const r=parseUnary(); left=BinOp('*',left,r);} else if(accept('/')){ const r=parseUnary(); left=BinOp('/',left,r);} else if(accept('%')){ const r=parseUnary(); left=BinOp('%',left,r);} else break;} return left; }
  function parseUnary(){ if(accept('!')) return UnOp('!', parseUnary()); if(accept('-')) return UnOp('-', parseUnary()); return parsePrimary(); }
  function parsePrimary(){ const k=peek().kind; if (k==='NUMBER'){ const v=parseInt(match('NUMBER').value); return Literal(v,'int'); } if (k==='TRUE'){ i++; return Literal(true,'bool'); } if (k==='FALSE'){ i++; return Literal(false,'bool'); } if (k==='IDENT'){ const name=match('IDENT').value; return Var(name);} if (k==='('){ match('('); const e=parseExpr(); match(')'); return e;} throw new Error(`Unexpected ${k} in expression`); }

  return parseProgram();
}


