// Run the numerical worker from a fresh standalone build. No browser or npm install.
'use strict'
const assert = require('node:assert/strict')
const { execFileSync } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '..')
const scratch = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'keepsakes-'))
let html
try {
  const fresh = path.join(scratch, 'index.html')
  execFileSync(process.execPath, ['build.cjs', fresh], {cwd: path.join(root, 'objects')})
  const built = fs.readFileSync(fresh)
  const published = fs.readFileSync(path.join(root, 'docs', 'index.html'))
  assert(built.equals(published), 'Rebuild docs with cd objects && node build.cjs ../docs/index.html')
  html = built.toString('utf8')
} finally {
  fs.rmSync(scratch, {recursive: true, force: true})
}
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1]
new Function(script) // Parse only. DOM and WebGL are outside this check.
const worker = JSON.parse(script.match(/^const workerCode=(.+);$/m)[1])
const boot = new Function('postMessage', 'let onmessage;\n' + worker + '\nreturn onmessage;')
const sequences = [
  [0,0,4,4,5,5,4,null,3,3,2,2,1,1,0,null],
  [0,1,2,0,0,1,2,0,2,3,4,null,2,3,4,null]
]
for (let item = 0; item < 3; item++) {
  const totals = []
  for (let hidden = 0; hidden < 2; hidden++) {
    let result, observed = false
    const send = boot(({data}) => {
      if (data?.obs) {
        observed = true
        assert.equal(data.obs.length, 868)
        for (const [i, trace] of data.obs.entries()) {
          if (i % 2 === 1) assert.equal(trace, null)
          else assert(trace?.length > 0)
        }
        assert(Number.isFinite(data.total) && data.total > 0)
        totals.push(data.total)
      }
      if (data?.ready) result = data
    })
    send({data: [item, hidden]})
    assert(observed && result)
    console.log({item, hidden, imageError: result.volErr, withheldError: result.err})
    assert.equal(result.choice, hidden)
    for (const error of [result.volErr, result.err]) {
      assert(Number.isFinite(error) && error >= 0 && error < 0.01, 'Relative error must be below 1%')
    }
    if (item === 2) assert.deepEqual(result.decoded, sequences[hidden])
  }
  assert.equal(totals.length, 2)
  assert(Math.abs(totals[0] / totals[1] - 1) < 0.001, 'Estimated totals differ by at least 0.1%')
}
