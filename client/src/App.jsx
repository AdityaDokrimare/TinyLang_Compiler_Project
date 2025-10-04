import React, { useState, useEffect } from 'react'

const samples = {
  'While loop': `let int n = 5;
let int res = 1;
while (n > 1) {
  res = res * n;
  n = n - 1;
}
print(res);`,
  'If/Else': `let int x = 10;
if (x > 5) {
  print(1);
} else {
  print(0);
}`,
  'Booleans': `let bool ok = true;
if (ok && false) { print(1); } else { print(0); }`,
  'Math': `print(2 + 3 * 4);`
}

export default function App(){
  const [code, setCode] = useState(samples['While loop'])
  const [tokens, setTokens] = useState([])
  const [ast, setAst] = useState({})
  const [bytecode, setBytecode] = useState([])
  const [errors, setErrors] = useState([])
  const [output, setOutput] = useState([])
  const [trace, setTrace] = useState([])

  const compile = async () => {
    setErrors([]); setOutput([]); setTrace([])
    const res = await fetch('/api/compile', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ source: code }) })
    const data = await res.json()
    setTokens(data.tokens||[])
    setAst(data.ast||{})
    setBytecode(data.bytecode||[])
    setErrors(data.errors||[])
    return data
  }

  const run = async () => {
    const compiled = await compile()
    if (compiled.errors && compiled.errors.length) return
    const res = await fetch('/api/run', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ bytecode: compiled.bytecode }) })
    const data = await res.json()
    setOutput(data.output||[])
    setTrace(Array.isArray(data.trace)? data.trace.slice(0, 200): [])
  }

  return (
    <div className="app">
      <header>
        <h1>🧩 TinyLang Playground (MERN)</h1>
        <button onClick={run}>Run ▶</button>
        <button onClick={compile}>Compile ⛏</button>
        <select onChange={(e)=> setCode(samples[e.target.value])}>
          {Object.keys(samples).map(k=> <option key={k}>{k}</option>)}
        </select>
      </header>
      <main>
        <section className="left">
          <textarea id="editor" value={code} onChange={e=> setCode(e.target.value)} spellCheck={false} />
        </section>
        <section className="right">
          <div className="panel"><h3>Tokens</h3><pre>{JSON.stringify(tokens, null, 2)}</pre></div>
          <div className="panel"><h3>AST</h3><pre>{JSON.stringify(ast, null, 2)}</pre></div>
          <div className="panel"><h3>Bytecode</h3><pre>{JSON.stringify(bytecode, null, 2)}</pre></div>
          <div className="panel"><h3>Output</h3><pre>{(errors.length ? errors : output).join('\n') || '—'}</pre></div>
          <div className="panel"><h3>Trace</h3><pre>{JSON.stringify(trace, null, 2)}</pre></div>
        </section>
      </main>
      <div className="footer">TinyLang © {new Date().getFullYear()} • MERN stack demo</div>
    </div>
  )
}
