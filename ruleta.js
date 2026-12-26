'use strict';
const $=id=>document.getElementById(id), cv=$('scene'), ctx=cv.getContext('2d'), fx=$('fx'), fc=fx.getContext('2d');
const W=1648,H=928,CX=852,CY=395,R=314,TAU=Math.PI*2, POINTER=Math.atan2(532-CY,599-CX), KEY='super-abonados-2027';
const art=new Image();art.src='assets/new-year-2027-vecindad.png';let fxTimers=[], audioNodes=new Set();let popupDismissed=false,ready=false,rotation=0,anim=null,particles=[],sound=true,audio=null,lastTick=-1;
const empty=()=>({all:[],pool:[],runners:[],candidate:null,winner:null,phase:'idle',deadline:0,history:[],pending:null,displayPool:null,displayRotation:0,confirmedSeconds:0});
let s=empty();try{const saved=JSON.parse(sessionStorage.getItem(KEY));if(saved&&Array.isArray(saved.pool)&&Array.isArray(saved.history))s={...empty(),...saved};}catch(e){}
function save(){try{sessionStorage.setItem(KEY,JSON.stringify(s));}catch(e){$('status').textContent='No se pudo guardar la sesión en este navegador.';}}
function norm(a){return (a%TAU+TAU)%TAU;}
function randomInt(n){const a=new Uint32Array(1), limit=4294967296-(4294967296%n);do{crypto.getRandomValues(a);}while(a[0]>=limit);return a[0]%n;}
function log(type,name){s.history.push({type,name,time:new Date().toISOString()});}
function tone(freq=450,duration=.10,volume=.045){if(!sound||!audio)return;try{const o=audio.createOscillator(),g=audio.createGain();o.type='triangle';o.frequency.value=freq;g.gain.setValueAtTime(volume,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);o.connect(g);g.connect(audio.destination);audioNodes.add(o);o.onended=()=>audioNodes.delete(o);o.start();o.stop(audio.currentTime+duration);}catch(e){}}
function unlock(){if(!sound)return;try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume();}catch(e){}}
function clearEffects(){fxTimers.forEach(clearTimeout);fxTimers=[];particles=[];for(const node of audioNodes){try{node.stop();}catch(e){}}audioNodes.clear();}
function later(fn,ms){fxTimers.push(setTimeout(fn,ms));}
function celebrate(){clearEffects();fireworksSound();const palette=['#ffd36b','#fff6cb','#3fffd0','#ff78b9','#9bcaff'];for(let k=0;k<10;k++){later(()=>{const x=120+Math.random()*(W-240),y=80+Math.random()*510,c=palette[k%palette.length];for(let i=0;i<85;i++){const a=i*TAU/85+Math.random()*.12,v=2+Math.random()*9;particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:65+Math.random()*65,color:c});}},k*330);} [523,659,784,1047].forEach((f,i)=>later(()=>tone(f,.28,.08),i*125));}
function spinClick(){tone(185,.045,.13);tone(950,.022,.07);}
function resetDraw(){if(!window.confirm('¿Resetear el sorteo? Se borrarán los resultados y se restaurará la lista completa.'))return;clearEffects();anim=null;rotation=0;lastTick=-1;popupDismissed=false;const names=[...s.all];s={...empty(),all:names,pool:[...names],phase:names.length>=3?'ready':'idle'};$('names').value=names.join('\n');updatePreview();save();renderControls();}
function finishSpin(){popupDismissed=false;if(!s.pending)return;const name=s.pending.name;s.pending=null;if(s.runners.length<2){s.displayPool=[...s.pool];s.displayRotation=rotation;s.runners.push(name);s.pool=s.pool.filter(n=>n!==name);log('Runner-up '+s.runners.length,name);s.phase=s.pool.length?'ready':'exhausted';tone(330,.2);}else{s.candidate=name;s.phase='countdown';s.deadline=Date.now()+60000;log('Ganador potencial',name);celebrate();}save();renderControls();}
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
  clearEffects();anim=null;rotation=0;lastTick=-1;popupDismissed=false;
  s={...empty(),all:names,pool:[...names],phase:'ready'};
  $('names').value=names.join('\n');updatePreview();save();renderControls();
}
function renderControls(){let text='GIRAR RULETA',disabled=false;switch(s.phase){case'idle':text='CARGA LOS ABONADOS';disabled=true;break;case'spinning':text='GIRANDO…';disabled=true;break;case'countdown':text='CONFIRMAR GANADOR';break;case'expired':text='TIEMPO AGOTADO';disabled=true;break;case'won':text='¡GANADOR CONFIRMADO!';disabled=true;break;case'exhausted':text='SIN ABONADOS';disabled=true;break;} $('action').textContent=text;$('action').disabled=disabled;$('hub').disabled=s.phase!=='ready';renderPopup();$('load').disabled=s.phase==='spinning';$('demo').disabled=s.phase==='spinning';$('status').textContent=`${s.pool.length} abonados disponibles · ${s.runners.length}/2 runner-ups · ${text}`;$('history').replaceChildren(...s.history.map(h=>{const li=document.createElement('li');li.textContent=`${h.type}: ${h.name}`;return li;}));}
const popup=$('winnerPopup'), popupCtx=$('popupFx').getContext('2d');
// Locate the overlay using the wheel center in the actual rendered canvas.
// The visual viewport accounts for iOS browser chrome, zoom and orientation.
function popupBounds(rect,viewport){
  const l=Math.max(rect.left,viewport.left),r=Math.min(rect.right,viewport.right);
  const t=Math.max(rect.top,viewport.top),b=Math.min(rect.bottom,viewport.bottom);
  const visibleWidth=Math.max(0,r-l),visibleHeight=Math.max(0,b-t);
  const bounds=visibleWidth>=120&&visibleHeight>=100?{l,r,t,b}:{
    l:viewport.left,r:viewport.right,t:viewport.top,b:viewport.bottom
  };
  const availW=Math.max(1,bounds.r-bounds.l-10),availH=Math.max(1,bounds.b-bounds.t-10);
  return {...bounds,width:Math.min(420,Math.max(210,rect.width*.39),availW),
    maxHeight:availH,tight:availH<265||rect.width<620,
    x:rect.left+(CX/W)*rect.width,y:rect.top+(CY/H)*rect.height};
}
function popupViewport(){
  const vv=window.visualViewport;
  const left=vv?.offsetLeft||0,top=vv?.offsetTop||0;
  return {left,top,right:left+(vv?.width||window.innerWidth),bottom:top+(vv?.height||window.innerHeight)};
}
function placeWinnerPopup(){
  if(!cv.getBoundingClientRect||!popup.style.setProperty)return;
  const rect=cv.getBoundingClientRect(),v=popupViewport();
  if(!rect.width||!rect.height||!Number.isFinite(v.right)||!Number.isFinite(v.bottom))return;
  const p=popupBounds(rect,v);
  popup.style.setProperty('--popup-width',p.width+'px');
  popup.style.setProperty('--popup-max-height',p.maxHeight+'px');
  popup.classList.toggle('tight',p.tight);
  // offsetWidth/Height exclude the reveal animation's scaling transform.
  const w=popup.offsetWidth||p.width,h=popup.offsetHeight||Math.min(190,p.maxHeight);
  const clamp=(value,a,b)=>a>b?(a+b)/2:Math.min(b,Math.max(a,value));
  popup.style.setProperty('--popup-x',clamp(p.x,p.l+w/2+5,p.r-w/2-5)+'px');
  popup.style.setProperty('--popup-y',clamp(p.y,p.t+h/2+5,p.b-h/2-5)+'px');
}
function placeIfOpen(){if(popup.open)placeWinnerPopup();}
window.addEventListener?.('resize',placeIfOpen);
window.addEventListener?.('orientationchange',placeIfOpen);
window.addEventListener?.('scroll',placeIfOpen,{passive:true,capture:true});
window.visualViewport?.addEventListener('resize',placeIfOpen);
window.visualViewport?.addEventListener('scroll',placeIfOpen);
document.addEventListener('fullscreenchange',()=>requestAnimationFrame(placeIfOpen));
if(typeof ResizeObserver!=='undefined')new ResizeObserver(placeIfOpen).observe(cv);
function updateClock(){
  const seconds=s.phase==='countdown'?Math.max(0,Math.ceil((s.deadline-Date.now())/1000)):0;
  const clock=`${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;
  if($('popupClock').textContent!==clock)$('popupClock').textContent=clock;
  $('timerFill').style.width=(seconds/60*100)+'%';
  popup.classList.toggle('urgent',seconds<=10);
}
function renderPopup(){
  const visible=['countdown','expired','won'].includes(s.phase)&&!popupDismissed;
  if(!visible){if(popup.open)popup.close();return;}
  const expired=s.phase==='expired',won=s.phase==='won';
  popup.dataset.phase=s.phase;
  $('popupTitle').textContent=expired?'¡TIEMPO AGOTADO!':won?'¡GANADOR CONFIRMADO!':'¡TENEMOS GANADOR!';
  $('popupName').textContent=s.winner||s.candidate||'';
  $('popupInstruction').textContent=expired?'¿A GIRAR DE NUEVO? El candidato se eliminará de este sorteo.':won?'¡Feliz Año Nuevo 2027!':'Responde en el chat antes de que termine el tiempo.';
  $('timerBlock').hidden=won;
  $('confirmWinner').hidden=expired||won;
  $('retry').hidden=!expired;
  $('closeWinner').hidden=!won;
  updateClock();
  if(!popup.open){
    // Compact mobile layouts may be scrolled while the wheel spins. Bring it back before displaying the result.
    if(window.innerWidth<=700&&cv.getBoundingClientRect){const r=cv.getBoundingClientRect();if(r.bottom>window.innerHeight||r.top<0)$('stage').scrollIntoView?.({block:'nearest',behavior:'auto'});}
    placeWinnerPopup();popup.showModal();
  }
  placeWinnerPopup();requestAnimationFrame(placeIfOpen);
}
popup.addEventListener('cancel',e=>e.preventDefault());
$('confirmWinner').onclick=confirm;
$('closeWinner').onclick=()=>{popupDismissed=true;renderPopup();};
$('hub').onclick=spin;
function fitText(text,x,y,max,size,color='#fff',align='center'){ctx.save();ctx.font=`900 ${size}px Arial, sans-serif`;while(ctx.measureText(text).width>max&&size>12){size--;ctx.font=`900 ${size}px Arial, sans-serif`;}if(ctx.measureText(text).width>max){while(text.length>1&&ctx.measureText(text+'…').width>max)text=text.slice(0,-1);text+='…';}ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(text,x,y);ctx.restore();}
function rounded(x,y,w,h,r){
  ctx.beginPath();ctx.roundRect(x,y,w,h,r);
}
function plate(x,y,w,h,label,value,accent){
  ctx.save();
  rounded(x,y,w,h,13);
  const bg=ctx.createLinearGradient(x,y,x+w,y+h);bg.addColorStop(0,'#183c31');bg.addColorStop(1,'#071c1a');ctx.fillStyle=bg;ctx.fill();
  ctx.strokeStyle=accent;ctx.lineWidth=2;ctx.stroke();
  fitText(label,x+w/2,y+16,w-22,17,'#d1e4da');
  fitText(value||'—',x+w/2,y+h-20,w-24,30,accent);
  ctx.restore();
}
function circle(x,y,r){ctx.beginPath();ctx.arc(x,y,r,0,TAU);}
function artworkPolygon(points){
  if(!ready)return;
  ctx.save();ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.clip();ctx.drawImage(art,0,0,W,H);ctx.restore();
}
function draw(){
  ctx.clearRect(0,0,W,H);
  if(ready)ctx.drawImage(art,0,0,W,H);else{ctx.fillStyle='#082822';ctx.fillRect(0,0,W,H);}
  // The original illustrated rim is preserved; only the participant sectors rotate.
  const pool=s.displayPool||(s.pool.length?s.pool:(s.phase==='idle'?Array.from({length:12},(_,i)=>`@Abonado${i+1}`):[])),n=pool.length;
  if(n){
    const step=TAU/n;
    for(let i=0;i<n;i++){
      const a=rotation+i*step,b=a+step,mid=a+step/2;
      ctx.beginPath();ctx.moveTo(CX,CY);ctx.arc(CX,CY,R,a,b);ctx.closePath();
      const selected=['countdown','expired','won'].includes(s.phase)&&pool[i]===s.candidate;
      const g=ctx.createRadialGradient(CX,CY,130,CX,CY,R);
      g.addColorStop(0,selected?'#e7cb81':i%2?'#174c46':'#203a42');
      g.addColorStop(1,selected?'#906623':i%2?'#0b8176':'#163c52');
      ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#e0c785';ctx.lineWidth=Math.min(2,step*24);ctx.stroke();
      if(n<=150){ctx.save();ctx.translate(CX,CY);ctx.rotate(mid);const flip=Math.cos(mid)<0;ctx.translate(229,0);if(flip)ctx.rotate(Math.PI);fitText(pool[i],0,0,143,Math.max(9,Math.min(28,step*165)),selected?'#fffbe8':'#fff');ctx.restore();}
    }
  }else{circle(CX,CY,R);ctx.fillStyle='#173b37';ctx.fill();}
  circle(CX,CY,R);ctx.strokeStyle='#d5b972';ctx.lineWidth=2;ctx.stroke();
  // Fixed portrait, independent of the rotation.
  if(ready){ctx.save();circle(CX,CY,145);ctx.clip();ctx.drawImage(art,0,0,W,H);ctx.restore();}
  else{circle(CX,CY,145);ctx.fillStyle='#b9a06b';ctx.fill();}
  // Restore the pointing hand in the foreground. The actual fingertip selects the sector.
  artworkPolygon([[458,568],[482,550],[520,542],[552,534],[585,528],[598,528],[606,533],[609,541],[604,550],[594,556],[550,570],[529,582],[518,597],[505,615],[476,647],[431,645]].map(([x,y])=>[x*W/1671,y*H/941]));
  if(n>150)fitText(`${n} abonados`,CX,CY+163,180,22,'#fff');
  // Broadcast graphics: no baked-in names or controls.
  ctx.save();
  const title=ctx.createLinearGradient(12,0,515,0);title.addColorStop(0,'#071b19ef');title.addColorStop(1,'#071b1900');ctx.fillStyle=title;ctx.fillRect(0,0,535,114);
  ctx.textAlign='left';ctx.textBaseline='middle';ctx.font='italic 900 44px Arial,sans-serif';ctx.fillStyle='#f5f7ed';ctx.fillText('SUPER ABONADOS',20,33);
  ctx.font='900 32px Arial,sans-serif';ctx.fillStyle='#f6db96';ctx.fillText('AÑO NUEVO 2027',22,78);
  ctx.restore();
  fitText('Alestra TV',1458,49,306,41,'#f8df9d');
  plate(1317,80,311,62,'RUNNER-UP #1',s.runners[0],'#eddb9d');
  plate(1317,150,311,62,'RUNNER-UP #2',s.runners[1],'#eddb9d');
  plate(1317,220,311,66,s.phase==='won'?'GANADOR CONFIRMADO':'GANADOR POTENCIAL',s.winner||s.candidate,'#a7efd7');
  const seconds=s.phase==='countdown'?Math.max(0,Math.ceil((s.deadline-Date.now())/1000)):s.phase==='expired'?0:s.phase==='won'?s.confirmedSeconds:60;
  const clock=`${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;
  plate(1317,294,311,64,'PARA RESPONDER',clock,seconds<=10?'#ff9d7d':'#f7edc6');
  // Lower-third show title and the interactive spin button, rendered on the broadcast canvas.
  ctx.save();
  const plaque=ctx.createLinearGradient(0,817,0,920);plaque.addColorStop(0,'#24463e');plaque.addColorStop(.48,'#0d2421');plaque.addColorStop(1,'#071716');
  rounded(20,819,520,96,12);ctx.fillStyle=plaque;ctx.fill();
  const trim=ctx.createLinearGradient(20,819,540,915);trim.addColorStop(0,'#e9c57b');trim.addColorStop(.42,'#ffedbb');trim.addColorStop(1,'#ae7931');ctx.strokeStyle=trim;ctx.lineWidth=3;ctx.stroke();
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.font='italic 900 44px Arial, sans-serif';
  ctx.strokeStyle='#081714';ctx.lineWidth=5;ctx.strokeText('LA PELUCA RULETA',280,852);ctx.fillStyle=trim;ctx.fillText('LA PELUCA RULETA',280,852);
  ctx.strokeStyle='#ba9d5a';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(48,878);ctx.lineTo(512,878);ctx.stroke();
  fitText('1° Y 2°: RUNNER-UPS   ·   3°: GANADOR',280,896,474,17,'#f3e5b1');
  ctx.restore();
  const action=$('action'), ax=560, ay=819, aw=510, ah=96;
  ctx.save();
  const goldButton=ctx.createLinearGradient(ax,ay,ax,ay+ah);
  goldButton.addColorStop(0,action.disabled?'#c1b18b':'#fff0bf');goldButton.addColorStop(.48,action.disabled?'#958362':'#e1b466');goldButton.addColorStop(1,action.disabled?'#82704f':'#b17830');
  ctx.shadowColor='#0009';ctx.shadowBlur=12;ctx.shadowOffsetY=4;rounded(ax,ay,aw,ah,12);ctx.fillStyle=goldButton;ctx.fill();ctx.shadowColor='transparent';ctx.strokeStyle='#fff1c7';ctx.lineWidth=2.5;ctx.stroke();
  fitText(action.textContent||'CARGA LOS ABONADOS',ax+aw/2,ay+ah/2,aw-30,action.disabled?28:38,'#10251c');
  ctx.restore();
}
function frame(now){if(anim){const t=Math.min(1,(now-anim.start)/anim.duration),e=1-Math.pow(1-t,4);rotation=anim.from+(anim.to-anim.from)*e;const sector=Math.floor(norm(POINTER-rotation)/(TAU/s.pool.length));if(sector!==anim.last){anim.last=sector;if(now-(anim.lastSound||0)>45){spinClick();anim.lastSound=now;}}if(t>=1){rotation=norm(anim.to);anim=null;finishSpin();}}
if(s.phase==='countdown'){updateClock();const sec=Math.ceil((s.deadline-Date.now())/1000);if(sec<=0)expire();else if(sec!==lastTick){lastTick=sec;if(sec<=10)tone(680,.08);}}
draw();fc.clearRect(0,0,W,H);popupCtx.clearRect(0,0,W,H);particles=particles.filter(p=>p.life>0);for(const p of particles){p.x+=p.vx;p.y+=p.vy;p.vy+=.065;p.vx*=.99;p.life--;fc.globalAlpha=Math.min(1,p.life/35);fc.fillStyle=p.color;fc.strokeStyle=p.color;fc.lineWidth=2.5;fc.beginPath();fc.moveTo(p.x-p.vx*3,p.y-p.vy*3);fc.lineTo(p.x,p.y);fc.stroke();fc.shadowBlur=9;fc.shadowColor=p.color;fc.beginPath();fc.arc(p.x,p.y,2.5,0,TAU);fc.fill();fc.shadowBlur=0;if(popup.open){popupCtx.globalAlpha=fc.globalAlpha;popupCtx.fillStyle=p.color;popupCtx.beginPath();popupCtx.arc(p.x,p.y,3.5,0,TAU);popupCtx.fill();}}fc.globalAlpha=1;popupCtx.globalAlpha=1;requestAnimationFrame(frame);}
$('action').onclick=()=>{unlock();if(s.phase==='ready')spin();else if(s.phase==='countdown')confirm();};$('resetDraw').onclick=resetDraw;$('retry').onclick=retry;$('load').onclick=loadList;$('demo').onclick=()=>{$('names').value=Array.from({length:12},(_,i)=>`@Abonado${i+1}`).join('\n');updatePreview();loadList();};$('sound').onclick=()=>{sound=!sound;$('sound').textContent=`Sonido: ${sound?'activado':'desactivado'}`;$('sound').setAttribute('aria-pressed',String(sound));if(sound)unlock();};$('full').onclick=async()=>{try{await $('stage').requestFullscreen();}catch(e){$('status').textContent='Pantalla completa no disponible; usa el modo de pantalla completa del navegador.';}};$('exitFull').onclick=()=>document.exitFullscreen();document.addEventListener('fullscreenchange',()=>{$('exitFull').hidden=!document.fullscreenElement;});$('export').onclick=()=>{const blob=new Blob([JSON.stringify(s.history,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='historial-alestra.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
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

        audioNodes.add(source);source.onended=()=>audioNodes.delete(source);source.start(audio.currentTime + i * 0.3);
    }
}
