import test from 'node:test';
import assert from 'node:assert/strict';
import {slots,bookingLink} from './booking.mjs';

test('reject past, Sunday and Saturday closing times in WIB',()=>{
  assert.deepEqual(slots('2027-01-03','2027-01-01 08:00:00'),[]);
  assert.ok(!slots('2027-01-02','2027-01-01 08:00:00').includes('15:00'));
  assert.ok(!slots('2027-01-04','2027-01-04 10:00:00').includes('10:00'));
});
test('encode the exact reviewed message once and reject missing destinations',()=>{
  const text = '[TEST] & +\nTS-20270104-001';
  const link = new URL(bookingLink('62000000000',text));
  assert.equal(link.origin,'https://wa.me');
  assert.equal(link.pathname,'/62000000000');
  assert.equal(link.searchParams.get('text'),text);
  assert.throws(()=>bookingLink('',text));
});
