const rad = Math.PI / 180;
const radius = 6371008.8;
export const origin = [116.09415, -8.58510];
// Titik pengukuran halaman depan dalam JEITECH Maret 2024, hlm. 10.
// Hanya untuk arah pandang. Tetap terpisah dari katalog dan titik akses.
export const ftYard = [116.097621, -8.588053];

export function project([lon, lat]) {
  return [(lon-origin[0])*rad*radius*Math.cos(origin[1]*rad), (lat-origin[1])*rad*radius];
}

export function distance(a,b) {
  const [x,y] = project(a), [u,v] = project(b);
  return Math.hypot(x-u,y-v);
}

export function validate(data) {
  if (data?.type !== 'FeatureCollection' || !Array.isArray(data.features) || !data.features.length ||
      data.source !== 'https://unram.ac.id/lokasi-utbk/') throw Error('Katalog atau sumber tidak sesuai');
  const keys = new Set();
  for (const f of data.features) {
    if (f.type !== 'Feature' || !/^[a-z][a-z0-9-]*$/.test(f.id || '') || keys.has(f.id))
      throw Error('ID invalid atau duplikat');
    keys.add(f.id);
    const p = f.properties;
    if (!p || ![p.name,p.label,p.aliases].every(x=>typeof x==='string' && x.trim()) ||
        !['W','E'].includes(p.side) || p.kind!=='reference' || !Number.isInteger(p.sourceIndex) || p.sourceIndex<1)
      throw Error('Metadata kurang lengkap');
    const c = f.geometry?.coordinates;
    if (f.geometry?.type !== 'Point' || !Array.isArray(c) || c.length!==2 ||
        !c.every(Number.isFinite) || distance(c,origin)>2500)
      throw Error('Koordinat acuan di luar kawasan atau salah urutan');
  }
  return data.features;
}

function compact(s) {
  return s.toLowerCase().replace(/fakultas/g,'').replace(/[^a-z0-9]/g,'');
}
export function search(places,query) {
  const term = compact(query);
  if (!term) return query.trim() && !/fakultas/i.test(query) ? [] : places;
  return places.filter(({properties:p,id})=>[p.name,p.label,p.aliases,id].some(x=>compact(x).includes(term)));
}
