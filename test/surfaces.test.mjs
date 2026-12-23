import assert from 'node:assert/strict'
import {test} from 'node:test'
import manifest from '../component/component.json' with {type:'json'}
import view from '../component/views/appleforecast.json' with {type:'json'}
import widget from '../component/widgets/applecurrent.json' with {type:'json'}
import en from '../component/locales/en.json' with {type:'json'}
import zh from '../component/locales/zh-Hans.json' with {type:'json'}

test('Apple pages cannot use a fallback source, poll, or render raw fields without the native attribution gate', () => {
  for(const [kind,id,page] of [['view','appleforecast',view],['widget','applecurrent',widget]]) {
    const entries=manifest[kind+'s']
    assert.deepEqual(entries[0].requires,['connector:forecast'])
    assert.deepEqual(entries[1].requires,['connector:apple'])
    assert.equal(entries[1].entry,kind+'s/'+id+'.json')
    assert.equal(page.presentationVersion,4)
    assert.deepEqual(page.dataSources,[{id:'forecast',operation:'forecast',input:{}}])
    assert.deepEqual(page.actions,[])
    assert.equal(page.refresh,undefined)
    assert.deepEqual(page.layout,[
      {type:'binding',title:'@l10n:apple.location'},
      {type:'text',text:'@l10n:apple.access'}
    ])
    for(const [,key] of JSON.stringify(page).matchAll(/"@l10n:([^"]+)"/g)) assert.ok(en[key]&&zh[key])
  }
  assert.equal(widget.target,'appleforecast')
})

test('both languages distinguish sources, hazards, missing data and all WeatherKit conditions', () => {
  const conditions='blizzard blowingDust blowingSnow breezy clear cloudy drizzle flurries foggy freezingDrizzle freezingRain frigid hail haze heavyRain heavySnow hot hurricane isolatedThunderstorms mostlyClear mostlyCloudy partlyCloudy rain scatteredThunderstorms sleet smoky snow strongStorms sunFlurries sunShowers thunderstorms tropicalStorm windy wintryMix'
  const labels='now hourly daily rainRate chance feels humidity wind visibility uv sunrise sunset updated cached missing noAlerts alertsUnsupported alertsUnavailable noForecast details legal fresh alertTitle direction expires checked temp low high'
  assert.deepEqual(Object.keys(en).sort(),Object.keys(zh).sort())
  for(const locale of [en,zh]) {
    for (const key of conditions.split(' ')) assert.ok(locale['ui.weather.condition.'+key])
    for (const key of labels.split(' ')) assert.ok(locale['ui.weather.'+key])
    assert.equal(new Set(['noAlerts','alertsUnsupported','alertsUnavailable'].map(k=>locale['ui.weather.'+k])).size,3)
    for(const key of ['connector.forecast.name','view.weather.name','widget.current.name','skill.forecast.name','weather.noAlerts'])
      assert.match(locale[key],/Open-Meteo/)
    for(const key of ['connector.apple.name','view.appleforecast.name','widget.applecurrent.name','apple.error'])
      assert.match(locale[key],/Apple/)
  }
})
