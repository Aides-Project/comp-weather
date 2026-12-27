import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import manifest from '../component/component.json' with {type:'json'}
import connector from '../component/connectors/forecast.json' with {type:'json'}
import en from '../component/locales/en.json' with {type:'json'}
import zh from '../component/locales/zh-Hans.json' with {type:'json'}

const source='https://open-meteo.com/'
const license='https://creativecommons.org/licenses/by/4.0/'
const skill=readFileSync(new URL('../component/skills/forecast/SKILL.md',import.meta.url),'utf8')

test('both setup paths explain who sends the location, eligibility and the separate choice',()=>{
  for(const entry of manifest.connectors) assert.equal(entry.description,en['connector.'+entry.id+'.description'])
  for(const lang of [en,zh]){
    const location=lang['connector.forecast.description']
    assert.match(location,/workspace host|工作区主机/)
    assert.match(location,/noncommercial|非商业/)
    assert.match(location,/Open-Meteo/)
    assert.match(lang['connector.apple.description'],/WeatherKit/)
    assert.match(lang['apple.access'],/never changes sources automatically|不会自动切换来源/)
    assert.match(lang['apple.error'],/separately|单独添加/)
    assert.match(lang['weather.error'],/rate limited|限流/)
    for(const key of ['longitude','temperature_unit']){
      const field=connector.configuration.properties[key]
      assert.match(field.description,/^@l10n:/)
      assert.ok(lang[field.description.slice(6)])
    }
    const unit=connector.configuration.properties.temperature_unit
    const hint=lang[unit.description.slice(6)]
    for(const option of unit.enum) assert.ok(hint.includes(option))
    assert.match(hint,/IP/)
    assert.match(hint,/separate approval|另行授权/)
  }
})

test('all Open-Meteo display paths credit adapted data and link to the source and licence',()=>{
  const [op]=connector.operations
  for(const text of [en['weather.credit'],zh['weather.credit'],op.description,skill]){
    assert.match(text,/adapted|整理自/i)
    assert.ok(text.includes(source))
    assert.ok(text.includes(license))
  }
  for(const entry of [...manifest.views,...manifest.widgets].filter(e=>e.requires.includes('connector:forecast'))){
    const page=JSON.parse(readFileSync(new URL('../component/'+entry.entry,import.meta.url),'utf8'))
    assert.deepEqual(page.dataSources,[{id:'forecast',operation:'forecast',input:{}}])
    assert.ok(page.layout.some(node=>node.type==='text'&&node.text==='@l10n:weather.credit'))
    assert.equal(page.refresh,undefined)
  }
  assert.match(skill,/Never substitute/)
  assert.match(op.name,/Open-Meteo/)
  assert.match(connector.automations[0].name,/Open-Meteo/)
  assert.deepEqual(op.availability,['view','widget','agent','automation'])
  assert.equal(op.execution.errors['429'],'limit')
})
