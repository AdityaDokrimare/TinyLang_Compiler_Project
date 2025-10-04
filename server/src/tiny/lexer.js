// const KEYWORDS = new Set(['let','int','bool','true','false','if','else','while','print']);

// export function lex(input){
//   const tokens=[]; let i=0, line=1, col=1;
//   const peek = () => (i < input.length ? input[i] : '\0');
//   const adv  = () => {
//     const ch = peek();
//     i++;
//     if (ch === '\n') { line++; col = 1; } else { col++; }
//     return ch;
//   };

const KEYWORDS = new Set(['let','int','bool','true','false','if','else','while','print']);

export function lex(input){
  const tokens=[]; let i=0, line=1, col=1;
  const peek = () => (i < input.length ? input[i] : '\0');
  const adv  = () => {
    const ch = peek();
    i++;
    if (ch === '\n') { line++; col = 1; } else { col++; }
    return ch;
  };

  const isAlpha = c => /[a-zA-Z_]/.test(c);
  const isAlnum = c => /[a-zA-Z0-9_]/.test(c);
  const isDigit = c => /[0-9]/.test(c);
  const push    = (kind, value = null) => tokens.push({ kind, value, line, col });

  const skip = () => {
    while (true) {
      const ch = peek();
      if (/\s/.test(ch)) { adv(); continue; }
      if (ch === '/' && input[i+1] === '/') { while (peek() !== '\n' && peek() !== '\0') adv(); continue; }
      break;
    }
  };

  while (true) {
    skip();
    const ch = peek();
    if (ch === '\0') { push('EOF'); break; }

    if (isAlpha(ch)) {
      const startCol = col; let s = '';
      while (isAlnum(peek())) s += adv();
      const kind = KEYWORDS.has(s) ? s.toUpperCase() : 'IDENT';
      tokens.push({ kind, value: s, line, col: startCol });
      continue;
    }

    if (isDigit(ch)) {
      const startCol = col; let s = '';
      while (isDigit(peek())) s += adv();
      tokens.push({ kind: 'NUMBER', value: s, line, col: startCol });
      continue;
    }

    const two = ch + (input[i+1] || '\0');
    if (['<=','>=','==','!=','&&','||'].includes(two)) {
      const startCol = col; adv(); adv();
      tokens.push({ kind: two, value: two, line, col: startCol });
      continue;
    }

    const singles = ['+','-','*','/','%','(',')','{','}',';','=','<','>','!'];
    if (singles.includes(ch)) {
      const startCol = col; adv();
      tokens.push({ kind: ch, value: ch, line, col: startCol });
      continue;
    }

    throw new Error(`Unexpected '${ch}' at ${line}:${col}`);
  }

  return tokens;
}

