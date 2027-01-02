// Bobot dalam tiap baris berjumlah 100. Nilai negatif menandai void pada denah B2.
export function validateLevels(wings,models){
  const validRow=row=>Array.isArray(row)&&row.length>0&&row.every(n=>Number.isInteger(n)&&n!==0)
    &&row.reduce((sum,n)=>sum+Math.abs(n),0)===100;
  const text=s=>typeof s==='string'&&s.trim();
  if(!Array.isArray(wings)||wings.map(w=>w.code).join(',')!=='A,B,C,D')
    throw Error('Butuh skema A, B, C, D');
  const codes=new Set();
  for(const {code,depth,floors} of wings){
    const count=code==='C'?2:models.find(m=>m.id==='ft-'+code.toLowerCase())?.floors;
    if(!Array.isArray(floors)||floors.length!==count||!Number.isFinite(depth)||depth<20||depth>65)
      throw Error('Jumlah lantai atau proporsi tidak sesuai untuk FT '+code);
    for(const [i,floor] of floors.entries()){
      if(!text(floor.label))throw Error('Label lantai tidak lengkap');
      const parts=code==='C'?floor.blocks:[floor];
      if(code==='C'&&(!Array.isArray(parts)||parts.map(b=>b.id).join(',')!=='C1,C2,C3'))
        throw Error('Blok Gedung C tidak lengkap');
      for(const {label,note,aliases,back,front,cross,rooms=[],roomRows} of parts){
        if(!text(label)||!text(note)||!Array.isArray(aliases)||!aliases.every(text)||
          !validRow(back)||!Array.isArray(front)||(code==='D'?front.length!==0:!validRow(front)))
          throw Error('Skema lantai tidak lengkap untuk FT '+code);
        if(cross!==undefined&&(!Array.isArray(cross)||cross.length!==2||!cross.every(Number.isFinite)
          ||cross[0]<0||cross[0]>=cross[1]||cross[1]>100||!front.length))
          throw Error('Batas ruang lintas lorong tidak valid');
        if(!Array.isArray(rooms))throw Error('Daftar kode ruang tidak sah');
        for(const room of rooms){
          const core=typeof room==='string'&&room.slice(0,5);
          if(!core||!/^[ABCD][1-4]-(?!00)[0-9]{2}$/.test(core)||
            (room!==core&&(code!=='D'||!/^ \([A-D]\)$/.test(room.slice(5))))||
            room[0]!==code||Number(room[1])!==i+1||codes.has(core))
            throw Error('Kode ruang salah lantai atau ganda');
          codes.add(core);
        }
        if(roomRows!==undefined){
          if(!roomRows||Object.keys(roomRows).length!==2||cross)
            throw Error('Pasangan deret ruang tidak lengkap');
          const placed=new Set();
          for(const [row,widths] of [['back',back],['front',front]]){
            const cells=roomRows[row];
            if(!Array.isArray(cells)||cells.length!==widths.length)
              throw Error('Deret ruang tidak cocok dengan skema');
            for(const [index,room] of cells.entries()){
              if(room===null)continue;
              if(!rooms.includes(room)||widths[index]<0)
                throw Error('Kode di luar daftar atau pada bagian kosong');
              // Dua bidang bersebelahan memakai tulisan C2-10 pada satu lembar SINAPUS.
              if(room==='C2-10'&&!placed.has(room)&&cells[index+1]!==room)
                throw Error('C2-10 harus menandai dua bidang bersebelahan');
              if(placed.has(room)&&!(room==='C2-10'&&cells[index-1]===room&&cells[index-2]!==room))
                throw Error('Letak ruang ganda');
              placed.add(room);
            }
          }
        }
      }
    }
  }
  return wings;
}

function floorKey(s){
  return s.toLowerCase().replace(/[^a-z0-9]/g,'').replace(/^fakultasteknik/,'ft');
}

// Pertahankan tanda hubung agar B2-0 tidak dibaca sebagai permintaan lantai 20.
export function roomPrefix(input){
  const value=input.trim();
  const parts=value.match(/([abcd])\s*([1-4])\s*-\s*([0-9]?)$/i);
  if(!parts||!/^(?:ft|ruang|r|ftruang|gedung|ftgedung)?$/.test(floorKey(value.slice(0,parts.index))))return '';
  return parts[1].toUpperCase()+parts[2]+'-'+parts[3];
}

export function floorRequest(wings,input){
  if(roomPrefix(input))return null;
  const key=floorKey(input);
  // C1, C2 dan C3 menamai blok pada kedua lembar. "C lt 2" memilih lantai.
  if(/^(?:ft|gedung|teknik|ftgedung)?c[123]$/.test(key))return null;
  const parts=key.match(/^(?:ft|gedung|teknik|ftgedung)?([abcd])(?:lantai|lt)?([0-9]{1,2})$/);
  if(!parts)return null;
  const wing=wings.find(w=>w.code===parts[1].toUpperCase());
  return {wing,level:Number(parts[2])};
}

export function floorMatches(wings,input){
  const q=floorKey(input);
  const prefix=roomPrefix(input);
  if(prefix){
    const code=prefix[0],level=Number(prefix[1]);
    const floor=wings.find(w=>w.code===code)?.floors[level-1];
    if(!floor)return [];
    return (floor.blocks||[floor]).flatMap(part=>(part.rooms||[])
      .filter(room=>room.startsWith(prefix))
      .map(room=>part.id?{code,level,room,block:part.id,label:room+' · Blok '+part.id}:
        {code,level,room,label:'Ruang '+room}))
      .sort((a,b)=>a.room.localeCompare(b.room));
  }
  const request=floorRequest(wings,input);
  if(request){
    const {wing,level}=request;
    const floor=wing.floors[level-1];
    return floor?[{code:wing.code,level,label:floor.label}]:[];
  }
  const asksC=/^(?:ft|gedung|teknik|ftgedung)?c$/.test(q);
  if(!asksC&&(q.length<2||/^(ft|gedung|teknik|ftgedung)[abd]?$/.test(q)))return [];
  const hits=[];
  const term=q.replace(/^(?:ft|ruang|r|ftruang|gedung|ftgedung)([abcd][0-9]{3}[a-d]?)$/,'$1');
  const namedBlock=q.match(/^(?:ft|gedung|teknik|ftgedung)?(?:blok)?(c[123])(?:(?:lantai|lt)([12]))?$/);
  for(const {code,floors} of wings){
    floors.forEach(({label,aliases=[],blocks=[],rooms=[]},i)=>{
      const level=i+1;
      if(asksC){
        if(code==='C')hits.push({code,level,label});
        return;
      }
      const room=rooms.find(r=>floorKey(r)===term||floorKey(r.slice(0,5))===term);
      if(room){
        hits.push({code,level,room,label:'Ruang '+room});
        return;
      }
      const matches=t=>floorKey(t).includes(term);
      if(!namedBlock&&[label,...aliases,'lantai '+level].some(matches)){
        hits.push({code,level,label});
        return;
      }
      for(const block of blocks){
        const room=block.rooms?.find(s=>floorKey(s)===term);
        if(namedBlock?namedBlock[1]===block.id.toLowerCase()&&(!namedBlock[2]||Number(namedBlock[2])===level):
          room||[block.label,...block.aliases].some(matches)){
          hits.push({code,level,block:block.id,room,label:(room||block.label)+' · Blok '+block.id});
        }
      }
    });
  }
  return hits;
}
