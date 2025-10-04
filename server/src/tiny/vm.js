export class VM{
  constructor(code){ this.code=code; this.ip=0; this.stack=[]; this.env={}; this.output=[]; }
  step(){ const ins=this.code[this.ip++]; const [op,...args]=ins; switch(op){
    case 'PUSH_INT': this.stack.push(Number(args[0])); break;
    case 'PUSH_BOOL': this.stack.push(Number(args[0])); break;
    case 'LOAD': this.stack.push(this.env[args[0]] ?? 0); break;
    case 'STORE': this.env[args[0]] = this.stack.pop(); break;
    case 'ADD': { const b=this.stack.pop(), a=this.stack.pop(); this.stack.push(a+b); } break;
    case 'SUB': { const b=this.stack.pop(), a=this.stack.pop(); this.stack.push(a-b); } break;
    case 'MUL': { const b=this.stack.pop(), a=this.stack.pop(); this.stack.push(a*b); } break;
    case 'DIV': { const b=this.stack.pop(), a=this.stack.pop(); this.stack.push(Math.trunc(a/b)); } break;
    case 'MOD': { const b=this.stack.pop(), a=this.stack.pop(); this.stack.push(a%b); } break;
    case 'NEG': { const a=this.stack.pop(); this.stack.push(-a); } break;
    case 'NOT': { const a=this.stack.pop(); this.stack.push(a===0?1:0); } break;
    case 'LT': { const b=this.stack.pop(), a=this.stack.pop(); this.stack.push(a<b?1:0); } break;
    case 'GT': { const b=this.stack.pop(), a=this.stack.pop(); this.stack.push(a>b?1:0); } break;
    case 'LE': { const b=this.stack.pop(), a=this.stack.pop(); this.stack.push(a<=b?1:0); } break;
    case 'GE': { const b=this.stack.pop(), a=this.stack.pop(); this.stack.push(a>=b?1:0); } break;
    case 'EQ': { const b=this.stack.pop(), a=this.stack.pop(); this.stack.push(a===b?1:0); } break;
    case 'NE': { const b=this.stack.pop(), a=this.stack.pop(); this.stack.push(a!==b?1:0); } break;
    case 'AND': { const b=this.stack.pop(), a=this.stack.pop(); this.stack.push((a!==0 && b!==0)?1:0); } break;
    case 'OR':  { const b=this.stack.pop(), a=this.stack.pop(); this.stack.push((a!==0 || b!==0)?1:0); } break;
    case 'JMP': this.ip = Number(args[0]); break;
    case 'JZ': { const t=Number(args[0]); const a=this.stack.pop(); if (a===0) this.ip=t; } break;
    case 'PRINT': { const a=this.stack.pop(); this.output.push(String(a)); } break;
    case 'HALT': return 'HALT';
    default: throw new Error('Unknown opcode '+op);
  } return op; }
  run(trace=false){ const log=[]; while(this.ip < this.code.length){ const op=this.code[this.ip][0]; if (op==='HALT'){ log.push({ ip:this.ip, op:'HALT', stack:[...this.stack], env:{...this.env} }); break; } const before={ ip:this.ip, op, stack:[...this.stack], env:{...this.env} }; const done=this.step(); const after={ ip:this.ip, opDone:done, stack:[...this.stack], env:{...this.env} }; if (trace) log.push({ before, after }); } return { output: this.output, trace: log }; }
}


