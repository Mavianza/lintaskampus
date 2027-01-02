// Tautan, tombol Kembali dan berbagi. Keadaan layar dibaca dari explore.
function linking(read,apply,stepBack,catalogue){
  let applying=false;
  const address=hash=>location.pathname+location.search+(hash?'#'+hash:'');
  function write(hash){
    if(applying)return;
    // Satu entri riwayat di atas ikhtisar sudah cukup untuk menangkap tombol Kembali.
    if(hash&&!history.state?.lk)history.pushState({lk:true},'',address(hash));
    else history.replaceState(history.state,'',address(hash));
  }
  function open(hash){
    const target=decodeLink(hash,catalogue);
    applying=true;
    apply(target||{});
    applying=false;
    write(encodeLink(read()));
  }
  addEventListener('popstate',()=>{
    // Alamat berisi "#" berarti tautan baru atau tombol Maju.
    if(location.hash)return open(location.hash);
    if(!encodeLink(read())&&!document.querySelector('dialog[open]'))return history.back();
    stepBack();
    write(encodeLink(read()));
  });
  let timer;
  $('share').onclick=async()=>{
    const hash=encodeLink(read());
    // Berkas lokal tidak bisa dibuka orang lain, jadi bagikan alamat demo.
    const base=location.protocol==='file:'?'https://mavianza.github.io/lintaskampus/':location.origin+location.pathname;
    const url=base+(hash?'#'+hash:'');
    if(navigator.share&&matchMedia('(pointer:coarse)').matches){
      try{await navigator.share({title:document.title,url});return}
      catch(e){if(e.name==='AbortError')return}
    }
    try{await navigator.clipboard.writeText(url)}
    catch{prompt('Salin tautan ini',url);return}
    $('toast').textContent='Tautan disalin';
    clearTimeout(timer);
    timer=setTimeout(()=>$('toast').textContent='',2500);
  };
  const initial=location.hash;
  // Entri dasar selalu ikhtisar, sehingga Kembali dari tautan tidak langsung keluar.
  if(!history.state?.lk)history.replaceState(null,'',address(''));
  return {
    sync:state=>write(encodeLink(state)),
    start:()=>{if(initial)open(initial)}
  };
}
