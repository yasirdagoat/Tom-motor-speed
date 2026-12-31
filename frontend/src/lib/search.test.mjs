import test from 'node:test';
import assert from 'node:assert/strict';
import {searchWorkshop, getFaq} from './search.mjs';

const services = ['tune','diagnosis','emisi','ecu'].map(id => ({id,name:id}));
const faq = getFaq('id',{contact:{hoursDetail:'WIB'}});
test('plain language matches one diagnosis and does not treat input as regex',()=>{
  for (const q of ['  MESIN brebet ', 'check engine', 'engine misfire'])
    assert.deepEqual(searchWorkshop(q, services, faq).map(r=>r.id), ['diagnosis']);
  for (const q of ['   ','xyz987','.*']) assert.deepEqual(searchWorkshop(q,services,faq),[]);
});
test('localized FAQ answers',()=>{
  assert.equal(searchWorkshop('minggu tutup',services,faq)[0].id,'hours');
  assert.equal(searchWorkshop('closed sundays',services,getFaq('en',{contact:{hoursDetail:'WIB'}}))[0].id,'hours');
});
