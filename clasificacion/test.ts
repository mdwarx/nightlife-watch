import test from 'node:test';
import assert from 'node:assert/strict';
import {choices,parseAnswer} from './model.js';
for(const winner of choices){
  test(winner.value,()=>{
    const probabilities=choices.map(c=>({value:c.value,probability:c===winner ? 1-(choices.length-1)*.01 : .01}));
    const rows=parseAnswer({type:'choice',name:'department',choice:winner.value,probabilities});
    assert.equal(rows[0].value,winner.value);
    assert.equal(rows.length,choices.length);
  });
}
test('rejects missing data',()=>assert.throws(()=>parseAnswer({})));
import {estimatedCostUsd} from './cost.js';
test('prices uncached, cached and cache-write tokens once each',()=>{
  const cost = estimatedCostUsd({input_tokens:1000,input_tokens_details:{cached_tokens:300,cache_write_tokens:100}});
  assert.equal(cost,0.0000755);
});
test('incomplete usage remains unavailable',()=>assert.equal(estimatedCostUsd({}),null));
