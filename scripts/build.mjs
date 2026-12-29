import {readFileSync,writeFileSync} from 'node:fs';
import {validate} from '../src/geo.mjs';
import {validateLevels} from '../src/levels.mjs';
import {modelsFor} from '../src/scene.mjs';
import {project} from '../src/geo.mjs';
const read = path => readFileSync(new URL('../'+path,import.meta.url),'utf8');
const data = JSON.parse(read('data/places.geojson'));
const specs=JSON.parse(read('data/ft.json'));
modelsFor(specs,validate(data),p=>project(p.geometry.coordinates));
const wings=validateLevels(JSON.parse(read('data/levels.json')),specs);
const parts = {
  LEVELS: read('src/levels.mjs').replace(/^export /gm,''),
  WINGS: JSON.stringify(wings).replaceAll('<','\\u003c'),
  STACK: read('src/stack.js'),
  CSS: read('src/style.css')+'\n'+read('src/explore.css'),
  SCENE: read('src/scene.mjs').replace(/^export /gm,''),
  MODELS: JSON.stringify(specs).replaceAll('<','\\u003c'),
  RENDER: read('src/render.js'),
  EXPLORE: read('src/explore.js'),
  GEO: read('src/geo.mjs').replace(/^export /gm,''),
  DATA: JSON.stringify(data).replaceAll('<','\\u003c'),
  APP: read('src/app.js')
};
const html = read('src/index.html').replace(/@@(CSS|GEO|DATA|APP|SCENE|MODELS|RENDER|EXPLORE|LEVELS|WINGS|STACK)@@/g, (_,key)=>parts[key]);
if(process.argv.includes('--check')){
  if(read('index.html')!==html) throw Error('index.html perlu dibangun ulang dengan npm run build');
}else writeFileSync(new URL('../index.html',import.meta.url),html);
console.log(data.features.length,'titik valid, HTML mandiri siap');
