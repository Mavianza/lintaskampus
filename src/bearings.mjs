// Arah dari uraian studi, bukan koordinat titik akses. Lihat docs/sumber.md.
export function ftBearings(yardAngle){
  if(!(Number.isFinite(yardAngle)&&yardAngle<0&&yardAngle>-Math.PI/2))
    throw Error('Periksa kembali arah halaman terhadap Gedung B');
  return [
    {key:'pos',label:'Dekat pos satpam',aliases:['pos jaga','satpam','pos keamanan','pos timur'],
      id:'ft-b',side:'timur',angle:-Math.PI/2,pitch:.16,source:'PEPADU 2023'},
    {key:'motor',label:'Parkir motor',aliases:['parkiran motor','sepeda motor'],
      id:'ft-b',side:'barat',angle:Math.PI/2,pitch:.16,source:'PEPADU 2023'},
    {key:'halaman',label:'Halaman depan FT',aliases:['halaman FT','halaman teknik'],
      id:'ft-b',side:'tenggara',angle:yardAngle,pitch:.37,source:'JEITECH 2024'},
    {key:'mobil',label:'Parkir mobil',aliases:['parkiran mobil'],
      id:'ft-a',side:'timur',angle:-Math.PI/2,pitch:.16,source:'PEPADU 2023'}
  ];
}

export function bearingMatches(options,query){
  const clean=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
  const key=clean(query);
  if(key==='patokan'||key==='patokanft')return options;
  if(key.length<3)return [];
  return options.filter(o=>[o.label,...o.aliases].some(name=>clean(name).includes(key)));
}

// Ambil putaran terpendek, termasuk bila kamera sudah berputar beberapa kali.
export function nearbyAngle(current,desired){
  const turn=2*Math.PI;
  return desired+turn*Math.round((current-desired)/turn);
}

export function relativeSide(target,other,angle){
  const right=(other.x-target.x)*Math.cos(angle)-(other.y-target.y)*Math.sin(angle);
  // Sembunyikan pintasan samping bila gedung nyaris segaris di depan atau belakang.
  if(Math.abs(right)<=.5*Math.hypot(other.x-target.x,other.y-target.y))return null;
  return right>0?'kanan':'kiri';
}
