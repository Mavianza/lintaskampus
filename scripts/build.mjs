import {readFileSync,writeFileSync} from 'node:fs';
import {validate} from '../src/geo.mjs';
const read = path => readFileSync(new URL('../'+path,import.meta.url),'utf8');
const data = JSON.parse(read('data/places.geojson'));
validate(data);
const parts = {
  CSS: read('src/style.css'),
  GEO: read('src/geo.mjs').replace(/^export /gm,''),
  DATA: JSON.stringify(data).replaceAll('<','\\u003c'),
  APP: read('src/app.js')
};
const html = read('src/index.html').replace(/@@(CSS|GEO|DATA|APP)@@/g, (_,key)=>parts[key]);
if(process.argv.includes('--check')){
  if(read('index.html')!==html) throw Error('index.html perlu dibangun ulang dengan npm run build');
}else writeFileSync(new URL('../index.html',import.meta.url),html);
console.log(data.features.length,'titik valid, HTML mandiri siap');
