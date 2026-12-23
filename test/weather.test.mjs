import {test} from 'node:test'
import assert from 'node:assert/strict'
import connector from '../component/connector/forecast.json' with {type:'json'}
import view from '../component/views/weather.json' with {type:'json'}
import widget from '../component/widgets/current.json' with {type:'json'}
import sample from './fixtures/preview.json' with {type:'json'}
import en from '../component/locales/en.json' with {type:'json'}
import zh from '../component/locales/zh-Hans.json' with {type:'json'}
test('three days and the current observation use only published forecast fields',()=>{
  const {execution} = connector.operations[0]
  const data={current:{temperature_2m:18.2,wind_speed_10m:12.5,precipitation:0,time:'2026-06-05T12:15'},
    current_units:{temperature_2m:'°C'},daily:{temperature_2m_min:[9,10,11],temperature_2m_max:[22,23,24],
      time:['2026-06-05','2026-06-06','2026-06-07']}}
  for(const [key,path] of Object.entries(execution.map))
    assert.equal(path.split('.').reduce((v,k)=>v[k],data),sample.forecast[key])
  assert.equal(execution.errors['429'],'limit')
  assert.equal(execution.errors['503'],'unavailable')
})
test('both surfaces show source, attribution, stale status and update time',()=>{
  for(const page of [view,widget]){
    const content=JSON.stringify(page)
    for(const k of ['fetchedAt','cacheState','weather.credit','weather.legend','weather.noAlerts']) assert.ok(content.includes(k))
    for(const [,key] of content.matchAll(/"@l10n:([^"]+)"/g)) assert.ok(en[key]&&zh[key])
  }
})
