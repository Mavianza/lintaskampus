import {readFileSync,writeFileSync} from 'node:fs';
import {validate} from '../src/geo.mjs';
import {validateLevels} from '../src/levels.mjs';
import {modelsFor,withLandmarks} from '../src/scene.mjs';
import {project} from '../src/geo.mjs';
const read = path => readFileSync(new URL('../'+path,import.meta.url),'utf8');
const data = JSON.parse(read('data/places.geojson'));
const specs=JSON.parse(read('data/ft.json'));
const landmarks=JSON.parse(read('data/landmarks.geojson'));
modelsFor(specs,withLandmarks(validate(data),landmarks),p=>project(p.geometry.coordinates));
const wings=validateLevels(JSON.parse(read('data/levels.json')),specs);
const parts = {
  LEVELS: read('src/levels.mjs').replace(/^export /gm,''),
  WINGS: JSON.stringify(wings).replaceAll('<','\\u003c'),
  STACK: read('src/stack.js'),
  ROOMS: read('src/rooms.js'),
  CSS: ['style','explore','orbit','rooms'].map(name=>read('src/'+name+'.css')).join('\n'),
  ORBIT_GEOMETRY: read('src/orbit.mjs').replace(/^export /gm,''),
  ORBIT: read('src/orbit.js'),
  BEARINGS: read('src/bearings.mjs').replace(/^export /gm,''),
  GUIDE: read('src/guide.js'),
  SCENE: read('src/scene.mjs').replace(/^export /gm,''),
  LANDMARKS: JSON.stringify(landmarks).replaceAll('<','\\u003c'),
  MODELS: JSON.stringify(specs).replaceAll('<','\\u003c'),
  RENDER: read('src/render.js'),
  FACADE: read('src/facade.js'),
  EXPLORE: read('src/explore.js'),
  LINK: read('src/link.mjs').replace(/^export /gm,''),
  SHARE: read('src/share.js'),
  GEO: read('src/geo.mjs').replace(/^export /gm,''),
  DATA: JSON.stringify(data).replaceAll('<','\\u003c'),
  APP: read('src/app.js')
};
const html = read('src/index.html').replace(/@@([A-Z_]+)@@/g, (_,key)=>{
  if(!Object.hasOwn(parts,key))throw Error('Bagian templat tidak dikenal: '+key);
  return parts[key];
});
if(process.argv.includes('--check')){
  if(read('index.html')!==html) throw Error('index.html perlu dibangun ulang dengan npm run build');
}else writeFileSync(new URL('../index.html',import.meta.url),html);
console.log(data.features.length,'titik valid, HTML mandiri siap');
