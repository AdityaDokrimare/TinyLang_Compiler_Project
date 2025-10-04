export function analyze(ast){
  class Scope{ constructor(parent=null){ this.parent=parent; this.table=new Map(); this.counter=0;} declare(name,typ){ if(this.table.has(name)) throw new Error(`Variable '${name}' already declared`); const slot=`${name}#${this.counter++}`; this.table.set(name,{typ,slot}); return slot;} lookup(name){ for(let s=this;s;s=s.parent){ if (s.table.has(name)) return s.table.get(name);} throw new Error(`Undeclared variable '${name}'`);} }
  let scope = new Scope();

  function visitStmt(s){
    switch(s._){
      case 'VarDecl':{
        if (!['int','bool'].includes(s.typ)) throw new Error('Unknown type');
        s.slot = scope.declare(s.name, s.typ).slot || s.name; // store slot if needed
        if (s.init){ const t=visitExpr(s.init); if (t!==s.typ) throw new Error(`Type mismatch in init of '${s.name}'`);} return; }
      case 'Assign':{
        const {typ} = scope.lookup(s.name); const t=visitExpr(s.expr); if (t!==typ) throw new Error(`Type mismatch in assignment to '${s.name}'`); return; }
      case 'If':{
        const t=visitExpr(s.cond); if (t!=='bool') throw new Error('If condition must be bool');
        withScope(()=> s.then.statements.forEach(visitStmt)); if (s.else) withScope(()=> s.else.statements.forEach(visitStmt)); return; }
      case 'While':{
        const t=visitExpr(s.cond); if (t!=='bool') throw new Error('While condition must be bool');
        withScope(()=> s.body.statements.forEach(visitStmt)); return; }
      case 'Print': visitExpr(s.expr); return;
      case 'Block': withScope(()=> s.statements.forEach(visitStmt)); return;
      default: throw new Error('Unknown statement '+s._);
    }
  }

  function withScope(fn){ const prev=scope; scope=new Scope(prev); fn(); scope=prev; }

  function visitExpr(e){
    switch(e._){
      case 'Literal': return e.typ;
      case 'Var': return scope.lookup(e.name).typ;
      case 'UnOp':{
        const t=visitExpr(e.expr); if (e.op==='!'){ if (t!=='bool') throw new Error('! expects bool'); return 'bool'; } if (e.op==='-'){ if (t!=='int') throw new Error('Unary - expects int'); return 'int'; } break; }
      case 'BinOp':{
        const lt=visitExpr(e.left), rt=visitExpr(e.right);
        if (['+','-','*','/','%','<','>','<=','>='].includes(e.op)){ if (lt!=='int'||rt!=='int') throw new Error(`Operator ${e.op} expects ints`); return ['<','>','<=','>='].includes(e.op)?'bool':'int'; }
        if (['==','!='].includes(e.op)){ if (lt!==rt) throw new Error('==/!= expects same types'); return 'bool'; }
        if (['&&','||'].includes(e.op)){ if (lt!=='bool'||rt!=='bool') throw new Error(`${e.op} expects bools`); return 'bool'; }
      }
    }
    throw new Error('Unknown expr '+e._);
  }

  if (ast._!=='Program') throw new Error('Expected Program');
  ast.statements.forEach(visitStmt);
}


