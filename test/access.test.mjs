import {test} from 'node:test'
import assert from 'node:assert/strict'
import connector from '../component/connectors/forecast.json' with {type:'json'}
import fixtures from './fixtures/contracts.json' with {type:'json'}
test('parameters come exclusively from the selected location and service constants',()=>{
  const [op] = connector.operations
  assert.equal(op.execution.url,'https://api.open-meteo.com/v1/forecast')
  assert.equal(op.execution.method,'GET')
  assert.deepEqual(op.effects,['read','outbound'])
  assert.equal(op.execution.refresh,true)
  assert.ok(op.execution.retries<=2)
  assert.equal(op.input.additionalProperties,false)
  assert.deepEqual(op.input.properties,{})
  assert.deepEqual(op.execution.bind,connector.configuration.required)
  assert.equal(connector.configuration.properties.longitude.maximum,180)
  assert.deepEqual(connector.configuration.properties.temperature_unit.enum,['celsius','fahrenheit'])
  assert.ok(fixtures.filter(f=>f.input.latitude!=null || f.caller==='script').every(f=>f.expect==='deny'))
})
