export function codegen(ast){
  const code=[]; const emit=(op,...args)=>{ code.push([op, ...args]); return code.length-1; };
  const patch=(idx,target)=>{ code[idx][1]=target; };

  function genStmt(s){
    switch(s._){
      case 'VarDecl':{
        if (s.init){ genExpr(s.init); emit('STORE', s.slot||s.name); }
        else { emit('PUSH_INT', s.typ==='int'?0:0); emit('STORE', s.slot||s.name); }
        break; }
      case 'Assign': genExpr(s.expr); emit('STORE', s.name); break;
      case 'If':{
        genExpr(s.cond); const jz=emit('JZ', -1); s.then.statements.forEach(genStmt); if (s.else){ const jmp=emit('JMP', -1); patch(jz, code.length); s.else.statements.forEach(genStmt); patch(jmp, code.length);} else { patch(jz, code.length); } break; }
      case 'While':{
        const start = code.length; genExpr(s.cond); const jz=emit('JZ', -1); s.body.statements.forEach(genStmt); emit('JMP', start); patch(jz, code.length); break; }
      case 'Print': genExpr(s.expr); emit('PRINT'); break;
      case 'Block': s.statements.forEach(genStmt); break;
      default: throw new Error('Unknown stmt '+s._);
    }
  }

  function genExpr(e){
    switch(e._){
      case 'Literal': if (e.typ==='int') emit('PUSH_INT', e.value); else emit('PUSH_BOOL', e.value?1:0); break;
      case 'Var': emit('LOAD', e.name); break;
      case 'UnOp': genExpr(e.expr); if (e.op==='!') emit('NOT'); else emit('NEG'); break;
      case 'BinOp':
        genExpr(e.left); genExpr(e.right);
        const map = { '+':'ADD','-':'SUB','*':'MUL','/':'DIV','%':'MOD','<':'LT','>':'GT','<=':'LE','>=':'GE','==':'EQ','!=':'NE','&&':'AND','||':'OR' };
        emit(map[e.op]); break;
      default: throw new Error('Unknown expr '+e._);
    }
  }

  ast.statements.forEach(genStmt);
  emit('HALT');
  return code;
}


