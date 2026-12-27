import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {cpSync, mkdtempSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {test} from 'node:test'
import view from '../component/views/weather.json' with {type:'json'}
import appleView from '../component/views/appleforecast.json' with {type:'json'}
import forecast from '../component/connectors/forecast.json' with {type:'json'}
import sample from './fixtures/preview.json' with {type:'json'}
import apple from './fixtures/apple.json' with {type:'json'}
import en from '../component/locales/en.json' with {type:'json'}
import zh from '../component/locales/zh-Hans.json' with {type:'json'}
import {validateCases} from './validate-cases.mjs'

test('the selected Open-Meteo result has labeled temperatures, local time and host cache metadata',()=>{
  const fields=['temp','unit','time','timeZone','low0','high0','low1','high1','low2','high2','fetchedAt','cacheState']
  assert.deepEqual(view.chat,[{mode:'summary',connector:'forecast',operation:'forecast',layout:'table',fields}])
  assert.deepEqual(appleView.chat,[{mode:'entry'}])
  const [op]=forecast.operations
  assert.equal(op.execution.fixed.timezone,'auto')
  assert.equal(op.execution.map.timeZone,'timezone')
  const columns=Object.assign({},...view.layout.flatMap(row=>row.children?.map(stat=>stat.columns)??[]))
  assert.equal(columns.fetchedAt.format,'dateTime')
  assert.equal(columns.fetchedAt.timeZone,'local')
  const credit=view.layout.find(node=>node.text==='@l10n:weather.credit')
  assert.deepEqual(credit,{type:'text',text:'@l10n:weather.credit'})
  for(const locale of [en,zh]) {
    const labels=fields.map(field=>locale[columns[field].label.slice(6)])
    assert.ok(labels.every(Boolean))
    assert.equal(new Set(labels).size,fields.length)
    for(const state of op.output.properties.cacheState.enum) assert.ok(locale['ui.cacheState.'+state])
    for(const page of [view,appleView]) {
      assert.ok(locale[page.emptyState.slice(6)])
      assert.ok(locale[page.errorState.slice(6)])
    }
    const attribution=locale[credit.text.slice(6)]
    for(const url of ['https://open-meteo.com/','https://creativecommons.org/licenses/by/4.0/'])
      assert.ok(attribution.includes(url))
  }
})

test('Agent reads stay on the authorized source and fail closed for missing or injected data',()=>{
  const base={connector:'forecast',operation:'forecast',caller:'agent',input:{},output:sample.forecast}
  const cases=[]
  for(const cacheState of ['live','cached','stale'])
    cases.push({...base,output:{...base.output,cacheState},expect:'accept'})
  for(const field of view.chat[0].fields) {
    const output={...base.output}
    delete output[field]
    cases.push({...base,output,expect:'deny'})
  }
  for(const output of [{},apple.forecast,...[
    {timeZone:''},{timeZone:'x'.repeat(65)},{expiresAt:'2020-01-01T00:00:00Z'},
    {latitude:1},{longitude:2},{credit:'untrusted'},{cacheState:'expired'}
  ].map(change=>({...base.output,...change}))]) cases.push({...base,output,expect:'deny'})
  for(const input of [{location:'Other'},{timeZone:'UTC'},{provider:'apple.weather'}])
    cases.push({...base,input,expect:'deny'})
  cases.push({...base,connector:'apple',output:apple.forecast,expect:'deny'})
  validateCases(cases)
})

test('the public validator rejects Apple result cards, extra fields and action injection',t=>{
  const dir=mkdtempSync(join(tmpdir(),'weather-cards-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const copy=join(dir,'component')
  cpSync('component',copy,{recursive:true})
  const cli=process.env.AIDES_COMPONENT_CLI || '.aides-tools/cli/index.mts'
  function check(page,name,success) {
    writeFileSync(join(copy,'views',name+'.json'),JSON.stringify(page))
    const run=spawnSync(process.execPath,[cli,'validate',copy,'--json'],{encoding:'utf8'})
    assert.equal(run.status===0,success,run.stderr||run.stdout)
  }
  check(view,'weather',true)
  const [card]=view.chat
  for(const patch of [{fields:['latitude']},{action:'refresh'},{url:'https://example.invalid/'}])
    check({...view,chat:[{...card,...patch}]},'weather',false)
  check(view,'weather',true)
  check({...appleView,chat:[{...card,connector:'apple',fields:['unit']}]},'appleforecast',false)
})
