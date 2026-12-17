'use strict';
const $=id=>document.getElementById(id), cv=$('scene'), ctx=cv.getContext('2d'), fx=$('fx'), fc=fx.getContext('2d');
const W=1648,H=928,CX=859,CY=397,R=301,TAU=Math.PI*2, POINTER=Math.atan2(535-CY,597-CX), KEY='super-abonados-v2';
const art=new Image();art.src='assets/approved-art.webp';let ready=false,rotation=0,anim=null,particles=[],sound=true,audio=null,lastTick=-1;
const empty=()=>({all:[],pool:[],runners:[],candidate:null,winner:null,phase:'idle',deadline:0,history:[],pending:null,displayPool:null,displayRotation:0,confirmedSeconds:0});
let s=empty();try{const saved=JSON.parse(sessionStorage.getItem(KEY));if(saved&&Array.isArray(saved.pool)&&Array.isArray(saved.history))s={...empty(),...saved};}catch(e){}
function save(){try{sessionStorage.setItem(KEY,JSON.stringify(s));}catch(e){$('status').textContent='No se pudo guardar la sesión en este navegador.';}}
function norm(a){return (a%TAU+TAU)%TAU;}
function randomInt(n){const a=new Uint32Array(1), limit=4294967296-(4294967296%n);do{crypto.getRandomValues(a);}while(a[0]>=limit);return a[0]%n;}
function log(type,name){s.history.push({type,name,time:new Date().toISOString()});}
function tone(freq=450,duration=.10,volume=.045){if(!sound||!audio)return;try{const o=audio.createOscillator(),g=audio.createGain();o.type='triangle';o.frequency.value=freq;g.gain.setValueAtTime(volume,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+duration);}catch(e){}}
function unlock(){if(!sound)return;try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume();}catch(e){}}
function celebrate(){fireworksSound();for(let k=0;k<7;k++){const x=280+Math.random()*1100,y=65+Math.random()*410;for(let i=0;i<65;i++){const a=Math.random()*TAU,v=2+Math.random()*8;particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:75+Math.random()*65,color:`hsl(${Math.floor(Math.random()*360)} 100% 65%)`});}}[523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,.28,.08),i*125));}
function finishSpin(){if(!s.pending)return;const name=s.pending.name;s.pending=null;if(s.runners.length<2){s.displayPool=[...s.pool];s.displayRotation=rotation;s.runners.push(name);s.pool=s.pool.filter(n=>n!==name);log('Runner-up '+s.runners.length,name);s.phase=s.pool.length?'ready':'exhausted';tone(330,.2);}else{s.candidate=name;s.phase='countdown';s.deadline=Date.now()+60000;log('Ganador potencial',name);celebrate();}save();renderControls();}
function spin(){if(s.phase!=='ready'||!s.pool.length)return;unlock();s.displayPool=null;const i=randomInt(s.pool.length), step=TAU/s.pool.length;const target=norm(POINTER-(i+.5)*step);const from=rotation;const to=from+TAU*6+norm(target-norm(from));s.pending={name:s.pool[i],target};s.phase='spinning';save();anim={start:performance.now(),from,to,duration:6500,last:-1};renderControls();}
function confirm(){if(s.phase!=='countdown')return;if(Date.now()>=s.deadline){expire();return;}unlock();s.displayPool=[...s.pool];s.displayRotation=rotation;s.confirmedSeconds=Math.max(0,Math.ceil((s.deadline-Date.now())/1000));s.winner=s.candidate;log('Ganador confirmado',s.winner);s.pool=s.pool.filter(n=>n!==s.winner);s.phase='won';s.deadline=0;celebrate();save();renderControls();}
function expire(){if(s.phase!=='countdown')return;s.phase='expired';log('Tiempo agotado',s.candidate);tone(150,.5,.07);save();renderControls();}
function retry(){if(s.phase!=='expired')return;unlock();s.pool=s.pool.filter(n=>n!==s.candidate);log('Eliminado por no responder',s.candidate);s.candidate=null;s.deadline=0;rotation=0;s.phase=s.pool.length?'ready':'exhausted';save();renderControls();if(s.phase==='ready')spin();}
function parseHandles(raw){
  const tokens=raw.split(/\s+/u).filter(Boolean);
  const seen=new Set(),names=[];let duplicates=0,ignored=0;
  for(const token of tokens){
    if(!/^@[\p{L}\p{N}\p{M}_.·-]+$/u.test(token)||!/[\p{L}\p{N}]/u.test(token)){ignored++;continue;}
    const key=token.normalize('NFC').toLowerCase();
    if(seen.has(key)){duplicates++;continue;}
    seen.add(key);names.push(token);
  }
  return {names,duplicates,ignored};
}
function updatePreview(){
  const {names,duplicates,ignored}=parseHandles($('names').value);
  $('validCount').textContent=names.length+' '+(names.length===1?'abonado válido':'abonados válidos');
  $('ignoredCount').textContent=[duplicates?duplicates+' duplicados omitidos':'',ignored?ignored+' textos sin @ válido omitidos':''].filter(Boolean).join(' · ');
  $('validList').replaceChildren(...names.map(n=>{const li=document.createElement('li');li.textContent=n;return li;}));
}
function loadList(){
  if(s.phase==='spinning')return;
  const {names}=parseHandles($('names').value);
  if(names.length<3){$('status').textContent='Se necesitan al menos tres abonados distintos con @.';return;}
  if(s.history.length&&!window.confirm('¿Iniciar un nuevo sorteo y borrar el historial actual?'))return;
  anim=null;particles=[];rotation=0;lastTick=-1;
  s={...empty(),all:names,pool:[...names],phase:'ready'};
  $('names').value=names.join('\n');updatePreview();save();renderControls();
}
function renderControls(){let text='GIRAR RULETA',disabled=false;switch(s.phase){case'idle':text='CARGA LOS ABONADOS';disabled=true;break;case'spinning':text='GIRANDO…';disabled=true;break;case'countdown':text='CONFIRMAR GANADOR';break;case'expired':text='TIEMPO AGOTADO';disabled=true;break;case'won':text='¡GANADOR CONFIRMADO!';disabled=true;break;case'exhausted':text='SIN ABONADOS';disabled=true;break;} $('action').textContent=text;$('action').disabled=disabled;$('modal').hidden=s.phase!=='expired';$('expiredName').textContent=s.candidate?`${s.candidate} no confirmó a tiempo.`:'';$('load').disabled=s.phase==='spinning';$('demo').disabled=s.phase==='spinning';$('status').textContent=`${s.pool.length} abonados disponibles · ${s.runners.length}/2 runner-ups · ${text}`;$('history').replaceChildren(...s.history.map(h=>{const li=document.createElement('li');li.textContent=`${h.type}: ${h.name}`;return li;}));}
function fitText(text,x,y,max,size,color='#fff',align='center'){ctx.save();ctx.font=`900 ${size}px Arial, sans-serif`;while(ctx.measureText(text).width>max&&size>12){size--;ctx.font=`900 ${size}px Arial, sans-serif`;}if(ctx.measureText(text).width>max){while(text.length>1&&ctx.measureText(text+'…').width>max)text=text.slice(0,-1);text+='…';}ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(text,x,y);ctx.restore();}
function plate(x,y,w,h,label,value,accent){ctx.fillStyle='#101018';ctx.fillRect(x,y,w,h);ctx.strokeStyle=accent;ctx.lineWidth=3;ctx.strokeRect(x,y,w,h);fitText(label,x+w/2,y+25,w-18,27,'#fff');fitText(value||'—',x+w/2,y+h-27,w-18,38,accent);}
function circle(x,y,r){ctx.beginPath();ctx.arc(x,y,r,0,TAU);}
function draw(){ctx.clearRect(0,0,W,H);if(ready)ctx.drawImage(art,0,0,W,H);else{ctx.fillStyle='#171121';ctx.fillRect(0,0,W,H);}
// New title graphic covers the original show's text without altering the character artwork.
ctx.save();
ctx.beginPath();[[8,0],[734,0],[710,68],[666,111],[621,224],[65,246],[16,202],[0,114]].forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
const titleBg=ctx.createLinearGradient(0,0,650,230);titleBg.addColorStop(0,'#171125');titleBg.addColorStop(.55,'#460b30');titleBg.addColorStop(1,'#990e1f');ctx.fillStyle=titleBg;ctx.fill();ctx.strokeStyle='#ed303d';ctx.lineWidth=5;ctx.stroke();
ctx.font='italic 900 83px Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.strokeStyle='#120d17';ctx.lineWidth=14;ctx.strokeText('SUPER',340,47);ctx.fillStyle='#ffffff';ctx.fillText('SUPER',340,47);
ctx.font='italic 900 98px Arial, sans-serif';ctx.strokeText('ABONADOS',339,137);const titleGold=ctx.createLinearGradient(0,88,0,190);titleGold.addColorStop(0,'#fff9b4');titleGold.addColorStop(.45,'#ffd23c');titleGold.addColorStop(1,'#ff9b08');ctx.fillStyle=titleGold;ctx.fillText('ABONADOS',339,137);
fitText('SORTEO EN VIVO',335,207,485,32,'#ffffff');
ctx.restore();
// Cover the mockup's obsolete top arrow, then redraw the wheel rim.
if(ready){ctx.save();ctx.beginPath();ctx.rect(806,26,105,89);ctx.clip();ctx.drawImage(art,960,13,105,89,806,26,105,89);ctx.restore();}
const rim=ctx.createLinearGradient(CX-R,CY-R,CX+R,CY+R);rim.addColorStop(0,'#fff2a0');rim.addColorStop(.3,'#d78208');rim.addColorStop(.65,'#ffda65');rim.addColorStop(1,'#9a4600');circle(CX,CY,335);ctx.fillStyle=rim;ctx.fill();circle(CX,CY,316);ctx.fillStyle='#512600';ctx.fill();for(let j=0;j<32;j++){const a=j*TAU/32;circle(CX+325*Math.cos(a),CY+325*Math.sin(a),5.5);ctx.fillStyle='#fff4bc';ctx.fill();}
const pool=s.displayPool|| (s.pool.length?s.pool:(s.phase==='idle'?Array.from({length:12},(_,i)=>`@Abonado${i+1}`):[]));const n=pool.length;
if(n){const step=TAU/n;for(let i=0;i<n;i++){const a=rotation+i*step,b=a+step,mid=a+step/2;ctx.beginPath();ctx.moveTo(CX,CY);ctx.arc(CX,CY,R,a,b);ctx.closePath();ctx.fillStyle=i%2?'#073f9b':'#c00819';if((s.phase==='countdown'||s.phase==='expired'||s.phase==='won')&&pool[i]===s.candidate)ctx.fillStyle='#b47500';ctx.fill();ctx.strokeStyle='#f2c66a';ctx.lineWidth=Math.min(2,step*25);ctx.stroke();if(n<=150){ctx.save();ctx.translate(CX,CY);ctx.rotate(mid);const flip=Math.cos(mid)<0;ctx.translate(218,0);if(flip)ctx.rotate(Math.PI);fitText(pool[i],0,0,148,Math.max(9,Math.min(30,step*190)),'#fff');ctx.restore();}}}else{circle(CX,CY,R);ctx.fillStyle='#222';ctx.fill();}
// Fixed portrait: exact center from approved art, clipped to circular hub.
circle(CX,CY,132);ctx.fillStyle=rim;ctx.fill();if(ready){ctx.save();circle(CX,CY,116);ctx.clip();ctx.drawImage(art,0,0,W,H);ctx.restore();}
// Preserve the approved pointing hand and Arturito foreground from the mockup.
if(ready){ctx.save();ctx.beginPath();[[475,552],[499,528],[568,519],[591,519],[601,527],[601,539],[588,550],[550,563],[518,584],[480,604]].forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.clip();ctx.drawImage(art,0,0,W,H);ctx.restore();ctx.save();ctx.beginPath();[[1190,395],[1220,373],[1250,399],[1272,469],[1300,530],[1320,600],[1320,750],[1030,750],[1040,710],[1080,684],[1101,640],[1100,565],[1115,520],[1150,480],[1170,442]].forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.clip();ctx.drawImage(art,0,0,W,H);ctx.restore();}
// Actual selector is Alestra's finger at roughly 8 o'clock, not the old top arrow.
plate(1270,158,350,94,'RUNNER-UP #1',s.runners[0],'#ffd638');plate(1280,270,340,94,'RUNNER-UP #2',s.runners[1],'#ffd638');plate(1311,387,313,137,s.phase==='won'?'GANADOR CONFIRMADO':'GANADOR POTENCIAL',s.winner||s.candidate,'#ffd638');
ctx.fillStyle='#171019';ctx.fillRect(1320,550,300,145);const seconds=s.phase==='countdown'?Math.max(0,Math.ceil((s.deadline-Date.now())/1000)):s.phase==='expired'?0:s.phase==='won'?s.confirmedSeconds:60;const clock=`${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;fitText(clock,1470,607,280,75,seconds<=10?'#ff3434':'#fff');fitText('PARA RESPONDER',1470,669,275,24,'#fff');
if(n>150)fitText(`${n} abonados`,CX,CY+145,180,22,'#fff');
}
function frame(now){if(anim){const t=Math.min(1,(now-anim.start)/anim.duration),e=1-Math.pow(1-t,4);rotation=anim.from+(anim.to-anim.from)*e;const sector=Math.floor(norm(POINTER-rotation)/(TAU/s.pool.length));if(sector!==anim.last){anim.last=sector;tone(260+sector%8*30,.035,.025);}if(t>=1){rotation=norm(anim.to);anim=null;finishSpin();}}
if(s.phase==='countdown'){const sec=Math.ceil((s.deadline-Date.now())/1000);if(sec<=0)expire();else if(sec!==lastTick){lastTick=sec;if(sec<=10)tone(680,.08);}}
draw();fc.clearRect(0,0,W,H);particles=particles.filter(p=>p.life>0);for(const p of particles){p.x+=p.vx;p.y+=p.vy;p.vy+=.065;p.vx*=.99;p.life--;fc.globalAlpha=Math.min(1,p.life/35);fc.fillStyle=p.color;fc.beginPath();fc.arc(p.x,p.y,2.5,0,TAU);fc.fill();}fc.globalAlpha=1;requestAnimationFrame(frame);}
$('action').onclick=()=>{unlock();if(s.phase==='ready')spin();else if(s.phase==='countdown')confirm();};$('retry').onclick=retry;$('load').onclick=loadList;$('demo').onclick=()=>{$('names').value=Array.from({length:12},(_,i)=>`@Abonado${i+1}`).join('\n');updatePreview();loadList();};$('sound').onclick=()=>{sound=!sound;$('sound').textContent=`Sonido: ${sound?'activado':'desactivado'}`;$('sound').setAttribute('aria-pressed',String(sound));if(sound)unlock();};$('full').onclick=async()=>{try{await $('stage').requestFullscreen();}catch(e){$('status').textContent='Pantalla completa no disponible; usa el modo de pantalla completa del navegador.';}};$('exitFull').onclick=()=>document.exitFullscreen();document.addEventListener('fullscreenchange',()=>{$('exitFull').hidden=!document.fullscreenElement;});$('export').onclick=()=>{const blob=new Blob([JSON.stringify(s.history,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='historial-alestra.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
$('names').addEventListener('input',updatePreview);$('togglePanel').onclick=()=>{const closed=!$('hostPanel').hidden;$('hostPanel').hidden=closed;$('workspace').classList.toggle('panel-hidden',closed);$('togglePanel').textContent=closed?'Mostrar panel':'Ocultar panel';$('togglePanel').setAttribute('aria-expanded',String(!closed));};$('names').value=s.all.join('\n');updatePreview();if(s.phase==='spinning'&&s.pending){rotation=s.pending.target;finishSpin();}else if(s.displayPool){rotation=s.displayRotation;}else if(s.candidate&&s.pool.includes(s.candidate)){rotation=norm(POINTER-(s.pool.indexOf(s.candidate)+.5)*TAU/s.pool.length);}if(s.phase==='countdown'&&Date.now()>=s.deadline)expire();art.onload=()=>{ready=true;};if(art.complete&&art.naturalWidth)ready=true;renderControls();requestAnimationFrame(frame);
function fireworksSound() {
    if (!sound || !audio) return;

    for (let i = 0; i < 5; i++) {
        const duration = 1.5;
        const buffer = audio.createBuffer(
            1,
            audio.sampleRate * duration,
            audio.sampleRate
        );

        const data = buffer.getChannelData(0);

        for (let j = 0; j < data.length; j++) {
            const t = j / audio.sampleRate;

            data[j] = (Math.random() * 2 - 1)
                * Math.exp(-t * 4);
        }

        const source = audio.createBufferSource();
        const filter = audio.createBiquadFilter();
        const gain = audio.createGain();

        source.buffer = buffer;

        filter.type = 'lowpass';
        filter.frequency.value = 1200 + Math.random() * 2500;

        gain.gain.value = 0.22;

        source.connect(filter);
        filter.connect(gain);
        gain.connect(audio.destination);

        source.start(audio.currentTime + i * 0.3);
    }
}
