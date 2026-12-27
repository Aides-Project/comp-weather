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

test('weather previews show source-specific examples with units at all three sizes in both languages', async () => {
  for(const entry of manifest.widgets) {
    const {default:page}=await import('../component/'+entry.entry,{with:{type:'json'}})
    assert.equal(page.size,'medium')
    const {version,variants,sample}=page.widgetPresentation
    assert.equal(version,1)
    assert.deepEqual(variants,{small:{maxRows:1},medium:{maxRows:3},large:{maxRows:6}})
    for(const locale of [en,zh]) {
      const rows=sample.rows.map(row=>{
        assert.deepEqual(Object.keys(row).sort(),['title','value'])
        for(const key of Object.values(row)) {
          assert.ok(key.startsWith('@l10n:widget.'+entry.id+'.sample.'))
          assert.ok(locale[key.slice(6)]?.trim())
        }
        return locale[row.value.slice(6)]
      })
      assert.equal(rows.length,4)
      assert.match(rows[0],/^\d+ °[CF]$/)
      if(entry.id==='current') {
        assert.match(rows[1],/ (mm|毫米)$/)
        assert.match(rows[2],/^\d\d:\d\d$/)
        assert.equal(rows[3],locale['ui.cacheState.cached'])
      } else {
        assert.equal(entry.id,'applecurrent')
        assert.match(rows[1],/ °[CF]$/)
        assert.match(rows[2],/%$/)
        assert.match(rows[3],/ (km\/h|千米\/时)$/)
      }
    }
  }
})
