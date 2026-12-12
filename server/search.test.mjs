import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';

const ctx={};vm.createContext(ctx);
vm.runInContext(await fs.readFile(new URL('../search.js',import.meta.url),'utf8'),ctx);
const {rank}=ctx.DSSearch;
const products=[
 {id:'h1',baseId:'hoodie',title:'Midnight Hoodie',singular:'Hoodie',desc:'Warm fleece hoodie',collectionName:''},
 {id:'t1',baseId:'tshirt',title:'Bloom Tee',singular:'T-shirt',desc:'Cotton T-shirt with floral art',collectionName:''},
 {id:'c1',baseId:'case',title:'Ayat Phone Case',singular:'Phone case',desc:'Calligraphy cover',collectionName:'The Arabic Collection'},
 {id:'m1',baseId:'mug',title:'Morning Mug',singular:'Coffee cup',desc:'Ceramic mug',collectionName:''}
];
const ids=q=>rank(products,q).map(p=>p.id);

test('Exact and prefix matches find products',()=>{assert.deepEqual(ids('hoodie'),['h1']);assert.deepEqual(ids('hood'),['h1']);});
test('Typos still find products',()=>{assert.deepEqual(ids('hodie'),['h1']);assert.deepEqual(ids('arbic'),['c1']);assert.deepEqual(ids('calligrapy'),['c1']);});
test('Synonyms and T-shirt spellings match',()=>{for(const q of ['tee','t shirt','T-Shirts','tshirt'])assert.deepEqual(ids(q),['t1'],q);assert.deepEqual(ids('phone cover'),['c1']);assert.deepEqual(ids('coffee'),['m1']);});
test('Every word must match and titles rank first',()=>{assert.deepEqual(ids('midnight mug'),[]);assert.equal(ids('mug')[0],'m1');});
test('Empty query keeps catalogue order and short typos do not match everything',()=>{assert.deepEqual(ids('  '),['h1','t1','c1','m1']);assert.deepEqual(ids('zzz'),[]);});
