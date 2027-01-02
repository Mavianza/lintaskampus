function roomNote(part,room,level){
  if(room==='C1-01')return 'Denah menempatkan C1-01 di lantai 1. Prasarana mencatatnya di lantai 2. Cek papan gedung.';
  if(room==='C2-10')return 'Di denah, dua ruang bernama C2-10. Cek nomor di gedung untuk membedakan 10A dan 10B.';
  for(const key of ['back','front']){
    const row=part.roomRows?.[key];
    if(!row?.includes(room))continue;
    const i=row.indexOf(room);
    const side=key==='back'?'atas':'bawah';
    const position=i===0?'paling kiri':i===row.length-1?'paling kanan':
      row[i-1]?'di kanan '+row[i-1]:row[i+1]?'di kiri '+row[i+1]:'bidang ke-'+(i+1)+' dari kiri';
    return 'Pada skema ini, '+room+' ada di deret '+side+', '+position+'. Cek nomor di gedung.';
  }
  return 'Prasarana UNRAM mencatat '+room+' di lantai '+level+'. Letak ruang di lantai ini belum diketahui.';
}

function pickRoom(floor,{code,level,block,room},onSelect){
  const dialog=$('roomDialog'),group=$('roomBlocks'),plan=$('roomPlan');
  const parts=(floor.blocks||[floor]).filter(p=>p.rooms?.length);
  const first=parts.find(p=>p.id===block)||parts[0];
  $('roomLevel').textContent='Gedung '+code+' · Lantai '+level+(parts.length===1&&first.id?' · Blok '+first.id:'');
  $('closeRooms').onclick=()=>dialog.close();

  function choice(part,value){
    const button=document.createElement('button');
    button.dataset.room=value;
    button.textContent=value;
    button.ariaPressed=String(value===room);
    button.onclick=()=>{
      dialog.close();
      onSelect(code,level,part.id,value);
      $('chooseRoom').focus({preventScroll:true});
    };
    return button;
  }

  function show(part){
    for(const b of group.children)b.ariaPressed=String(b.dataset.block===part.id);
    plan.replaceChildren();
    const placed=new Set();
    if(part.roomRows){
      const drawing=document.createElement('div');
      drawing.className='roomDrawing';
      for(const key of ['back','front']){
        const row=document.createElement('div');
        row.className='roomRow';
        row.role='group';
        row.ariaLabel=key==='back'?'Deret atas':'Deret bawah';
        for(const [i,value] of part.roomRows[key].entries()){
          const weight=part[key][i];
          if(placed.has(value)){
            const pair=row.lastElementChild;
            pair.style.flexGrow=Number(pair.style.flexGrow)+weight;
            const count=document.createElement('small');
            count.textContent='2 ruang';
            pair.append(count);
            continue;
          }
          const cell=value?choice(part,value):document.createElement('span');
          if(value)placed.add(value);
          if(weight<0){
            cell.className='roomVoid';
            cell.textContent='Void';
          }
          cell.style.flexGrow=Math.abs(weight);
          row.append(cell);
        }
        drawing.append(row);
        if(key==='back'){
          const hall=document.createElement('div');
          hall.textContent=code==='B'?'Selasar':'Lorong';
          hall.className='roomHall';
          drawing.append(hall);
        }
      }
      plan.append(drawing);
    }
    const unplaced=part.rooms.filter(value=>!placed.has(value));
    if(unplaced.length){
      const list=document.createElement('div');
      list.className='roomCodes';
      for(const value of unplaced)list.append(choice(part,value));
      const label=document.createElement('p');
      label.textContent='Letak ruang di lantai ini belum diketahui.';
      plan.append(label,list);
    }
    let note='Letak relatif pada denah SINAPUS, tanpa skala. Cek nomor di gedung.';
    if(!placed.size)note='Kode mengikuti daftar Prasarana UNRAM. Cek papan ruang di gedung.';
    if(code==='D')note+=' Sumber berbeda soal nama gedung C dan D.';
    if(code==='B'&&level===2)note='Arsiran menunjukkan bagian kosong antarlantai. Skema SINAPUS tanpa skala.';
    if(placed.has('C1-01'))note=roomNote(part,'C1-01',level);
    if(placed.has('C2-10'))note=roomNote(part,'C2-10',level);
    $('roomLimit').textContent=note;
  }
  group.hidden=parts.length===1;
  group.replaceChildren();
  if(!group.hidden)for(const part of parts){
    const button=document.createElement('button');
    button.dataset.block=part.id;
    button.textContent='Blok '+part.id;
    const range=document.createElement('small');
    const numbers=part.rooms.map(r=>r.slice(3));
    range.textContent=numbers.length===1?numbers[0]:numbers[0]+'–'+numbers.at(-1);
    button.append(range);
    button.onclick=()=>show(part);
    group.append(button);
  }
  show(first);
  dialog.showModal();
  dialog.scrollTop=0;
  (plan.querySelector('[aria-pressed=true]')||plan.querySelector('button')).focus();
}
