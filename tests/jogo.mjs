import assert from 'node:assert/strict'
import {rolar,ganhos} from '../src/regras/jogo.ts'
const r=rolar(['1d6','1d8','1d4'],-1,2,()=>0)
assert.equal(r.total,2)
assert.equal(r.critico,true)
assert.match(r.resultado,/Sucesso/)
assert.equal(rolar(['2d6','2d8'],0,undefined,()=>0).critico,false)
assert.equal(rolar(['2d6','2d8'],0,undefined,()=>.999).total,28)
assert.deepEqual(ganhos(12),{ph:11,atributos:3,pericias:3,estamina:4})
