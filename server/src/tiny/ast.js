// AST node builders (plain objects)
export const Program = (statements)=>({ _: 'Program', statements });
export const Block = (statements)=>({ _: 'Block', statements });
export const VarDecl = (typ,name,init,slot=null)=>({ _: 'VarDecl', typ, name, init, slot });
export const Assign = (name, expr)=>({ _: 'Assign', name, expr });
export const If = (cond, thenB, elseB)=>({ _: 'If', cond, then: thenB, else: elseB });
export const While = (cond, body)=>({ _: 'While', cond, body });
export const Print = (expr)=>({ _: 'Print', expr });
export const Literal = (value, typ)=>({ _: 'Literal', value, typ });
export const Var = (name)=>({ _: 'Var', name });
export const BinOp = (op,left,right)=>({ _: 'BinOp', op, left, right });
export const UnOp = (op,expr)=>({ _: 'UnOp', op, expr });


