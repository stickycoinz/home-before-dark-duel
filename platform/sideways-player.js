(()=>{
if(document.querySelector('sideways-player'))return;
const base=new URL('.',document.currentScript.src);
const host=document.createElement('sideways-player');
document.body.append(host);
const ui=host.attachShadow({mode:'open'});
ui.innerHTML=`<style>:host{position:fixed;z-index:2147483646;top:max(5px,env(safe-area-inset-top));right:8px;color:#fff2cb;font:14px system-ui}button,select,section{background:#30254a;color:inherit;border:1px solid #806e92;border-radius:8px;padding:8px}select{display:block;width:100%;margin:8px 0;font:inherit}section{max-height:65vh;overflow:auto;padding:14px;width:min(290px,78vw);margin-bottom:6px;box-shadow:0 6px 32px #0008}button{cursor:pointer}button:hover{color:#ffd366}input{width:96px;accent-color:#ffd366;vertical-align:middle}summary{cursor:pointer}#toggle{float:right;margin-right:clamp(70px,13vw,240px);background:#ffd037;color:#251936;font-weight:bold}output{display:block}</style>
<section hidden><b>SIDEWAYS / 56 TRACKS</b><select aria-label="Album"></select><select aria-label="Track"></select>
<button aria-label="Previous">◀</button> <button>Play</button> <button aria-label="Next">▶</button> <input aria-label="Music volume" type="range" min="0" max="100" value="35"><output aria-live="polite"></output></section><button id="toggle" aria-expanded="false">♫ Music</button>`;
const [album,track]=ui.querySelectorAll('select'),[prev,play,next,toggle]=ui.querySelectorAll('button'),panel=ui.querySelector('section'),volume=ui.querySelector('input'),out=ui.querySelector('output');
const clock=document.createElement("small");clock.style.display="block";clock.style.marginTop="6px";panel.append(clock);
const audio=new Audio();
function stamp(){let n=Math.floor(audio.currentTime||0);clock.textContent=(audio.muted?"Muted":audio.paused?"Paused":"Playing")+" · "+Math.floor(n/60)+":"+String(n%60).padStart(2,"0")+" / 2:00"}
for(const e of ["timeupdate","volumechange","pause","playing","loadedmetadata"])audio.addEventListener(e,stamp);
audio.preload='none';audio.volume=.35;
const albums={"artist": "Sideways", "albums": [{"id": "after-the-bell", "title": "After the Bell", "tracks": [{"id": "after-the-bell-01", "title": "Smoke Break", "file": "sw-after-the-bell-01.mp3", "seconds": 120}, {"id": "after-the-bell-02", "title": "Brass Knuckles", "file": "sw-after-the-bell-02.mp3", "seconds": 120}, {"id": "after-the-bell-03", "title": "Back Alley", "file": "sw-after-the-bell-03.mp3", "seconds": 120}, {"id": "after-the-bell-04", "title": "Sudden Death", "file": "sw-after-the-bell-04.mp3", "seconds": 120}, {"id": "after-the-bell-05", "title": "Tile and Steel", "file": "sw-after-the-bell-05.mp3", "seconds": 120}, {"id": "after-the-bell-06", "title": "Last Express", "file": "sw-after-the-bell-06.mp3", "seconds": 120}, {"id": "after-the-bell-07", "title": "Insert Coin", "file": "sw-after-the-bell-07.mp3", "seconds": 120}, {"id": "after-the-bell-08", "title": "No Sanctuary", "file": "sw-after-the-bell-08.mp3", "seconds": 120}, {"id": "after-the-bell-09", "title": "Dead Freight", "file": "sw-after-the-bell-09.mp3", "seconds": 120}, {"id": "after-the-bell-10", "title": "Parade Route", "file": "sw-after-the-bell-10.mp3", "seconds": 120}, {"id": "after-the-bell-11", "title": "First Snow", "file": "sw-after-the-bell-11.mp3", "seconds": 120}, {"id": "after-the-bell-12", "title": "Daybreak", "file": "sw-after-the-bell-12.mp3", "seconds": 120}]}, {"id": "classical-sessions", "title": "After the Bell - The Classical Sessions", "tracks": [{"id": "classical-sessions-01", "title": "Smoke Break - Chopin", "file": "sw-classical-sessions-01.mp3", "seconds": 120}, {"id": "classical-sessions-02", "title": "Brass Knuckles - Beethoven", "file": "sw-classical-sessions-02.mp3", "seconds": 120}, {"id": "classical-sessions-03", "title": "Back Alley - Satie", "file": "sw-classical-sessions-03.mp3", "seconds": 120}, {"id": "classical-sessions-04", "title": "Sudden Death - Vivaldi", "file": "sw-classical-sessions-04.mp3", "seconds": 120}, {"id": "classical-sessions-05", "title": "Tile and Steel - Debussy", "file": "sw-classical-sessions-05.mp3", "seconds": 120}, {"id": "classical-sessions-06", "title": "Last Express - Bach", "file": "sw-classical-sessions-06.mp3", "seconds": 120}, {"id": "classical-sessions-07", "title": "Insert Coin - Satie", "file": "sw-classical-sessions-07.mp3", "seconds": 120}, {"id": "classical-sessions-08", "title": "No Sanctuary - Mozart", "file": "sw-classical-sessions-08.mp3", "seconds": 120}, {"id": "classical-sessions-09", "title": "Dead Freight - Grieg", "file": "sw-classical-sessions-09.mp3", "seconds": 120}, {"id": "classical-sessions-10", "title": "Parade Route - Joplin", "file": "sw-classical-sessions-10.mp3", "seconds": 120}, {"id": "classical-sessions-11", "title": "First Snow - Debussy", "file": "sw-classical-sessions-11.mp3", "seconds": 120}, {"id": "classical-sessions-12", "title": "Daybreak - Tchaikovsky", "file": "sw-classical-sessions-12.mp3", "seconds": 120}]}, {"id": "after-hours", "title": "After the Bell - After Hours", "tracks": [{"id": "after-hours-01", "title": "Smoke Break", "file": "sw-after-hours-01.mp3", "seconds": 120}, {"id": "after-hours-02", "title": "Brass Knuckles", "file": "sw-after-hours-02.mp3", "seconds": 120}, {"id": "after-hours-03", "title": "Back Alley", "file": "sw-after-hours-03.mp3", "seconds": 120}, {"id": "after-hours-04", "title": "Sudden Death", "file": "sw-after-hours-04.mp3", "seconds": 120}, {"id": "after-hours-05", "title": "Tile and Steel", "file": "sw-after-hours-05.mp3", "seconds": 120}, {"id": "after-hours-06", "title": "Last Express", "file": "sw-after-hours-06.mp3", "seconds": 120}, {"id": "after-hours-07", "title": "Insert Coin", "file": "sw-after-hours-07.mp3", "seconds": 120}, {"id": "after-hours-08", "title": "No Sanctuary", "file": "sw-after-hours-08.mp3", "seconds": 120}, {"id": "after-hours-09", "title": "Dead Freight", "file": "sw-after-hours-09.mp3", "seconds": 120}, {"id": "after-hours-10", "title": "Parade Route", "file": "sw-after-hours-10.mp3", "seconds": 120}, {"id": "after-hours-11", "title": "First Snow", "file": "sw-after-hours-11.mp3", "seconds": 120}, {"id": "after-hours-12", "title": "Daybreak", "file": "sw-after-hours-12.mp3", "seconds": 120}]}, {"id": "door-half-open", "title": "Door Half Open", "tracks": [{"id": "door-half-open-01", "title": "Door Half Open", "file": "sw-door-half-open-01.mp3", "seconds": 120}, {"id": "door-half-open-02", "title": "Loose Change", "file": "sw-door-half-open-02.mp3", "seconds": 120}, {"id": "door-half-open-03", "title": "Cold Start", "file": "sw-door-half-open-03.mp3", "seconds": 120}, {"id": "door-half-open-04", "title": "Rain on the Hood", "file": "sw-door-half-open-04.mp3", "seconds": 120}, {"id": "door-half-open-05", "title": "Pocketknife", "file": "sw-door-half-open-05.mp3", "seconds": 120}, {"id": "door-half-open-06", "title": "Blue Extension Cord", "file": "sw-door-half-open-06.mp3", "seconds": 120}, {"id": "door-half-open-07", "title": "Knock Twice", "file": "sw-door-half-open-07.mp3", "seconds": 120}, {"id": "door-half-open-08", "title": "No Cover", "file": "sw-door-half-open-08.mp3", "seconds": 120}, {"id": "door-half-open-09", "title": "Under the Lift", "file": "sw-door-half-open-09.mp3", "seconds": 120}, {"id": "door-half-open-10", "title": "Porch Light", "file": "sw-door-half-open-10.mp3", "seconds": 120}, {"id": "door-half-open-11", "title": "Thirty Past Midnight", "file": "sw-door-half-open-11.mp3", "seconds": 120}, {"id": "door-half-open-12", "title": "Last One Out", "file": "sw-door-half-open-12.mp3", "seconds": 120}]}, {"id": "bach-below-street-level", "title": "Bach Below Street Level", "tracks": [{"id": "bach-below-street-level-01", "title": "Tunnel Reverb", "file": "sw-bach-below-street-level-01.mp3", "seconds": 120}, {"id": "bach-below-street-level-02", "title": "Dust on Glass", "file": "sw-bach-below-street-level-02.mp3", "seconds": 120}, {"id": "bach-below-street-level-03", "title": "Catenary", "file": "sw-bach-below-street-level-03.mp3", "seconds": 120}, {"id": "bach-below-street-level-04", "title": "The Night Porter", "file": "sw-bach-below-street-level-04.mp3", "seconds": 120}, {"id": "bach-below-street-level-05", "title": "Halogen", "file": "sw-bach-below-street-level-05.mp3", "seconds": 120}, {"id": "bach-below-street-level-06", "title": "Black Ice", "file": "sw-bach-below-street-level-06.mp3", "seconds": 120}, {"id": "bach-below-street-level-07", "title": "Sunday Freight", "file": "sw-bach-below-street-level-07.mp3", "seconds": 120}, {"id": "bach-below-street-level-08", "title": "First Train Home", "file": "sw-bach-below-street-level-08.mp3", "seconds": 120}]}]}.albums;
albums.forEach(a=>album.add(new Option(a.title,a.id)));
function select(start){audio.src=new URL(track.value,base).href;out.textContent='';if(start)begin()}
function populate(start){track.replaceChildren();albums[album.selectedIndex].tracks.forEach(t=>track.add(new Option(t.title,t.file)));select(start)}
function step(n){track.selectedIndex=(track.selectedIndex+n+track.length)%track.length;select(true)}
function begin(){audio.play().catch(e=>{if(e.name!=='AbortError')out.textContent='Playback failed. Check the music files.'})}
toggle.onclick=()=>{panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden))};
prev.onclick=()=>step(-1);next.onclick=()=>step(1);audio.onended=()=>step(1);
album.onchange=()=>populate(!audio.paused);track.onchange=()=>select(!audio.paused);
play.onclick=()=>audio.paused?begin():audio.pause();
audio.onplay=()=>play.textContent='Pause';audio.onpause=()=>play.textContent='Play';
volume.oninput=()=>audio.volume=volume.value/100;
for(const e of ['keydown','keyup','pointerdown','pointerup','click'])host.addEventListener(e,x=>x.stopPropagation());
populate(false);
let auto=true;
const sound=window.Sound;
if(sound && typeof sound.unlock==='function'){
  const unlock=sound.unlock, mute=sound.mute;
  sound.music=()=>{};
  audio.muted=sound.isMuted();
  sound.unlock=function(...args){
    const result=unlock.apply(this,args);
    if(auto && !audio.muted){auto=false;begin()}
    return result
  };
  sound.mute=function(v){
    const result=mute.call(this,v);
    audio.muted=sound.isMuted();
    if(auto && !audio.muted){auto=false;begin()}
    return result
  };
  host.addEventListener('keydown',e=>{
    if(e.code==='KeyM'&&!e.repeat)sound.mute(!sound.isMuted());
  });
}
const manual=play.onclick;
play.onclick=()=>{auto=false;manual()};
audio.onplay=()=>{auto=false;play.textContent='Pause'};
audio.onerror=()=>{out.textContent='Track unavailable. Choose another track.'};
const close=()=>{panel.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.blur()};
document.addEventListener('pointerdown',e=>{if(e.target!==host)close()});
host.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
toggle.addEventListener('click',()=>{if(panel.hidden)toggle.blur()});
})();
