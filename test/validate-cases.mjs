import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {mkdtempSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

export function validateCases(cases) {
  const dir=mkdtempSync(join(tmpdir(),'weather-schema-'))
  try {
    const path=join(dir,'contracts.json')
    writeFileSync(path,JSON.stringify(cases))
    const cli=process.env.AIDES_COMPONENT_CLI || '.aides-tools/cli/index.mts'
    const result=spawnSync(process.execPath,[cli,'test','component',path,'--json'],{encoding:'utf8'})
    assert.equal(result.status,0,result.stderr || result.stdout)
    assert.equal(JSON.parse(result.stdout).cases,cases.length)
  } finally {
    rmSync(dir,{recursive:true,force:true})
  }
}
