// Bobot dalam tiap baris berjumlah 100. Nilai negatif menandai void pada denah B2.
export function validateLevels(wings,models){
  const validRow=row=>Array.isArray(row)&&row.length>0&&row.every(n=>Number.isInteger(n)&&n!==0)
    &&row.reduce((sum,n)=>sum+Math.abs(n),0)===100;
  const text=s=>typeof s==='string'&&s.trim();
  if(!Array.isArray(wings)||wings.map(w=>w.code).join(',')!=='A,B,D')
    throw Error('Butuh skema A, B, D');
  for(const {code,depth,floors} of wings){
    const count=code==='A'?3:models.find(m=>m.id==='ft-'+code.toLowerCase())?.floors;
    if(!Array.isArray(floors)||floors.length!==count||!Number.isFinite(depth)||depth<20||depth>65)
      throw Error('Jumlah lantai atau proporsi tidak sesuai untuk FT '+code);
    for(const {label,note,aliases,back,front,cross} of floors){
      if(!text(label)||!text(note)||!Array.isArray(aliases)||!aliases.every(text)||
        !validRow(back)||!Array.isArray(front)||(code==='D'?front.length!==0:!validRow(front)))
        throw Error('Skema lantai tidak lengkap untuk FT '+code);
      if(cross!==undefined&&(!Array.isArray(cross)||cross.length!==2||!cross.every(Number.isFinite)
        ||cross[0]<0||cross[0]>=cross[1]||cross[1]>100||!front.length))
        throw Error('Batas ruang lintas lorong tidak valid');
    }
  }
  return wings;
}

function floorKey(s){
  return s.toLowerCase().replace(/[^a-z0-9]/g,'').replace(/^fakultasteknik/,'ft');
}

export function floorRequest(wings,input){
  const parts=floorKey(input).match(/^(?:ft|gedung|teknik|ftgedung)?([abd])(?:lantai|lt)?([0-9]{1,2})$/);
  if(!parts)return null;
  const wing=wings.find(w=>w.code===parts[1].toUpperCase());
  return {wing,level:Number(parts[2])};
}

export function floorMatches(wings,input){
  const q=floorKey(input);
  const request=floorRequest(wings,input);
  if(request){
    const {wing,level}=request;
    const floor=wing.floors[level-1];
    return floor?[{code:wing.code,level,label:floor.label}]:[];
  }
  // FT B dan FT D tetap membuka maket. A belum memiliki koordinat.
  if(['fta','gedunga','teknika','ftgedunga','ft','gedung','teknik'].includes(q))
    return [{code:'A',level:1,label:'Teknik · Gedung A'}];
  if(q.length<2||/^(ft|gedung|teknik)[bd]$/.test(q))return [];
  const hits=[];
  const term=q.replace(/^ft(b2[0-9]{2})$/,'$1');
  for(const {code,floors} of wings){
    floors.forEach(({label,aliases},i)=>{
      const level=i+1;
      const terms=[label,...aliases,'lantai '+level];
      if(terms.some(t=>floorKey(t).includes(term)))hits.push({code,level,label});
    });
  }
  return hits;
}
