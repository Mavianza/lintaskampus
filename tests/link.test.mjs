import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {encodeLink,decodeLink} from '../src/link.mjs';

const json=path=>JSON.parse(readFileSync(new URL('../data/'+path,import.meta.url)));
const catalogue={models:json('ft.json'),wings:json('levels.json'),places:[{id:'ft-b'},{id:'ft-d'}]};
const decode=hash=>decodeLink(hash,catalogue);

test('Setiap layar kembali sama lewat tautan',()=>{
  assert.equal(encodeLink({focus:'',angle:1,pitch:.37}),'');
  assert.deepEqual(decode(encodeLink({focus:'',pitch:1})),{top:true});
  assert.deepEqual(decode(encodeLink({tour:true})),{tour:true});
  const seen=decode(encodeLink({focus:'ft-b',angle:-Math.PI/2-4*Math.PI,pitch:.16}));
  assert.equal(seen.focus,'ft-b');
  assert.ok(Math.abs(seen.angle-Math.PI*1.5)<1e-9);
  assert.equal(seen.pitch,.16);
  assert.deepEqual(decode(encodeLink({code:'B',level:2,room:'B2-05'})),{code:'B',level:2,block:undefined,room:'B2-05'});
  assert.deepEqual(decode(encodeLink({code:'C',level:2,block:'C3'})),{code:'C',level:2,block:'C3',room:undefined});
  assert.deepEqual(decode(encodeLink({places:['ft-b','']})),{places:['ft-b']});
  assert.deepEqual(decode(encodeLink({places:['ft-b','ft-d']})),{places:['ft-b','ft-d']});
});

test('Semua kode ruang bisa dibagikan, termasuk keterangan dalam kurung',()=>{
  let count=0;
  for(const {code,floors} of catalogue.wings)floors.forEach((floor,i)=>{
    for(const block of floor.blocks||[floor])for(const room of block.rooms||[]){
      const hash=encodeLink({code,level:i+1,block:floor.blocks&&block.id,room});
      assert.doesNotMatch(hash,/ /);
      assert.equal(decode('#'+hash)?.room,room,hash);
      count++;
    }
  });
  assert.ok(count>=21);
});

test('Tautan rusak atau asing ditolak',()=>{
  for(const hash of ['','#x','#ft-c','#ft-b/90','#ft-b/90/5','#ft-b/999/16','#ft-b//16','#ft-b/x/16','#atas/1',
    '#lantai/E/1','#lantai/A/9','#lantai/A/0','#lantai/B/2/B3-01','#lantai/B/2/%3Cimg%3E','#lokasi',
    '#lokasi/tidak-ada','#lokasi/ft-b/ft-d/ft-b','#%E0%A4%A'])
    assert.equal(decode(hash),null,hash);
});
