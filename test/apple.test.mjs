import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {mkdtempSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {test} from 'node:test'
import manifest from '../component/component.json' with {type:'json'}
import connector from '../component/connector/apple.json' with {type:'json'}
import sample from './fixtures/apple.json' with {type:'json'}
import fixtures from './fixtures/contracts-apple.json' with {type:'json'}

test('only the native View and Widget can read the selected Apple Weather location', () => {
  assert.equal(manifest.minAidesVersion,'0.8.1')
  assert.deepEqual(manifest.skills[0].requires,['connector:forecast'])
  assert.deepEqual(Object.keys(connector).sort(),['operations','resources'])
  assert.deepEqual(connector.resources,[{id:'apple',type:'resource'}])
  assert.equal(connector.operations.length,1)
  const [op]=connector.operations
  assert.deepEqual(op.resources,['apple'])
  assert.deepEqual(op.effects,['read','outbound'])
  assert.deepEqual(op.availability,['view','widget'])
  assert.deepEqual(op.input,{type:'object',properties:{},additionalProperties:false})
  assert.deepEqual(op.execution,{
    adapter:'host',capability:'apple',version:1,profile:{id:'apple.weather'},action:'read'
  })
  assert.deepEqual(fixtures[0].output,sample.forecast)
})

test('the repeated local hour and cache expiry identify distinct instants', () => {
  const {hourly,fetchedAt,expiresAt}=sample.forecast
  assert.equal(Date.parse(hourly[1].time)-Date.parse(hourly[0].time),3600000)
  assert.equal(Date.parse(expiresAt)-Date.parse(fetchedAt),300000)
})

test('the public validator checks attribution, unabridged alert fields and projection limits', () => {
  const cases=[]
  function check(expect,modify){
    const output=structuredClone(sample.forecast)
    modify(output)
    cases.push({connector:'apple',operation:'forecast',caller:'widget',input:{},output,expect})
  }
  for (const status of ['available','temporarilyUnavailable','unsupported','unknown']) {
    check('accept',r=>Object.assign(r,{alertAvailability:status,alerts:[],hourly:[],daily:[]}))
  }
  check('accept',r=>{
    r.cacheState='cached'
    r.unit='°F'
    delete r.daily[0].sunrise
    delete r.daily[0].sunset
    delete r.alerts[0].region
  })
  for (const field of Object.keys(sample.forecast)) check('deny',r=>delete r[field])
  for (const field of Object.keys(sample.forecast.attribution)) check('deny',r=>delete r.attribution[field])
  for (const field of ['source','summary','detailsURL','severity']) {
    check('deny',r=>delete r.alerts[0][field])
    check('deny',r=>r.alerts[0][field]='')
  }
  for(const [key,value] of Object.entries({
    provider:'open-meteo',cacheState:'stale',timeZone:'',expiresAt:'invalid',
    latitude:20,location:'private',unit:'K',rainRate:-1,humidity:101,chance:0
  })) check('deny',r=>r[key]=value)
  check('deny',r=>r.hourly[0].chance=101)
  check('deny',r=>r.daily[0].chance=-1)
  for (const [field,count] of [['hourly',24],['daily',10],['alerts',64]]) {
    check('accept',r=>r[field]=Array(count).fill(r[field][0]))
    check('deny',r=>r[field]=Array(count+1).fill(r[field][0]))
  }
  const dir=mkdtempSync(join(tmpdir(),'weather-schema-'))
  try {
    const path=join(dir,'contracts.json')
    writeFileSync(path,JSON.stringify(cases))
    const cli=process.env.AIDES_COMPONENT_CLI || '.aides-tools/cli/index.mts'
    const result=spawnSync(process.execPath,[cli,'test','component',path,'--json'],{encoding:'utf8'})
    assert.equal(result.status,0,result.stderr)
    assert.equal(JSON.parse(result.stdout).cases,cases.length)
  } finally {
    rmSync(dir,{recursive:true,force:true})
  }
})
