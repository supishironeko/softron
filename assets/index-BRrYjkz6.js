(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e=[{id:`banana`,label:`Pisang`,price:0,value:15,emoji:`🍌`},{id:`apple`,label:`Apel`,price:5,value:22,emoji:`🍎`},{id:`watermelon`,label:`Semangka`,price:8,value:26,emoji:`🍉`},{id:`strawberry`,label:`Stroberi`,price:10,value:30,emoji:`🍓`},{id:`mango`,label:`Mangga`,price:12,value:35,emoji:`🥭`},{id:`bread`,label:`Roti`,price:15,value:40,emoji:`🍞`},{id:`pizza`,label:`Piza`,price:24,value:60,emoji:`🍕`},{id:`icecream`,label:`Es krim`,price:18,value:45,emoji:`🍦`}],t=[{id:`sun`,label:`Mentari`,slot:`shirt`,price:0,color:`#ffb31a`},{id:`mint`,label:`Daun mint`,slot:`shirt`,price:0,color:`#36c99a`},{id:`berry`,label:`Beri`,slot:`shirt`,price:55,color:`#ec5273`},{id:`sky`,label:`Langit`,slot:`shirt`,price:65,color:`#58b9fa`},{id:`stripe`,label:`Pelaut`,slot:`shirt`,price:120,color:`#357bcf`},{id:`cap`,label:`Topi merah`,slot:`hat`,price:75,color:`#f45144`},{id:`bucket`,label:`Topi pantai`,slot:`hat`,price:110,color:`#20b9a6`},{id:`crown`,label:`Mahkota`,slot:`hat`,price:350,color:`#ffbf24`},{id:`round`,label:`Kacamata bulat`,slot:`glasses`,price:60,color:`#674133`},{id:`star`,label:`Bintang`,slot:`glasses`,price:155,color:`#fc6599`},{id:`sunny`,label:`Kacamata hitam`,slot:`glasses`,price:95,color:`#253f5c`}],n=`softron.progress.v1`,r=6e4,i={hunger:5*r,fun:7*r,hygiene:9*r,energy:10*r},a=[`shirt`,`hat`,`glasses`],o=[{id:`eat`,title:`Beri makan Softron`,goal:1,reward:15},{id:`pet`,title:`Elus Softron 3 kali`,goal:3,reward:20},{id:`game`,title:`Selesaikan 1 permainan`,goal:1,reward:30}],s={pet:{fun:5,xp:3,message:`Hehe, geli!`},poke:{fun:1,message:`Cilukba!`},wave:{fun:2,message:`Hai juga!`},punch:{fun:-5,message:`Aduh! Elus saja, ya.`},jump:{fun:6,energy:-2,xp:2,message:`Hup! Tinggi sekali!`},talk:{fun:8,xp:4,message:`Aku bisa menirukanmu!`},wash:{hygiene:40,xp:6,message:`Segar sekali!`},dance:{fun:16,energy:-4,hygiene:-3,xp:5,message:`Ayo joget bareng!`},toilet:{hygiene:10,xp:2,message:`Lega sekali!`},brush:{hygiene:16,xp:3,message:`Gigiku bersih!`}};function c(e,t,n=2**53-1){return Number.isFinite(e)?Math.min(n,Math.max(0,Math.floor(e))):t}function l(e){let t=new Date(e);return Date.UTC(t.getFullYear(),t.getMonth(),t.getDate())/864e5}function u(e){return o.map(t=>{let n=Array.isArray(e)&&e.find(e=>e?.id===t.id),r=c(n?.progress,0,t.goal);return{...t,progress:r,claimed:r===t.goal&&n?.claimed===!0}})}function d(e){return 60+(e-1)*20}function f(e,n={}){let r=Math.max(1,c(n.level,1,1e5)),o=l(e),s=t.filter(e=>e.price===0||Array.isArray(n.owned)&&n.owned.includes(e.id)).map(e=>e.id),f={shirt:`sun`,hat:null,glasses:null};for(let e of a){let r=n.outfit?.[e];(r===null||s.includes(r)&&t.some(t=>t.id===r&&t.slot===e))&&(f[e]=r)}let m={name:`Softron`,level:r,nextXp:d(r),xp:c(n.xp,0,d(r)-1),coins:c(n.coins,250),sleeping:n.sleeping===!0,owned:s,outfit:f,hunger:67,fun:82,hygiene:76,energy:88,timers:{},day:o,quests:u(n.day===o?n.quests:null),lastDaily:c(n.lastDaily,null,o),streak:c(n.streak,0),persistent:!1};for(let t of Object.keys(i))m[t]=c(n[t],m[t],100),m.timers[t]=c(n.timers?.[t],e,e);return p(m),m}function p(e){e.dailyReady=e.lastDaily!==e.day,(e.lastDaily===null||e.day-e.lastDaily>1)&&(e.streak=0);let t=e.dailyReady?e.streak:Math.max(0,e.streak-1);e.dailyReward=30+Math.min(t,6)*5}var m=e=>({ok:!1,message:e});function h({storage:o,now:h=Date.now}={}){let g;try{o===void 0&&(o=globalThis.localStorage),g=JSON.parse(o?.getItem(n)??`null`)}catch{}let _=f(h(),g??{});function v(){try{return _.persistent=!0,o.setItem(n,JSON.stringify(_)),{ok:!0,message:`Progres tersimpan.`}}catch{return _.persistent=!1,m(`Progres hanya tersimpan selama sesi ini.`)}}function y(){let e=h(),t=l(e),n=!1;t!==_.day&&(_.day=t,_.quests=u(),p(_),n=!0);for(let[t,a]of Object.entries(i)){let i=t===`energy`&&_.sleeping;if(i&&_.energy===100)continue;let o=i?2e3:a,s=Math.min(360*r,e-_.timers[t]);if(s<0&&(_.timers[t]=e,n=!0),s<o)continue;let c=Math.floor(s/o);_.timers[t]=e-s%o,_[t]=i?Math.min(100,_[t]+c):Math.max(0,_[t]-c),n=!0}return n&&v(),{ok:!0,changed:n}}function b(e,{coins:t=0,xp:n=0,mission:r}={}){let i=_.quests.find(e=>e.id===r);i&&i.progress<i.goal&&i.progress++,_.xp+=n;let a=_.xp>=_.nextXp;return a&&(_.xp-=_.nextXp,_.level++,_.nextXp=d(_.level),t+=50,e=`Naik ke level ${_.level}! +50 koin`),_.coins+=t,v(),{ok:!0,message:e,coins:t,xp:n,levelUp:a}}function x(t,n){if(y(),_.sleeping&&t!==`wake`)return m(`Bangunkan aku dulu, ya!`);if(t===`sleep`||t===`wake`)return t===`wake`&&!_.sleeping?m(`Aku sudah bangun!`):(_.sleeping=t===`sleep`,_.timers.energy=h(),b(_.sleeping?`Selamat tidur, Softron!`:`Aku sudah bangun!`));if(t===`eat`){let t=e.find(e=>e.id===n);return t?_.hunger===100?m(`Aku masih kenyang!`):t.price>_.coins?m(`Koin belum cukup. Coba pisang gratis!`):(_.hunger=Math.min(100,_.hunger+t.value),_.hygiene=Math.max(0,_.hygiene-2),b(`Nyam! ${t.label} enak!`,{mission:`eat`,coins:0-t.price,xp:5})):m(`Pilih makanan dulu.`)}if(t===`game`){if(!n||typeof n.game!=`string`||!Number.isFinite(n.score))return m(`Hasil permainan tidak valid.`);let e=c(n.coins,0,30),t=c(n.xp,0,15);return _.fun=Math.min(100,_.fun+25),_.hygiene=Math.max(0,_.hygiene-4),_.energy=Math.max(0,_.energy-6),_.hunger=Math.max(0,_.hunger-5),b(`Seru! +${e} koin, +${t} XP`,{coins:e,xp:t,mission:`game`})}if(!Object.hasOwn(s,t))return m(`Aktivitas tidak tersedia.`);let r=s[t],a=!1;for(let e of Object.keys(i)){if(!r[e])continue;let t=c(_[e]+r[e],0,100);t>_[e]&&(a=!0),_[e]=t}return b(r.message,{xp:a?r.xp??0:0,mission:t})}function S(e){y();let n=t.find(t=>t.id===e);return n?_.owned.includes(e)?m(`Sudah ada di lemari.`):n.price>_.coins?m(`Koin belum cukup.`):(_.owned.push(e),b(`${n.label} masuk lemari!`,{coins:-n.price})):m(`Barang tidak tersedia.`)}function C(e){y();let n=a.find(t=>e===`none-${t}`);if(n)return _.outfit[n]=null,b(`Sudah dilepas.`);let r=t.find(t=>t.id===e);return!r||!_.owned.includes(e)?m(`Beli dulu di lemari.`):(_.outfit[r.slot]=e,b(`Cocok, kan?`))}function w(e){y();let t=_.quests.find(t=>t.id===e);return!t||t.progress<t.goal?m(`Selesaikan misinya dulu.`):t.claimed?m(`Hadiah sudah diambil.`):(t.claimed=!0,b(`Misi selesai! +${t.reward} koin`,{coins:t.reward,xp:10}))}function T(){return y(),_.dailyReady?(_.lastDaily=_.day,_.streak++,p(_),b(`Hari ke-${_.streak}! +${_.dailyReward} koin`,{coins:_.dailyReward})):m(`Kembali lagi besok, ya!`)}function E(){return Object.assign(_,f(h())),b(`Mulai lagi bersama Softron!`)}return y().changed||v(),{state:_,tick:y,act:x,buy:S,equip:C,claim:w,daily:T,reset:E,save:v}}var g={tap:[[570,780,.065,0,.065]],laugh:[[520,880,.1,0,.085],[620,970,.12,.13,.085],[740,540,.14,.29,.08]],eat:[[230,90,.11,0,.12,`triangle`],[390,190,.08,.12,.08,`triangle`],[240,480,.18,.21,.07]],wash:[[340,560,.11,0,.065],[470,810,.13,.08,.07],[650,1120,.14,.23,.06],[500,830,.11,.36,.055]],sleep:[[523,523,.48,0,.05],[392,392,.55,.23,.052],[262,262,.72,.52,.055]],wake:[[392,392,.24,0,.065],[523,523,.27,.12,.07],[784,784,.48,.24,.058]],coin:[[990,990,.12,0,.08],[1320,1320,.3,.08,.07]],reward:[[523,523,.27,0,.078],[659,659,.27,.09,.078],[784,784,.3,.18,.08],[1047,1047,.58,.29,.09],[1568,1568,.46,.3,.035]],buy:[[740,740,.13,0,.065],[555,555,.11,.075,.06],[1110,1110,.35,.16,.075]],dress:[[587,740,.15,0,.055],[880,1175,.21,.085,.06],[1175,1480,.2,.19,.032]],open:[[350,560,.13,0,.065],[560,700,.13,.065,.045]],close:[[600,330,.15,0,.06]],error:[[300,230,.13,0,.075,`triangle`],[245,165,.18,.14,.075,`triangle`]]},_={head:{tap:205,brush:.075,calls:[[.038,.19,240,425,312,.078]]},hand:{tap:260,brush:.11,calls:[[.04,.089,305,362,257,.061],[.145,.115,277,350,300,.051]]},foot:{tap:128,brush:.075,calls:[[.068,.145,310,231,160,.073]]},belly:{tap:158,brush:.048,calls:[[.035,.11,260,180,205,.082],[.16,.128,192,296,244,.059]]},tail:{tap:0,brush:.2,calls:[[.108,.207,228,315,424,.059]]},pet:{tap:0,brush:.19,calls:[[.068,.288,193,251,185,.055]]},poke:{tap:245,brush:.065,calls:[[.035,.13,235,362,329,.069]]},jump:{tap:135,brush:.145,calls:[[.055,.218,204,414,368,.069],[.291,.092,335,380,268,.048]]}};function v(e,{tap:t,brush:n,calls:r},i,a){let o=22050,s=.91+.18*a,c=1.065-.13*a,[l,u]=r.at(-1),d=e.createBuffer(2,Math.ceil((l+u)*o/c),o),f=d.getChannelData(0),p=d.getChannelData(1),m=2*Math.PI,h=c/o,g=0,_=0,v=0;for(let e=0;e*h<n;e++){let r=e*h;g+=.34*(Math.random()*2-1-g),_+=.25*(g-_),f[e]=_*.129*Math.sin(Math.PI*r/n),t&&(v+=m*t*s*(.39+.84*Math.exp(-38*r))/o,f[e]+=.106*Math.sin(v)*Math.sin(Math.PI*Math.min(.5,r*65))*Math.exp(-5*r/n))}for(let[e,t,n,i,a,c]of r){let r=0;for(let l=Math.ceil(e/h);l*h<e+t;l++){let u=(l*h-e)/t,d=Math.sin(Math.PI*u),p=n+(a-n)*u+(i-(n+a)/2)*d,g=1+.018*Math.sin(m*12*l*h);r+=m*p*s*g/o;let _=Math.sin(r)+.34*d*Math.sin(2*r)+.125*Math.sin(3*r);f[l]+=c*d*_}}let y=i===-1?-.17:i===1?.17:0;for(let e=0;e<f.length;e++)p[e]=f[e]*(1+y),f[e]*=1-y;return d}var y=[48,45,41,43,48,45,41,43],b=[[64,0,67,0,0,72,0,71],[0,69,0,64,0,60,0,0],[65,0,0,69,0,67,0,64],[62,0,0,0,67,0,0,0],[0,67,0,72,0,76,0,74],[0,72,0,69,0,64,0,0],[65,0,69,0,0,72,0,69],[67,0,0,62,0,0,0,0]],x=e=>440*2**((e-69)/12),S=7,C=`Aku belum dengar suaramu. Coba bicara lebih dekat, ya!`;function w(e,t,n,r,i,a,o,s=`sine`){let c=e.context,l=c.createOscillator(),u=c.createGain(),d=t+a;l.type=s,l.frequency.setValueAtTime(n,d),l.frequency.exponentialRampToValueAtTime(r,d+i),u.gain.setValueAtTime(0,d),u.gain.linearRampToValueAtTime(o,d+.009),u.gain.exponentialRampToValueAtTime(1e-4,d+i),l.connect(u).connect(e),l.start(d),l.stop(d+i+.01)}function T(e){let t=0;for(let n of e)t+=n*n;return Math.sqrt(t/e.length)}var E=.008;function D(e){let t=e.getChannelData(0),n=e.sampleRate,r=Math.min(t.length,n*S),i=Math.round(n*.02),a=[],o,s;for(let e=0;e<r;e+=i){let n=T(t.subarray(e,Math.min(e+i,r)));a.push(n),n<E||(o??=e,s=e+i)}if(o==null)return null;let c=a.filter(e=>e>=E).sort((e,t)=>e-t),l=Math.max(.018,c[Math.floor((c.length-1)*.9)]*1.15),u=Math.max(0,o/n-.12);return{from:u,duration:Math.min(r/n,s/n+.16)-u,levels:a,step:i/n,reference:l}}function O(e){switch(e.name){case`NotAllowedError`:case`SecurityError`:return`Izinkan mikrofon di pengaturan situs, lalu coba lagi.`;case`NotFoundError`:case`OverconstrainedError`:return`Mikrofon tidak ditemukan. Coba sambungkan dulu, ya!`;case`NotReadableError`:case`AbortError`:return`Mikrofon sedang bermasalah. Tutup aplikasi lain yang memakainya, lalu coba lagi.`;default:return`Mikrofon belum bisa dipakai. Ketuk lagi untuk mencoba.`}}function k(){let e,t,n,r,i,a=-1/0,o=new Set,s=!0,c=!1,l=!1,u=globalThis.document;function d(){if(!e||e.state===`closed`)return;let a=i||u?.hidden;if(t.gain.setTargetAtTime(s&&!a?1:0,e.currentTime,.012),n.gain.setTargetAtTime(c&&!a?1:0,e.currentTime,.04),!c||u?.hidden)clearInterval(r),r=void 0;else if(r==null){let t=0,i=e.currentTime,a=()=>{for(i=Math.max(i,e.currentTime);i<e.currentTime+.18;){let e=Math.floor(t/8),r=t%8,a=b[e][r];if(r===0||r===4){let t=x(y[e]+(r===4?7:0));w(n,i,t,t,1.2,0,.053)}if(a){let e=x(a);w(n,i,e,e,.84,0,.042),w(n,i,e*3,e*3,.19,0,.008)}t=(t+1)%64,i+=30/88}};a(),r=setInterval(a,100)}}function f(){if(!l){if(!e||e.state===`closed`){let r=globalThis.AudioContext||globalThis.webkitAudioContext;if(!r)return;try{e=new r,t=e.createGain(),n=e.createGain(),t.connect(e.destination),n.connect(e.destination),d()}catch{e=void 0;return}}if(e.state!==`running`)return e.resume?.().catch(()=>{})}}let p=()=>s&&!i&&!l&&!u?.hidden;function m(){a=-1/0;for(let e of o)e.onended=null,e.stop(),e.disconnect();o.clear()}async function h(n,r,i=Math.random()){if(!p()||!Object.hasOwn(_,n))return;let s=performance.now();if(s-a<145)return;let c=f();if(!e?.createBuffer||!e.createBufferSource||(a=s,c&&await c,!p()||e?.state!==`running`||a!==s||performance.now()-s>200))return;let l=Number.isFinite(i)?Math.min(1,Math.max(0,i)):.5,u=e.createBufferSource();u.buffer=v(e,_[n],r,l),u.connect(t),u.onended=()=>{o.delete(u),u.disconnect()},u.start(),o.add(u)}function k(n){if(n===`punch`)return h(`belly`);if(Object.hasOwn(_,n))return h(n);if(p()&&Object.hasOwn(g,n)&&(f(),e))for(let r of g[n])w(t,e.currentTime,...r)}function A(e){clearTimeout(e.deadline),clearInterval(e.meter),e.input?.disconnect(),e.input=null,e.analyser?.disconnect(),e.analyser=null;for(let t of e.stream?.getTracks()??[])t.stop();e.stream=null}function j(e,t){if(!e||e!==i)return;i=null;let n=e.recorder;if(n&&(n.ondataavailable=n.onstop=n.onerror=null,n.state!==`inactive`))try{n.stop()}catch{}if(A(e),e.source){e.source.onended=null;try{e.source.stop()}catch{}e.source.disconnect()}d(),e.onLevel?.(0),e.onState?.(`idle`),t&&e.onError?.(t)}function M(e){let t=new Float32Array(e.analyser.fftSize),n=!1,r=0,a=performance.now();e.meter=setInterval(()=>{if(e!==i||!e.recording)return;e.analyser.getFloatTimeDomainData(t);let o=T(t),s=Math.max(0,o-E);e.onLevel?.(Math.sqrt(s/(s+.07)));let c=performance.now();o>(n?E:.01)?(a=c,r+=o>.021?2:1,r>=6&&(n=!0)):(r=0,n&&c-a>=950&&I())},32)}function N(t,n,r){if(!t.onLevel)return;let a=r,o=0;t.meter=setInterval(()=>{if(t!==i)return;let s=e.getOutputTimestamp?.().contextTime??e.currentTime;if(s<=a)return;let c=(n.from+(s-r)*t.source.playbackRate.value)/n.step-.5,l=Math.floor(c),u=c-l,d=(1-u)*(n.levels[l]??0)+u*(n.levels[l+1]??0),f=Math.max(0,d-E)/(n.reference-E),p=Math.sqrt(Math.min(1,f)),m=p>o?.014:.036;o+=(p-o)*(1-Math.exp(-(s-a)/m)),a=s,t.onLevel(o<.015?0:o)},20)}async function P(t,n){if(i===t){t.recording=!1,A(t);try{let r=await new Blob(n,{type:t.recorder.mimeType}).arrayBuffer();if(i!==t)return;let a=await e.decodeAudioData(r);if(i!==t)return;let o=D(a);if(!o)return j(t,C);if(e.state!==`running`){if(e.resume().catch(()=>{}),await new Promise(e=>setTimeout(e,200)),i!==t)return;if(e.state!==`running`)return j(t,`Ketuk mikrofon lagi untuk mengaktifkan suara.`)}let s=t.source=e.createBufferSource();s.buffer=a,s.playbackRate.value=1.33,s.connect(e.destination),s.onended=()=>j(t);let c=e.currentTime;s.start(c,o.from,o.duration),N(t,o,c),t.onState?.(`playing`)}catch{j(t,`Rekamannya belum bisa diputar. Coba bicara lagi, ya!`)}}}async function F(t={}){if(l)return;j(i),m();let n=i={...t};if(n.onState?.(`requesting`),globalThis.isSecureContext===!1)return j(n,`Buka Softron lewat HTTPS agar mikrofon bisa dipakai.`);if(f(),!e||!globalThis.navigator?.mediaDevices?.getUserMedia||!globalThis.MediaRecorder)return j(n,`Peramban ini belum mendukung perekaman suara.`);d();try{let t=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:!0,noiseSuppression:!0,autoGainControl:!0}});if(i!==n){for(let e of t.getTracks())e.stop();return}n.stream=t;let r=n.recorder=new MediaRecorder(t),a=[];r.ondataavailable=e=>{e.data.size&&a.push(e.data)},r.onstop=()=>P(n,a),r.onerror=()=>j(n,`Rekaman terhenti. Coba nyalakan mikrofon lagi.`),n.input=e.createMediaStreamSource(t),n.analyser=e.createAnalyser(),n.analyser.fftSize=2048,n.input.connect(n.analyser),r.start(),n.recording=!0,n.deadline=setTimeout(I,1e3*S),M(n),n.onState?.(`recording`)}catch(e){j(n,O(e))}}function I(){if(i?.recording){i.recording=!1;try{i.recorder.state!==`inactive`&&i.recorder.stop()}catch{return j(i,`Rekaman terhenti. Coba nyalakan mikrofon lagi.`)}A(i),i.onLevel?.(0)}}function L(){u.hidden?(m(),j(i)):c&&f(),d()}return u?.addEventListener(`visibilitychange`,L),{unlock:f,play:k,react:h,startVoice:F,stopVoice:I,cancelVoice:()=>j(i),setSound(e){s=!!e,s||m(),d()},setMusic(e){c=!!e,c&&f(),d()},dispose(){l=!0,c=!1,m(),j(i),clearInterval(r),u?.removeEventListener(`visibilitychange`,L),e&&e.state!==`closed`&&e.close().catch(()=>{})}}}var A=e=>e.split(` `).map((e,t,n)=>`<stop offset="${t/(n.length-1)}" stop-color="#${e}"/>`).join(``),j=(e,t,n=0,r=1)=>`<linearGradient id="${e}" x1="0" y1="0" x2="${n}" y2="${r}">${A(t)}</linearGradient>`,M=(e,t,n=.3,r=.18,i=.8)=>`<radialGradient id="${e}" cx="${n}" cy="${r}" r="${i}">${A(t)}</radialGradient>`,N=e=>e.startsWith(`#`)||e===`none`?e:`url(#${e})`,P=(e,t,n=1)=>`<path d="${e}" fill="${N(t)}" opacity="${n}"/>`,F=(e,t,n,r=1,i=``)=>`<path d="${e}" fill="none" stroke="${N(t)}" stroke-width="${n}" opacity="${r}" ${i?`stroke-dasharray="${i}"`:``}/>`,I=(e,t,n,r,i,a=1)=>`<ellipse cx="${e}" cy="${t}" rx="${n}" ry="${r}" fill="${N(i)}" opacity="${a}"/>`,L=(e,t)=>`<g transform="${e}">${t}</g>`,ee=(e,t=.5,n=10)=>`<g transform="translate(0 ${n})" filter="url(#blur)" opacity="${t}">${e}</g>`,R=(e,t=`#ffefe0`)=>F(e,`#421318`,4,.34,`7 6`)+L(`translate(0 -1.5)`,F(e,t,2.1,.7,`7 6`)),te=(e,t,n)=>L(`translate(${e} ${t}) scale(${n})`,P(`M0 -32 Q1 -1 25 0 Q1 1 0 32 Q-1 1 -25 0 Q-1 -1 0 -32`,`#fff`)),ne=`
  <filter id="blur" x="-30%" y="-70%" width="160%" height="240%">
    <feGaussianBlur stdDeviation="7"/>
  </filter>
  <pattern id="fabric" width="5" height="5" patternUnits="userSpaceOnUse">
    <path d="M0 5L5 0 M-1 1L1 -1 M4 6L6 4" stroke="white" opacity=".65"/>
    <path d="M1 0L5 4 M0 4L1 5" stroke="#260204" opacity=".8"/>
  </pattern>
  ${j(`gold`,`a84210 ffae13 fff8a9 ffc533 ff9812 ffed81 cc5708`,1,.1)}
  ${j(`edge`,`ffef7e fff9c7 ffb923 db6107 822702`)}
  ${M(`bead`,`fffde6 ffff73 ffb70a eb7200 95320a`,.27,.22,.82)}
`;function re(){let e=`M256 236C269 23 400 -100 570 -103C762 -107 871 28 881 236Q855 255 807 219Q517 118 300 237Q271 250 256 236Z`,t=`M271 209C358 116 504 95 659 121C793 144 818 203 769 210C709 220 659 169 485 194C354 212 278 289 234 265C209 251 234 230 271 209Z`,n=`M522 -51Q529 -68 538 -51L556 -14 601 -7Q614 -4 604 7L572 38 580 79Q581 95 566 88L528 69 489 89Q475 95 478 81L485 37 454 7Q442 -5 458 -8L503 -14Z`;return[M(`red`,`ff9960 ff553a ed2823 c31521 780c24`,.22,.25,.78)+j(`brim`,`ff854c ff4c31 f72b1f bb0c20`,.3,1)+j(`binding`,`ff9a62 ff603b c21120 7d091e`)+j(`ivory`,`ffffff fffdeb ffecc6 f3ad80`,.3,1),L(`rotate(-3 568 120)`,ee(P(`M283 213Q541 101 856 219Q771 251 624 213Q471 182 278 265Z`,`#431210`),.46,7)+P(e,`red`)+P(e,`fabric`,.15)+P(`M569 -101Q756 -82 722 179Q795 185 878 236Q844 -98 569 -101`,`#630419`,.2)+F(`M265 169C294 5 410 -102 567 -100`,`#ffdf91`,6,.8)+F(`M570 -100C443 -109 351 50 352 172M570 -100C698 -86 740 64 722 152`,`#87081f`,5,.5)+R(`M561 -93C438 -90 363 55 362 165M580 -90C688 -72 725 63 711 149`,`#ffb79c`)+F(`M567 -88L538 -45M526 70L519 122`,`#89111a`,4,.4)+P(`M541 -94C539 -128 606 -128 606 -94Q571 -102 541 -94`,`red`)+F(`M549 -106Q561 -117 580 -115`,`#ffd68d`,3.5,.9)+[339,774].map((e,t)=>L(`translate(${e} ${t?2:15}) rotate(${t?-28:34})`,I(0,0,10,14,`#ff9b72`,.65)+I(0,-2,10,13,`#ac1620`)+I(0,-1,6,9,`#650a1b`))).join(``)+ee(P(n,`#470214`),.4,6)+F(n,`#a22014`,12)+F(n,`gold`,8)+P(n,`ivory`)+P(n,`fabric`,.2)+F(n,`#fff8d4`,4,.9,`2 4`)+L(`translate(0 8)`,P(t,`#790b1b`))+F(t,`binding`,8)+P(t,`brim`)+P(t,`fabric`,.17)+F(`M241 232C336 154 450 115 578 118`,`#ffac68`,5,.87)+R(`M239 249C271 274 369 199 491 182C632 159 714 204 767 197`)+R(`M250 239C280 253 368 188 489 171C630 148 715 192 762 185`,`#ffae97`))]}function ie(){let e=`M277 156L330 -24C340 -71 449 -99 571 -99C709 -99 800 -78 813 -23L868 160Q589 71 277 156Z`,t=`M280 137L299 70C396 20 728 11 844 69L865 146Q578 77 280 137Z`,n=`M267 151C333 89 778 74 877 151L939 243Q956 273 919 266C809 246 788 174 573 182C365 183 327 257 218 267Q178 270 203 235Z`,r=`M219 244C343 224 353 164 575 164C782 160 808 214 919 245`,i=Array.from({length:5},(e,t)=>L(`rotate(${72*t})`,P(`M-4 6C-49 -18 -31 -76 0 -58C38 -75 40 -19 -4 6Z`,`petal`)+F(`M-1 -9Q-9 -33 -1 -46`,`#fffcc8`,3,.32))).join(``);return[j(`aqua`,`69ffda 36e5c8 1cbfb3 149d9f 016b7e 004465`,1,.14)+M(`turquoise`,`90ffdf 34e1c9 14b5b1 008595 014a69`,.25,.16,.86)+j(`ribbon`,`ffeca0 ffd528 ffac15 ff7724 dc4913`,1,.12)+j(`petal`,`fffab8 ff9e7e fe4b54 cd1744`,.14,1)+j(`palm`,`d3fe54 79c332 208140 086548`,.9,.38),ee(P(`M255 204Q556 43 901 206Q806 236 724 210Q544 176 401 225Q306 259 255 245Z`,`#34111a`),.48,14)+P(`M208 257Q280 287 331 234L332 185ZM934 258Q881 286 824 236L839 181Z`,`#04546b`)+P(e,`turquoise`)+P(e,`fabric`,.18)+F(`M326 0Q375 -65 566 -60Q761 -67 817 2M394 -77Q462 -92 539 -90`,`#9affde`,5,.64)+R(`M342 -9Q391 -73 566 -70Q749 -75 808 -11M470 -59L454 42M687 -53L702 41`,`#bdfff0`)+F(`M329 -13L308 59`,`#c7ffe4`,5,.9)+P(t,`ribbon`)+P(t,`fabric`,.22)+R(`M303 80C412 28 739 24 841 78`)+F(`M300 93C431 40 724 39 844 91`,`#fff1a9`,9)+F(`M290 111C418 57 724 52 852 108`,`#e65c21`,8,.8)+F(n,`#03586b`,9)+P(n,`aqua`)+P(n,`fabric`,.23)+F(`M202 234L270 150C323 113 480 97 569 99`,`#bcffdf`,5,.89)+F(`M209 257C330 243 356 174 575 175C777 169 816 233 929 256`,`#77f7de`,4,.58)+R(r,`#aaffd6`)+L(`translate(0 -18)`,R(r,`#77ffdd`))+L(`translate(768 77) rotate(-12)`,P(`M0 0Q52 -117 117 -91Q108 -34 0 0M0 0Q70 -62 133 -7Q73 43 0 0`,`palm`)+F(`M15 -10L100 -78M15 -2L114 -8`,`#eeff9b`,3,.62)+ee(I(0,0,57,51,`#591622`),.48,12)+i+I(1,1,21,21,`#af2138`,.58)+I(0,-2,18,18,`bead`)+I(-5,-8,6,5,`#fffcca`))]}function ae(){let e=`M376 133L321 -51Q393 -9 428 33Q459 58 490 21L574 -115L665 21Q695 58 731 25L821 -52L780 140Q570 69 376 133Z`,t=`M366 104Q579 36 788 104M374 169Q577 105 780 169`,n=`M0 -58L45 -5 0 54 -45 -5Z`;return[j(`metal`,`ad3705 ffa711 fffabd ffe256 ff9b00 d84d03 ffac0f ffec67 a33803`,1,.3)+j(`gem`,`d6ffff 4efff8 06a1df 1744ad 271876`,.2,1)+M(`ruby`,`fff7cf ff5879 f20c48 940327 540422`),L(`rotate(-6 577 130)`,ee(P(`M385 124Q589 84 775 146L774 184Q568 135 387 180Z`,`#34080d`),.6,12)+F(e,`#8a3006`,11)+F(e,`edge`,8)+P(e,`metal`)+P(`M338 -26L398 100 364 108ZM573 -105L635 77 664 33ZM816 -43L737 102 786 107Z`,`#a84808`,.48)+F(`M325 -42L370 104M343 -30L432 48Q468 68 496 25L574 -105`,`#fff7b8`,7,.92)+F(`M753 16L815 -39L795 53`,`#fffbb1`,5,.78)+P(`M364 102Q579 40 789 102L780 174Q577 113 375 174Z`,`gold`)+F(t,`#882405`,27)+F(t,`edge`,22)+L(`translate(0 -6)`,F(t,`#fff1a2`,5,.95))+[[323,-51,27],[575,-113,30],[821,-51,27]].map(([e,t,n])=>I(e,t+2,n+2,n+2,`#ad4615`)+I(e,t,n,n,`bead`)+I(e-9,t-9,8,6,`#fffee7`)).join(``)+[[409,124,13],[470,111,21],[518,104,10],[637,104,10],[685,111,21],[746,124,13]].map(([e,t,n])=>I(e,t+2,n+4,n+4,`#ad4d0b`)+I(e,t,n+3,n+3,`edge`)+I(e,t,n-2,n-2,n===21?`ruby`:`bead`)).join(``)+L(`translate(576 59)`,ee(P(n,`#751406`),.68,9)+F(n,`#b44e06`,21)+F(n,`edge`,16)+P(n,`gem`)+P(`M-45 -5L0 -58 -16 -4 0 54Z`,`#c4ffff`,.61)+P(`M45 -5L0 -58 18 -5 0 54Z`,`#2816be`,.54)+P(`M-45 -5L0 10 45 -5 0 54Z`,`#002084`,.44)+P(`M-33 -12L-16 -7 0 -53Z`,`#ffffeb`,.79))+te(404,84,1.08)+te(596,18,.83)+te(324,-62,.94))]}var oe={round:{shape:`M-103 0A103 103 0 1 0 103 0A103 103 0 1 0 -103 0Z`,color:`ffc085 93552d 462014 2b1515 96522d 461c12`,edge:`#331511`,tint:`95dded f1f5ff e7a16c`,opacity:.15,rim:21,bridge:`M547 378Q580 352 613 378`,arm:`M235 330Q258 350 341 374`},star:{shape:`M-13 -108Q0 -132 13 -108L44 -50 107 -41Q135 -37 114 -15L68 24 79 78Q84 108 58 94L0 67 -58 94Q-84 108 -79 78L-68 24 -114 -15Q-135 -37 -107 -41L-44 -50Z`,color:`fff09d ffb0ca ff508c f5217f ff79ce b52484`,edge:`#a21459`,tint:`6e48d7 ea62e4 ffb1a7`,opacity:.27,rim:21,bridge:`M558 366Q580 350 602 366`,arm:`M235 325Q269 348 331 361`},sunny:{shape:`M-113 -59Q-116 -76 -99 -80C-42 -95 52 -90 100 -66Q115 -58 110 -30C101 30 88 72 43 83Q-4 93 -56 79Q-96 64 -105 14Z`,color:`97b2d0 3f5570 111a2f 161e32 374769 171424`,edge:`#0c0f20`,tint:`090e25 14203a 2a3f62 404978 996985`,opacity:.965,rim:24,bridge:`M548 343Q580 330 612 343`,arm:`M233 315Q283 322 339 337`}};function se(e){let{shape:t,color:n,edge:r,tint:i,opacity:a,rim:o,bridge:s,arm:c}=oe[e],l=e===`sunny`,u=e===`star`,d=(e,t)=>L(`translate(${e} 392) scale(${t?-1:1} 1)`,`<g clip-path="url(#lens)">`+L(`scale(${t?-1:1} 1)`,P(`M-114 -110H98Q-12 -41 -120 2Z`,`#b0ebff`,l?.15:.21)+P(`M-43 -104H-15L-103 18H-130ZM-4 -106H8L-89 29H-101Z`,`#fff`,l?.23:.29)+P(`M-87 76Q-22 9 115 -5L108 114H-71Z`,`#c0a3ff`,l?.1:.04))+`</g>`),f=e=>L(`translate(445 392)`,e)+L(`translate(715 392) scale(-1 1)`,e),p=F(c,r,30)+F(c,`frame`,24)+L(`translate(0 -7)`,F(c,`#ffffff`,3.5,.45)),m=F(t,r,o+5),h=e===`round`?`edge`:`frame`;return[j(`frame`,n,.07,1)+j(`tint`,i,.16,1)+`<clipPath id="lens">${P(t,`#fff`)}</clipPath>`,ee(f(m)+F(s,`#1b0c16`,22),.54,13)+p+L(`translate(1160 0) scale(-1 1)`,p)+F(s,r,24)+F(s,h,18)+L(`translate(0 -5)`,F(s,`#fff8de`,3,.77))+f(P(t,`tint`,a))+d(445,!1)+d(715,!0)+f(L(`translate(0 5)`,m)+m+F(t,`frame`,o)+L(`translate(0 -5)`,F(t,`#fff4e3`,3.2,u?.51:.25))+L(`translate(0 5)`,F(t,r,2.5,.34))+(u?te(-45,-52,.83)+te(66,88,.48):l?I(-104,-56,10,6,`edge`)+F(`M-84 -80Q-20 -91 23 -85`,`#f5ffff`,3.5,.7):I(-101,-19,10,15,`edge`)+I(-102,-21,6,6,`bead`)+F(`M-90 -58Q-69 -90 -37 -99`,`#fff6d8`,3,.61)))]}var ce={cap:re,bucket:ie,crown:ae};function le(e){let t=Object.hasOwn(ce,e)?ce[e]():Object.hasOwn(oe,e)?se(e):null;if(!t)return``;let[n,r]=t;return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -150 1254 850" width="1254" height="850" stroke-linejoin="round" stroke-linecap="round"><defs>${ne}${n}</defs>${r}</svg>`}var ue={banana:[`#fffda4`,`#ffdf27`,`#ffae0e`,`#eb7a0c`],apple:[`#ffad67`,`#ff5443`,`#f1203c`,`#bd1339`],leaf:[`#e5ff76`,`#9be234`,`#4eb93c`,`#218545`],rind:[`#adf44c`,`#73d833`,`#3ec148`,`#088653`],melon:[`#ffa689`,`#ff6762`,`#ff394a`,`#f7224c`],berry:[`#ffad7c`,`#ff5351`,`#fd243d`,`#c5153f`],mango:[`#fff782`,`#ffdb28`,`#ff9921`,`#f44222`],crust:[`#fff19a`,`#ffc151`,`#f59724`,`#cc5616`],crumb:[`#fffde1`,`#ffedb2`,`#ffda84`,`#eba146`],cheese:[`#fff783`,`#ffda40`,`#ffad19`,`#fa7817`],salami:[`#ff8566`,`#f64d2a`,`#e2311b`,`#b51e19`],cream:[`#fff`,`#fff5e4`,`#ffdfc1`,`#eca783`],sorbet:[`#fff1ed`,`#ffacca`,`#ff699e`,`#dd4584`]};function z(e){return ue[e]?`url(#${e})`:e}function B(e,t,n,r=2.7){return`<path d="${e}" fill="${z(t)}"${n?` stroke="${n}" stroke-width="${r}"`:``}/>`}function V(e,t,n,r,i,a=0){return`<ellipse cx="${e}" cy="${t}" rx="${n}" ry="${r}" fill="${z(i)}" transform="rotate(${a} ${e} ${t})"/>`}var H=(e,t,n)=>B(e,`none`,t,n),de=(e,t)=>`<g transform="rotate(${e} 50 50)">${t}</g>`,fe=`#246832`,pe=`#944419`,me=`#a81b35`,he={banana:B(`M9 54Q11 50 17 54C35 64 58 48 64 29Q66 23 61 15Q60 12 64 10L70 8Q74 7 75 11L78 22C97 39 86 71 60 83Q34 95 13 68Q5 64 9 54Z`,`banana`,pe)+B(`M76 22C86 52 54 87 20 71C48 97 101 57 76 22Z`,`#ffbe10`)+H(`M17 62Q32 74 55 59Q71 48 74 29`,`#f4a312`,2.5)+H(`M25 61Q48 64 62 44`,`#fffba3`,4.6)+H(`M68 20L66 14`,`#fffba3`,3)+B(`M61 13Q63 10 72 8L74 12Q67 12 63 16Z`,`#805129`,`#743914`,1.7)+B(`M10 53Q14 52 17 56L13 65Q5 62 10 53Z`,`#764223`,`#643419`,1.8)+V(65,69,2,1.5,`#bf6017`,-25)+V(70,64,1.3,1.6,`#bf6017`),apple:B(`M49 32C65 17 90 29 89 54C88 71 75 96 57 89Q50 86 44 90C28 96 12 73 11 54C9 31 29 20 49 32Z`,`apple`,me)+B(`M24 76Q36 88 47 83Q53 80 61 83Q70 85 80 73Q69 91 57 87Q51 84 43 87Q33 91 24 76Z`,`#f63442`)+H(`M38 35Q49 41 60 34`,`#ad2631`,3.6)+B(`M47 37Q49 21 39 14Q37 11 41 9Q45 7 48 11Q56 21 52 37Z`,`#b76a24`,`#703516`,2.4)+B(`M52 25Q53 5 82 9Q77 31 52 25Z`,`leaf`,fe)+H(`M54 24Q63 17 73 14`,`#528d26`,2)+V(28,42,8.6,4.9,`#fff2cc`,-44)+V(21,53,2.8,3,`#ffd3bb`)+H(`M76 65Q74 71 70 74`,`#ff6463`,2.8),watermelon:de(-9,B(`M7 53L46 13Q50 9 54 13L93 53Q96 56 94 61C78 101 23 101 6 61Q4 56 7 53Z`,`rind`,fe)+B(`M12 66L19 70L24 79Q17 75 12 66ZM32 76L39 78L42 88L36 86ZM57 78L64 77L61 87L55 88ZM80 70L88 65Q85 72 75 78Z`,`#158846`)+B(`M7 55L47 13Q50 10 53 13L93 55C78 91 22 91 7 55Z`,`#eaff9b`)+B(`M10 52L46 13Q50 9 54 13L90 52C74 82 26 82 10 52Z`,`melon`,`#d12d35`,1.8)+H(`M23 45L46 21`,`#ffceac`,3.8)+V(19,50,2,2,`#ffcfb3`)+[[34,50,32],[50,57,0],[66,50,-32],[51,36,0]].map(([e,t,n])=>V(e,t,3.2,5.8,`#472135`,n)+V(e-.6,t-1.8,1,1.5,`#ae7370`,n)).join(``)),strawberry:de(12,B(`M48 23C23 18 8 36 18 58Q29 83 46 91C57 97 76 73 83 55C92 33 72 17 48 23Z`,`berry`,me)+B(`M48 22Q45 13 49 8Q51 5 55 7L57 10Q52 14 53 21Q65 11 75 16L65 22Q77 23 82 34Q72 30 61 31L65 42Q54 41 49 31Q43 41 32 40L37 30L18 33Q22 23 35 22L26 15Q36 12 48 22Z`,`leaf`,fe,2.5)+H(`M29 27L40 25M50 26L58 35M56 23L65 19`,`#dbff80`,2.3)+[[24,49,-20],[38,48,0],[53,45,0],[70,48,15],[32,62,-22],[47,59,0],[63,61,17],[43,74,-12],[55,76,13]].map(([e,t,n])=>V(e,t,2.6,4,`#ca1735`,n)+V(e,t+.9,1.8,2.9,`#ffe686`,n)).join(``)+V(27,39,5.8,3.3,`#fff4d5`,-32)+V(32,44,1.9,2,`#ffd5b8`)),mango:B(`M61 23Q61 14 54 10Q52 8 56 6Q65 8 67 22Z`,`#b16a27`,`#73371b`,2.2)+B(`M63 20C87 23 95 50 77 72C65 87 40 97 17 85Q10 81 17 73Q24 64 26 49C27 32 42 16 63 20Z`,`mango`,`#b94714`)+B(`M59 86Q77 75 83 56Q71 80 38 85Q49 88 59 86Z`,`#ffad19`)+B(`M63 19Q35 -3 9 27Q31 42 63 19Z`,`leaf`,fe)+H(`M58 19Q36 18 19 27`,`#4b922c`,2.3)+H(`M35 16Q24 18 18 24`,`#e6ff8d`,2.4)+V(42,39,9.8,5.2,`#fffbc3`,-47)+V(34,51,2.6,3.2,`#fff4ae`)+V(70,52,1.9,1.8,`#e4661e`)+V(76,47,1.2,1.4,`#e4661e`)+V(67,59,1.2,1.3,`#e4661e`),bread:de(-9,B(`M17 30Q20 10 54 11C89 10 101 32 84 47L84 78Q84 89 66 89L25 86Z`,`crust`,pe)+B(`M76 39L84 46L84 78Q84 87 72 87Z`,`#c65d17`)+B(`M17 47Q3 39 11 25C20 8 62 7 76 23Q89 38 74 48L74 80Q74 89 65 89L24 89Q15 89 15 80Z`,`crust`,pe)+B(`M23 44Q9 36 20 26Q39 12 63 24Q82 35 67 44L67 78Q67 82 62 82H27Q22 82 22 77Z`,`crumb`,`#d47721`,2.2)+H(`M21 34Q27 24 42 24`,`#fffde5`,4.6)+[[31,42,3],[39,36,1.8],[52,47,3.1],[58,38,2],[32,67,2.3],[38,72,1.8],[58,69,3]].map(([e,t,n])=>V(e,t+1,n,n,`#fff1b6`)+V(e,t,n,n-.3,`#efb95f`)).join(``)+H(`M30 17Q42 14 54 17`,`#ffe889`,2.8)),pizza:de(15,B(`M14 32Q47 11 85 31L56 89Q50 100 44 89Z`,`crust`,pe)+B(`M14 32Q51 8 86 31L74 52L70 54L70 64Q68 72 63 67L62 63L54 80Q50 88 46 80L33 58L32 65Q29 71 24 65V51Z`,`cheese`,`#be5014`,2.4)+B(`M13 37Q5 35 10 23C20 5 73 4 89 23Q94 30 87 36Q84 39 79 35Q51 21 19 36Q16 38 13 37Z`,`crust`,pe)+H(`M17 25Q26 16 49 16`,`#fff29c`,4.6)+V(60,16.5,4.2,1.9,`#ffeca2`,5)+[[35,41,9],[62,39,8.5],[50,62,9]].map(([e,t,n])=>V(e,t+1,n+1.5,n+1,`#ed7d19`)+V(e,t,n+1,n,`#ad3513`)+V(e,t-.6,n-.6,n-1.2,`salami`)+V(e-2.5,t-3,1.9,1.4,`#ffb282`,-27)+V(e+3,t,1.4,1.2,`#ff9353`)).join(``)+B(`M42 53Q36 45 47 44Q50 50 42 53ZM58 51Q67 47 65 56Q58 57 58 51Z`,`leaf`,fe,1.5)+H(`M28 55V62M45 57L48 56`,`#fff49d`,2.8)),icecream:de(7,B(`M25 49H75L54 92Q50 98 46 92Z`,`crust`,pe)+H(`M32 61L52 90M46 59L59 77M59 59L63 67M68 61L48 90M54 59L41 77M41 59L37 67`,`#c86920`,2.5)+H(`M33 60L52 87M47 59L58 74M66 61L49 85M53 59L42 74`,`#ffdb73`,1.6)+B(`M25 46Q20 55 26 58Q32 63 37 57Q45 66 55 59Q64 66 69 58Q77 61 79 53Q80 45 72 41Z`,`cream`,`#a74b30`,2.5)+B(`M24 36C27 8 73 9 77 36Q88 48 78 52Q72 54 67 49Q63 49 63 57Q62 64 55 61Q52 60 52 53Q48 48 44 50Q38 56 31 50C20 56 11 44 24 36Z`,`sorbet`,`#ac2a51`)+B(`M40 18Q49 13 63 20Q76 27 68 31Q64 34 59 29L58 37Q55 43 50 38Q48 33 46 31L39 34Q35 35 32 31Q29 25 40 18Z`,`#9b442c`,`#6d2d22`,2)+H(`M56 17Q55 9 64 5`,`#70431d`,2.8)+V(51,16,10,9,me)+V(51,16,8.4,7.5,`apple`)+V(48,13.5,3.2,1.8,`#fff3cd`,-25)+H(`M31 36L28 41M70 36L74 41`,`#fff1ce`,3.8)+H(`M37 39L40 42M61 42L64 40`,`#079b91`,3.3)+H(`M48 43L45 45M65 33L63 35`,`#fff036`,3.3))},ge=0;function _e(e){if(!Object.hasOwn(he,e))return``;let t=`food-${++ge}-`,n=new Map,r=he[e].replace(/url\(#(\w+)\)/g,(e,r)=>{let i=t+r;if(!n.has(r)){let e=ue[r].map((e,t)=>`<stop offset="${[0,39,73,100][t]}%" stop-color="${e}"/>`).join(``);n.set(r,`<radialGradient id="${i}" cx="29%" cy="22%" r="82%">${e}</radialGradient>`)}return`url(#${i})`});return`<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 100 100" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><defs>${[...n.values()].join(``)}</defs>${r}</svg>`}var ve={gold:[`#fff57c`,`#ffd52c`,`#ff9714`],honey:[`#ffcd32`,`#ff9820`,`#ed6513`],leaf:[`#d9ff67`,`#83da37`,`#2caa4a`],rose:[`#ffb5dc`,`#ff79bc`,`#f3488c`],red:[`#ff9d86`,`#ff535a`,`#e62954`],grape:[`#d5b3ff`,`#a473ff`,`#7548d0`],blue:[`#b7f9ff`,`#63d8ff`,`#2789ef`],bubble:[`#ffffff`,`#b1f5ff`,`#63ccff`],snow:[`#ffffff`,`#f5fbff`,`#b7dfff`],steel:[`#e5f9ff`,`#a3cfef`,`#6792ce`],teal:[`#9efbc9`,`#37dfb6`,`#0dab97`],wood:[`#ffd387`,`#ed9244`,`#c35928`],lens:[`#7954ca`,`#323a98`,`#152459`]},ye=e=>ve[e]?`url(#${e})`:e,be=(e,t,n=2.8)=>`fill="${ye(e)}"${t?` stroke="${t}" stroke-width="${n}"`:``}`,U=(e,...t)=>`<path d="${e}" ${be(...t)}/>`,W=(e,t,n)=>U(e,`none`,t,n),G=(e,t,n,...r)=>`<circle cx="${e}" cy="${t}" r="${n}" ${be(...r)}/>`,xe=(e,t,n,r,i,...a)=>`<rect x="${e}" y="${t}" width="${n}" height="${r}" rx="${i}" ${be(...a)}/>`,Se=(e,t,n=0,r=0)=>`<g transform="translate(${n} ${r}) rotate(${e} 32 32)">${t}</g>`,Ce=(e,t,n,r=`#fff`)=>`<path transform="translate(${e} ${t}) scale(${n})" fill="${r}" d="M0 -1 Q.12 -.13 1 0 Q.12 .13 0 1 Q-.12 .13 -1 0 Q-.12 -.13 0 -1Z"/>`,we=(e,t,n)=>G(e,t,n,`bubble`,`#2975b4`,2.1)+G(e-n*.28,t-n*.36,n*.31,`#fff`),Te=`#8b451c`,Ee=`#492863`,K=`#21416b`,De=`#a12745`,Oe={food:U(`M43 18C34 23 23 18 22 6 34 3 42 6 43 18Z`,`leaf`,`#356732`,2.6)+W(`M30 11Q39 13 43 19`,`#459635`,2.5)+U(`M6 36Q7 33 11 35C24 42 43 30 42 19L39 14Q38 11 42 10L46 9Q49 9 49 13L50 18C66 38 49 61 27 57Q12 55 6 42Z`,`gold`,Te)+U(`M7.8 39C16 51 44 54 55 30 57 51 24 69 7.8 39`,`#ff9d14`)+W(`M15 42C32 48 49 33 48 22`,`#fff9a0`,3)+W(`M23 50Q38 54 49 41`,`#e17b1a`,2)+U(`M5.8 34.3Q10 31.7 11.8 36L8.6 42Q4.3 42 5.8 34.3M39 14L49 11Q49 7 41 10Z`,`#713c21`)+G(17,50,1.4,`#b85e22`)+G(21,53,.95,`#b85e22`),wash:we(22,19,7.5)+we(39,13,9.5)+we(54,21,4.8)+Se(-13,xe(6,23,50,31,12,`rose`,`#942951`)+U(`M8 38Q11 45 21 45H41Q53 45 54 34V41Q54 52 43 52H18Q8 52 8 41Z`,`#e94287`)+xe(10,25.5,42,17,8.5,`#ffb1d5`)+W(`M15 33Q16 29 22 29H32`,`#fff1f6`,3.5)+W(`M30 38H39Q44 38 45 34`,`#f67fb9`,2.6))+we(11,25,5)+we(51,47.5,8.5)+we(40,55,5)+Ce(29,38,5),play:Se(-9,U(`M6 31Q10 10 23 15L28 17H36L41 15Q54 10 58 31L61 45C63 57 52 60 45 52L39 45H25L19 52C12 60 1 57 3 45Z`,`#7146bf`,Ee)+U(`M4.6 41Q8.6 15 18 15.5Q21 15 27 18H37Q43 14.8 47 15.6Q56 17 59.5 41Q60 53 50 49L40 40H24L14 49Q4 53 4.6 41`,`grape`)+W(`M10.5 30Q13 17 21 19.5M29 21H36`,`#ead5ff`,2.8)+W(`M10 51Q14 52 22 43M54 51Q50 52 42 43`,`#542f95`,2.4)+U(`M16 24H22V29H27V35H22V40H16V35H11V29H16Z`,`#453280`,`#372155`,2)+W(`M14 31H18V26`,`#9682d5`,1.8)+G(50,30,4.4,`red`,Ee,2)+G(48.8,28.8,1.3,`#fff8e8`)+G(40,35,4.4,`gold`,Ee,2)+G(38.8,33.8,1.3,`#fffde0`)+G(41.5,24,3,`teal`,Ee,1.8),-2.5,-4),shirt:Se(8,U(`M23 7Q32 11 41 7L51 11 61 24Q63 27 59 30L52 34Q50 35 47 32L48 52Q48 56 44 56Q32 59 20 56Q16 56 16 52L17 32Q14 35 12 34L5 30Q1 27 3 24L13 11Z`,`red`,De)+U(`M17 22L21 39Q22 47 29 48Q41 51 46 47L46 54Q32 57 18 54Z`,`#e4254b`)+U(`M21.5 8Q32 12 42.5 8C41 21 23 21 21.5 8`,`#ffebe0`,De,2.3)+U(`M25 9Q32 11 39 9Q33 19 25 9`,`#bd344b`)+W(`M9 28L16 18M18 15L19 14`,`#ffcead`,3.2)+W(`M6 23L15 29M49 29L58 23M20 52Q32 54 44 52`,`#ffb695`,2.5)+U(`M32 23L35 29 42 30 37 35 38 42 32 39 26 42 27 35 22 30 29 29Z`,`gold`,`#b84036`,1.8),-.75,0),sleep:U(`M32 6Q36 6 33 10C19 27 35 46 54 39Q60 36 58 42C48 66 12 65 6 39 2 21 15 6 32 6Z`,`gold`,Te)+U(`M7 36C14 54 37 60 55 42 43 66 11 60 7 36`,`#ff9316`)+W(`M11 31Q12 17 25 12`,`#fffacc`,3.5)+W(`M15.5 36Q19 41 24.5 36M17 37L15 40`,Te,2.6)+W(`M25 45Q28.5 48 32 45`,Te,2.4)+U(`M46 6L49 13 57 14 51 20 52.5 28 45.5 24 38 28 39.5 20 34 14 42 13Z`,`gold`,Te,2.3)+Ce(56,32,5,`#ffae17`)+Ce(45,16,4),mic:xe(28.5,43,7,15,3,`steel`,K,3)+xe(18,54,28,6.6,3.3,`snow`,K,3)+W(`M11.5 29V31A20.5 20.5 0 0 0 52.5 31V29`,K,10)+W(`M11.5 29V31A20.5 20.5 0 0 0 52.5 31V29`,`#ecfcff`,4.4)+xe(18.5,3.5,27,39,13.5,`snow`,K,3.2)+U(`M20.5 30Q34 42 43.5 24V29A11.5 11.5 0 0 1 20.5 30`,`#94caec`)+W(`M20 17H26M20 24H26M38 17H44M38 24H44`,K,2.7)+W(`M24 12Q27 7 33 7`,`#fff`,3)+G(32,33,2.7,`#298dcb`),heart:U(`M32 57C18 49 4 37 4 24 4 8 22 2 32 16 42 2 60 8 60 24 60 37 46 49 32 57Z`,`red`,`#8c2542`,3.1)+U(`M6 26C14 45 43 49 58 24 58 37 39 51 32 55 16 45 7 35 6 26`,`#dd2353`)+W(`M10.5 24Q11.5 16 19.5 15M39.5 17Q43 14 47 15`,`#ffdfce`,4)+G(11.8,30,1.9,`#ffb998`),bolt:Se(5,U(`M28 5Q30 3 34 3H48Q54 3 50 9L38 24H51Q57 24 53 29L23 59Q18 63 20 56L26 37H12Q6 37 10 31Z`,`gold`,Te,3)+U(`M51 27L22 57 30 35H12L34 31 27 46Z`,`#ff961b`)+W(`M17 29L31 9H41`,`#fff8ba`,3.8)),coin:G(32,32,28,`honey`,Te,3)+G(32,30,25.5,`gold`)+G(32,31,20,`gold`,`#de7d17`,2.6)+W(`M10.5 25A23 23 0 0 1 24 9M29 8L32 8`,`#fffbc5`,3.4)+W(`M17 43Q29 57 45 45`,`#ffed73`,2.2)+U(`M32 15L36.7 25 48 26.5 39.7 34.5 42 46 32 40.5 22 46 24.3 34.5 16 26.5 27.3 25Z`,`honey`,`#bc6017`,1.9)+W(`M22 28L28 27 32 20`,`#fff0a2`,2.2)+Ce(52,14,6),star:U(`M27.4 7.9Q32 -1.3 36.6 7.9L43 20 56.3 22Q66 23.5 59 30.8L49 40.5 51.3 54Q52.6 63 44 58.8L32 52.5 20 58.8Q11.4 63 12.7 54L15 40.5 5 30.8Q-2 23.5 7.7 22L21 20Z`,`gold`,Te,2.8)+U(`M4 26L18 36 15 56 32 47 49 56 46 36 60 26 47.5 40 49.5 55Q50 60 45 57L32 50.5 19 57Q14 60 14.5 55L16.5 40Z`,`#ff9517`)+W(`M9 25.5L23 23 30 10`,`#fffac2`,3.4)+W(`M43 23L51 24.5`,`#fff297`,2.5),gift:U(`M32 21C14 25 4 9 15 5Q24 1 32 17Q40 1 49 5C60 9 50 25 32 21Z`,`gold`,Te,2.5)+U(`M28 17Q14 6 17 13Q18 16 28 17M36 17Q50 6 47 13Q46 16 36 17`,`#df6c17`)+G(32,17.5,6,`gold`,Te,2.4)+xe(9,23,46,36,6,`red`,De)+U(`M10.5 30H53.5V37H10.5Z`,`#cb2350`)+xe(26,29,12,29.5,1.5,`gold`,`#ab4325`,2.2)+xe(5,19,54,14,4,`red`,De)+xe(25,19,14,14,1.5,`gold`,`#ab4325`,2.2)+W(`M10 25Q10 23 13 23H20M15 40V48M29 23H35`,`#ffe5b8`,2.8)+W(`M31 38V52`,`#ffec78`,2.4)+Ce(47,45,5,`#ffb594`),quest:Se(8,xe(10,8,44,51,7,`wood`,Te)+xe(15,13,34,40,3.8,`#fff7dc`,`#c46b2f`,1.9)+U(`M22 17Q19 17 19 14V11Q19 8 25 8Q26 2.5 32 2.5Q38 2.5 39 8Q45 8 45 11V14Q45 17 42 17Z`,`steel`,K,2.4)+G(32,8.5,2.1,`#3f6286`)+W(`M24 13H36`,`#e2faff`,2.2)+W(`M20 26L23 29 28 22M20 35L23 38 28 31`,`#1ca172`,3.5)+W(`M33 26H43M33 35H43M33 45H40`,`#dc9f6e`,3)+G(23.5,45.5,2.8,`#ff9c3b`)),camera:Se(-6,xe(10,12,11,9,3,`red`,K,2.5)+U(`M23 20L26 12Q27 9 30 9H41Q44 9 45 12L48 20Z`,`steel`,K)+xe(4,17,56,37,8,`blue`,K)+U(`M5.5 38Q13 47 33 47T58.5 38V46Q58.5 52.5 52 52.5H12Q5.5 52.5 5.5 46Z`,`#3b8de0`)+W(`M9 27Q9 22 14 22H22`,`#ecfcff`,3)+G(33,36,16,`snow`,K,2.6)+G(33,36,11.5,`lens`,K,2)+G(33,36,5.5,`#15224e`)+G(29.5,31.5,3.5,`#c3faff`)+G(37.5,40.5,2,`#70b2ff`)+G(52.5,24.5,3.1,`#fff597`,K,1.8)),shop:U(`M13 17H51L58 52Q59 58 52 58H12Q5 58 6 52Z`,`honey`,Te)+U(`M48 19H50L56.5 52Q57 56.5 52 56.5H46Z`,`#df5526`)+W(`M13 40L16 22H21`,`#ffed9d`,3.4)+G(21.5,24,4,`#b34f1c`)+G(42.5,24,4,`#b34f1c`)+W(`M21.5 24V15A10.5 10.5 0 0 1 42.5 15V24`,Te,7)+W(`M21.5 24V15A10.5 10.5 0 0 1 42.5 15V24`,`#fff1b3`,2.6)+U(`M32 27L36 35 45 36 38.5 42 40 51 32 47 24 51 25.5 42 19 36 28 35Z`,`#fff3c2`,`#cf5816`,2.1),settings:U(`M28 4H36Q38 4 39 11L43 13Q49 9 51 11L55 16Q57 18 52 23L54 27Q61 28 61 30V36Q61 38 54 39L52 43Q56 49 54 51L49 55Q47 57 42 52L38 54Q37 61 35 61H29Q27 61 26 54L22 52Q17 57 15 55L10 51Q8 49 12 43L10 39Q3 38 3 36V30Q3 28 10 27L12 23Q7 18 9 16L13 11Q15 9 21 13L25 11Q26 4 28 4Z`,`steel`,K,2.7)+G(32,32,17.7,`#84b5df`)+G(32,31,16.3,`snow`)+G(32,32,11.7,`#42669d`,K,2.5)+G(32,34.5,8.3,`#638bc0`)+W(`M15 22Q17 18 20 17M29 9H34M24 20Q27 17 32 17`,`#fff`,2.9),toilet:xe(40,8,17,32,5,`snow`,K)+xe(38,6,21,7,3,`steel`,K,2.5)+W(`M45 19H49`,`#3974a9`,2.8)+U(`M9 31Q9 45 24 48L21 54Q19 59 25 59H49Q54 59 52 54L49 40Q57 38 57 30Z`,`snow`,K)+U(`M16 40Q31 47 43 38Q41 46 34 48L32 55H23L26 47Q20 45 16 40`,`#8ac7ed`)+xe(5,24,44,11,5.5,`snow`,K)+W(`M12 29H39`,`#51b1e4`,3.5)+Ce(24,13,8,`#38b8ec`)+Ce(13,18,4,`#38b8ec`),brush:Se(41,xe(27,2,8,43,4,`teal`,K)+xe(24,32,14,32,7,`teal`,K)+W(`M29 39V54`,`#d4fff7`,3.2)+U(`M31 3V23H19Q15 22 17 18Q14 16 17 13Q14 10 17 8Q14 5 19 3Z`,`snow`,K,2.5)+W(`M17 8H24M17 13H22M17 18H24`,`#6eaad0`,1.8)+U(`M16 22Q9 21 11 15Q5 12 13 7Q13 3 18 2L18 21Z`,`blue`,`#23639d`,2.2)+we(46,20,5)+we(42,8,3.5),-1,4)},ke=0;function Ae(e){if(!Object.hasOwn(Oe,e))return``;let t=`sof-icon-${++ke}-`,n=new Map,r=Oe[e].replace(/url\(#(\w+)\)/g,(e,r)=>{let i=t+r;if(!n.has(r)){let[e,t,a]=ve[r];n.set(r,`<linearGradient id="${i}" x1=".3" y1="0" x2=".5" y2="1">
        <stop stop-color="${e}"/><stop offset=".48" stop-color="${t}"/><stop offset="1" stop-color="${a}"/>
      </linearGradient>`)}return`url(#${i})`});return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round"><defs>${[...n.values()].join(``)}</defs>${r}</svg>`}function je(e,t,n=!1){let r=t.split(` `).map((e,t,n)=>`<stop offset="${t/(n.length-1)}" stop-color="#${e}"/>`).join(``);return`<linearGradient id="sp-${e}" x2="${+!n}" y2="${+!!n}">${r}</linearGradient>`}var Me=`8c431d ed9c44 ffd988 f3ac4d e09034 c06b24 763718`,Ne=`
  ${je(`post`,Me)}
  ${je(`rail`,Me,!0)}
  ${je(`rope`,`9e461d ffe49b ffd17a d87c2a 8a3d16`,!0)}
  ${je(`brass`,`fff6ae ffb84b b0591b fdc363`,!0)}
  ${je(`teal`,`006664 28b7a5 48cec0 34b6ae 178d91 066d75 064b63`,!0)}
  ${je(`edge`,`085153 007473 05807d 00635f 005158`)}
  ${je(`paper`,`ffffff f9ffff ddf4fe aed9eb`,!0)}
  ${je(`roll`,`aad7e4 e3fbff ffffff`,!0)}
  <pattern id="sp-weave" width="5" height="5" patternUnits="userSpaceOnUse">
    <path d="M0 1H5" stroke="#fff"/>
    <path d="M1 0V5" stroke="#002933"/>
  </pattern>
  <path id="sp-frond" d="M0 0Q-4 -38 4 -81Q-4 -41 3 -2Q39 -5 45 -29Q37 -23 23 -20Q54 -36 50 -58L21 -40Q50 -62 43 -81L20 -62Q40 -84 27 -92L16 -79Q30 -100 12 -115Q-10 -112 -14 -86L-23 -100Q-38 -84 -14 -63L-35 -79Q-46 -55 -17 -44L-43 -55Q-48 -30 -15 -23L-39 -29Q-32 -7 0 0Z" fill-rule="evenodd"/>
  <pattern id="sp-leaves" width="172" height="176" patternUnits="userSpaceOnUse">
    <use href="#sp-frond" transform="translate(29 102) rotate(30) scale(.86)" fill="#004842"/>
    <use href="#sp-frond" transform="translate(130 147) rotate(-31) scale(.72)" fill="#ebffbb"/>
    <use href="#sp-frond" transform="translate(158 51) rotate(-10) scale(.4)" fill="#004842"/>
    <use href="#sp-frond" transform="translate(53 172) rotate(41) scale(.53)" fill="#004842"/>
  </pattern>
  <filter id="sp-soft" y="-30%" height="170%"><feGaussianBlur stdDeviation="4"/></filter>`;function Pe(e,t){return`<g transform="${e}">
    <rect width="248" height="290" fill="url(#sp-teal)"/>
    <rect width="248" height="290" fill="url(#sp-leaves)" opacity=".17"/>
    <rect width="248" height="290" fill="url(#sp-weave)" opacity=".1"/>
    <rect width="248" height="290" fill="url(#sp-edge)" opacity="${t}"/>
    <path d="M10 10H238V282H10Z" fill="none" stroke="#123c32" stroke-width="15" filter="url(#sp-soft)" opacity=".42"/>
    <rect x="20" y="18" width="208" height="256" rx="4" stroke="#fff0b4" stroke-width="2.7" fill="none" stroke-dasharray="6 6" opacity=".76"/>
    ${[0,290].map(e=>`<g transform="translate(0 ${e})">
      <rect x="0" y="-10" width="248" height="20" rx="8" fill="url(#sp-rail)" stroke="#813819" stroke-width="2"/>
      <path d="M12 -6Q58 -8 100 -6M110 -6H161M185 -6H235" fill="none" stroke="#fff4ad" stroke-width="2.5" opacity=".74"/>
      <path d="M12 5Q108 1 221 6M80 -9Q84 -3 80 9M194 -9Q197 -3 194 9" stroke="#84410b" fill="none" opacity=".55" stroke-width="2"/>
    </g>`).join(``)}
  </g>`}function Fe(e,t,n){return`<g transform="translate(${e} ${t})">
    <rect x="-13" width="26" height="${n}" rx="8" fill="url(#sp-post)" stroke="#6d2f12" stroke-width="2.8"/>
    <path d="M-7 6V${n-10}" stroke="#ffefa4" stroke-width="3" opacity=".55"/>
    <path d="M5 15Q3 92 6 120T6 ${n-6}" fill="none" stroke="#9c4210" stroke-width="1.7" opacity=".42"/>
    <ellipse rx="13" ry="5.5" cy="3" fill="#ffe597" stroke="#ab551c" stroke-width="2"/>
    <ellipse rx="8.3" ry="3" cy="3.5" fill="#a75521"/>
    ${[n*.34,n*.68].map(e=>`<g transform="translate(0 ${e})">
      <path d="M-13 -2Q-2 3 13 -2" fill="none" stroke="#924618" stroke-width="7"/>
      <path d="M-13 -4Q-2 1 13 -4" fill="none" stroke="#ffd782" stroke-width="3.7"/>
    </g>`).join(``)}
    ${[20,n-32].map(e=>`<g transform="translate(0 ${e}) rotate(-4)">
      ${[-7,0,7].map(e=>`<rect x="-16" width="32" y="${e-4}" height="8" rx="4" fill="url(#sp-rope)" stroke="#793b16" stroke-width="1.4"/>`).join(``)}
      <path d="M-11 -9L9 11" stroke="#994918" stroke-width="7.7"/>
      <path d="M-11 -10L9 10" stroke="#fad280" stroke-width="4.5"/>
    </g>`).join(``)}
  </g>`}var Ie=`<g transform="translate(320 168) rotate(-4)">
  <rect x="-70" y="-47" width="140" height="110" rx="35" fill="#073b42" opacity=".65" filter="url(#sp-soft)"/>
  <rect x="-70" y="-51" width="140" height="108" rx="35" fill="#713912" stroke="#542910" stroke-width="2"/>
  <rect x="-70" y="-54" width="140" height="106" rx="35" fill="url(#sp-brass)" stroke="#9d4a16" stroke-width="2"/>
  <rect x="-62" y="-47" width="124" height="92" rx="28" fill="#914518" stroke="#ffec98" stroke-width="2"/>
  <path d="M-54 -16Q8 -31 56 -14M-48 26Q-10 15 42 22" fill="none" stroke="#bb6928" stroke-width="4" opacity=".48"/>
  <circle cx="-51" r="5.5" fill="url(#sp-brass)"/><circle cx="51" r="5.5" fill="url(#sp-brass)"/>
  <g transform="translate(0 -3)" stroke="#43333a" stroke-width="3.6">
    <path d="M-21 -30H15C43 -30 43 18 15 18H-21Z" fill="url(#sp-paper)"/>
    <path d="M-21 -30Q-3 -29 -3 -5Q-3 27 -11 31Q-6 35 2 31Q8 28 14 31T31 31Q36 21 36 -5Q36 -30 16 -30Z" fill="url(#sp-paper)"/>
    <ellipse cx="-20" cy="-6" rx="18" ry="24" fill="url(#sp-roll)"/>
    <ellipse cx="-20" cy="-6" rx="7.5" ry="11" fill="#b8703d"/>
    <path d="M2 10H32" fill="none" stroke="#7ab6ce" stroke-dasharray="4 6" stroke-width="2.8"/>
    <path d="M6 -19Q20 -21 25 -16" fill="none" stroke="#fff" stroke-width="5"/>
  </g>
  <path d="M46 -42Q47 -30 57 -27Q47 -26 46 -15Q45 -26 35 -27Q45 -30 46 -42" fill="#fff6b7"/>
</g>`;function Le(){return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" width="100%" height="100%" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <defs>${Ne}</defs>
    ${Pe(`matrix(.706 .04 0 .96 21 19)`,.19)}
    ${Pe(`matrix(.706 -.04 0 .96 444 29)`,.39)}
    ${Pe(`translate(196 29)`,.07)}
    ${Fe(21,6,323)}${Fe(619,6,323)}
    ${Fe(196,8,344)}${Fe(444,8,344)}
    ${Ie}
  </svg>`}var Re=new WeakMap;function ze(e){let t=Re.get(e);if(t)return t;let n=document.createElement(`canvas`),r=n.width=Math.ceil(e.naturalWidth/4),i=n.height=Math.ceil(e.naturalHeight/4),a=n.getContext(`2d`,{willReadFrequently:!0});a.drawImage(e,0,0,r,i);let o=a.getImageData(0,0,r,i).data;t={bits:new Uint8Array(r*i),w:r,sx:r/e.naturalWidth,sy:i/e.naturalHeight};for(let e=0;e<t.bits.length;e++)t.bits[e]=o[e*4+3]>88;return Re.set(e,t),t}function Be(e){let t=[],n;function r(){n=e.getTransform(),t.length=0}function i(n,r,i,a,o,s){t.push({part:n,side:r,image:i,source:a,dest:o,clip:s,transform:e.getTransform()})}function a(e,r){for(let i=t.length-1;i>=0;i--){let a=t[i],{part:o,side:s,image:c,source:l,dest:u,clip:d}=a,f=a.inverse??=a.transform.inverse().multiply(n),p=f.a*e+f.c*r+f.e,m=f.b*e+f.d*r+f.f,h=(p-u[0])/u[2],g=(m-u[1])/u[3];if(h<0||h>=1||g<0||g>=1||d&&!d(p,m))continue;let{bits:_,w:v,sx:y,sy:b}=ze(c),x=Math.floor((l[0]+h*l[2])*y);if(_[Math.floor((l[1]+g*l[3])*b)*v+x])return{part:o,side:s||(p<575?-1:1)}}return null}function o({x:e,y:t}){let n=a(e,t);if(n)return n;for(let[n,r]of[[-12,0],[12,0],[0,-12],[0,12]]){let i=a(e+n,t+r);if(i)return i}return null}return{begin:r,mark:i,hit:o}}var Ve=270,He=450,Ue=90,We=270,Ge=12;function Ke({part:e,y:t}){return e===`hand`?`wave`:e===`foot`?`jump`:e===`tail`?`dance`:e===`head`&&t<295?`pet`:`poke`}function qe(e,t){return e.part===t.part&&(e.part!==`hand`&&e.part!==`foot`||e.side===t.side)}function Je(e,{point:t,hit:n,onAction:r,onLook:i,onStroke:a,sleeping:o,now:s=()=>performance.now()}){let c=null,l=null,u=e.ownerDocument,d=u?.defaultView,f=e=>Number.isFinite(e.timeStamp)?e.timeStamp:s();function p(){l&&=(clearTimeout(l.timer),null)}function m(){if(!l)return;let{target:e}=l;p(),o()||r(Ke(e),e)}function h(e){e.asleep||o()||(e.stroking=!0,a({...e.target,...e.last}))}function g(){let t=c;c=null,clearTimeout(t.timer),e.hasPointerCapture?.(t.id)&&e.releasePointerCapture(t.id),t.stroking&&a(null)}function _(){p(),c&&g(),i(null)}function v(r){if(c||r.isPrimary===!1||r.button!==0)return;let a=t(r),s=n(a);if(!s)return;let u={...s,...a},d=f(r),g=o();if(g&&p(),l){let e=d-l.at;e>=0&&e<=Ve&&l.type===r.pointerType&&qe(l.target,u)?clearTimeout(l.timer):m()}let _={id:r.pointerId,type:r.pointerType,started:d,target:u,last:a,distance:0,asleep:g};c=_,e.setPointerCapture?.(_.id),i(a),g||(_.timer=setTimeout(()=>{c!==_||_.distance>=Ue||(_.held=!0,h(_))},He))}function y(e,t,n=!1){let r=Math.hypot(t.x-e.last.x,t.y-e.last.y);(n||r>=Ge)&&(e.distance+=r,e.last=t);let i=e.target.y-t.y;return{upward:i>Math.abs(t.x-e.target.x)&&i>e.distance*.65,rise:i,moved:r>=Ge}}function b(e){if(e.isPrimary===!1||c&&e.pointerId!==c.id)return;let n=t(e);if(i(n),!c||c.asleep)return;let{upward:r,moved:a}=y(c,n);a&&(c.held||c.distance>=Ue&&!r)&&h(c)}function x(e){if(!c||e.pointerId!==c.id)return;let n=c,{target:a}=n,{rise:s,upward:u}=y(n,t(e),!0),d=f(e);if(g(),n.type===`touch`&&i(null),n.asleep||o()){p(),n.asleep&&o()&&r(`wake`,a);return}let h=u&&s>=We;h||n.distance>=Ue||n.held||d-n.started>=He?(m(),r(h?`jump`:`pet`,a)):l?(p(),r(`punch`,a)):l={target:a,type:n.type,at:d,timer:setTimeout(m,Ve)}}function S(e){e.isPrimary===!1||c&&e.pointerId!==c.id||i(null)}function C(e){e.pointerId===c?.id&&_()}function w(e){(e.key===`Enter`||e.key===` `)&&(e.preventDefault(),e.repeat||c||(p(),r(o()?`wake`:`pet`,{part:`head`,side:1,x:575,y:210})))}function T(){u.hidden&&_()}let E={pointerdown:v,pointermove:b,pointerup:x,pointerleave:S,pointercancel:C,lostpointercapture:C,keydown:w};for(let[t,n]of Object.entries(E))e.addEventListener(t,n);d?.addEventListener(`blur`,_),u?.addEventListener(`visibilitychange`,T);function D(){for(let[t,n]of Object.entries(E))e.removeEventListener(t,n);d?.removeEventListener(`blur`,_),u?.removeEventListener(`visibilitychange`,T),_()}return D.cancel=_,D}Object.freeze([`head`,`hand`,`foot`,`belly`,`tail`]),Object.freeze([`happy`,`smile`,`gasp`,`wince`,`worry`,`squint`,`pout`,`down`,`left`,`right`]);var Ye=Object.freeze({head:1.74,hand:1.66,foot:2.06,belly:1.84,tail:1.7}),q=Object.freeze({chestX:[-43,43],chestY:[-32,60],chestTilt:[-.14,.14],headX:[-42,42],headY:[-26,26],headTilt:[-.32,.32],leftArm:[-.5,1.1],rightArm:[-.5,1.1],leftLeg:[-.22,.62],rightLeg:[-.22,.62],leftLift:[0,95],rightLift:[0,95],tail:[-.55,.55]}),Xe=(e,t,n)=>e<t?t:e>n?n:e,Ze=e=>Math.abs(e)<1e-12?0:e,J=(e,[t,n])=>Ze(Xe(e,t,n));function Qe(){return{active:!1,headX:0,headY:0,headTilt:0,chestX:0,chestY:0,chestTilt:0,leftArm:0,rightArm:0,leftLeg:0,rightLeg:0,leftLift:0,rightLift:0,tail:0,face:`happy`}}function $e(e,t=`io`){if(e<=0)return 0;if(e>=1)return 1;if(t===`snap`){let t=1-e;return 1-t*t*t}if(t===`out`){let t=1-e;return 1-t*t}return t===`in`?e*e*e:t===`soft`?e*e*(3-2*e):e*e*e*(e*(e*6-15)+10)}function Y(e,t){if(e<=t[0][0])return t[0][1];let n=t.length-1;if(e>=t[n][0])return t[n][1];for(let r=0;r<n;r++){let[n,i]=t[r],[a,o,s]=t[r+1];if(e<=a){let t=a-n,r=t>0?(e-n)/t:1;return i+(o-i)*$e(r,s)}}return t[n][1]}function et(e,t,n,r,i=2.1,a=0){if(e<=t||e>=n)return 0;let o=(e-t)/(n-t),s=Math.sin(o*Math.PI);return Math.sin(o*r*Math.PI*2+a)*s*s*Math.exp(-o*i)}function tt(e,t){for(let n=0;n<t.length;n++)if(e<t[n][0])return t[n][1];return`happy`}function nt(e){return typeof e==`number`&&Number.isFinite(e)?Xe(e,0,1):0}function rt(e,t=0){let n=Ye[e];if(!n)return 0;let r=.96+nt(t)*.08;return Math.min(2.4,Math.round(n*r*1e3)/1e3)}function it(e,t){let n=.92+t*.14,r=.92+(1-t)*.14,i=.85+t*.3;return{headAway:Y(e,[[0,0],[.024,-4*n,`out`],[.088,35*n,`snap`],[.24,18*n,`soft`],[.44,-12*i,`io`],[.64,5*i,`io`],[.82,-1.5,`io`],[1,0,`io`]]),headY:Y(e,[[0,0],[.058,-8*n,`snap`],[.2,21*r,`soft`],[.4,16*r,`io`],[.6,-4,`io`],[.8,2,`io`],[1,0,`io`]]),headTiltAway:Y(e,[[0,0],[.024,-.03,`out`],[.095,.26*n,`snap`],[.26,.19*r,`soft`],[.46,-.11*i,`io`],[.68,.045*i,`io`],[1,0,`io`]]),chestAway:Y(e,[[0,0],[.04,3,`out`],[.125,22*n,`snap`],[.32,13*r,`soft`],[.54,-5*i,`io`],[.78,2,`io`],[1,0,`io`]]),chestY:Y(e,[[0,0],[.045,-4,`out`],[.18,24*r,`soft`],[.38,19*r,`io`],[.64,-3,`io`],[1,0,`io`]]),chestTiltAway:Y(e,[[0,0],[.12,.088*n,`snap`],[.34,.058*r,`soft`],[.56,-.025*i,`io`],[1,0,`io`]]),hitArm:Y(e,[[0,0],[.095,.72*n,`snap`],[.28,-.22*r,`soft`],[.54,-.1,`io`],[.78,.06,`io`],[1,0,`io`]]),otherArm:Y(e,[[0,0],[.11,.46*n,`snap`],[.34,.16,`soft`],[.62,-.06,`io`],[1,0,`io`]]),hitLeg:Y(e,[[0,0],[.14,.1*n,`soft`],[.45,.07,`io`],[1,0,`io`]]),otherLeg:Y(e,[[0,0],[.16,.13*n,`soft`],[.48,.08,`io`],[1,0,`io`]]),hitLift:0,otherLift:0,tailAway:Y(e,[[0,0],[.13,.24*n,`snap`],[.36,-.14*i,`soft`],[.62,.09,`io`],[1,0,`io`]])+et(e,.15,.78,1.5,2.4)*.06,face:tt(e,[[.1,`gasp`],[.31,`wince`],[.53,`squint`],[.76,t<.62?`pout`:`worry`],[.9,`smile`]])}}function at(e,t){let n=.93+t*.12,r=.12+t*.07,i=2+t*.6,a=Y(e,[[0,0],[.032,-.1,`out`],[.115,.9*n,`snap`],[.27,-.34*n,`soft`],[.58,-.3,`io`],[.78,-.12,`io`],[1,0,`io`]])+et(e,.22,.64,i,1.9)*r,o=Y(e,[[0,0],[.11,.42*n,`snap`],[.34,-.12,`soft`],[.68,-.06,`io`],[1,0,`io`]]),s=Y(e,[[0,0],[.11,24*n,`snap`],[.34,11,`soft`],[.64,5,`io`],[1,0,`io`]]),c=Y(e,[[0,0],[.095,-10*n,`snap`],[.32,9,`soft`],[.66,6,`io`],[1,0,`io`]]),l=Y(e,[[0,0],[.11,.082*n,`snap`],[.36,-.032,`soft`],[.68,-.02,`io`],[1,0,`io`]]);return{headAway:Y(e,[[0,0],[.09,13*n,`snap`],[.28,-18*n,`soft`],[.62,-16*n,`io`],[.82,-5,`io`],[1,0,`io`]]),headY:Y(e,[[0,0],[.085,-8*n,`snap`],[.29,13,`soft`],[.64,11,`io`],[.84,3,`io`],[1,0,`io`]]),headTiltAway:Y(e,[[0,0],[.09,.11*n,`snap`],[.29,-.19*n,`soft`],[.63,-.17*n,`io`],[.84,-.04,`io`],[1,0,`io`]]),chestAway:s,chestY:c,chestTiltAway:l,hitArm:a,otherArm:o,hitLeg:Y(e,[[0,0],[.13,.09,`soft`],[.52,.04,`io`],[1,0,`io`]]),otherLeg:Y(e,[[0,0],[.14,.05,`soft`],[.52,.02,`io`],[1,0,`io`]]),hitLift:0,otherLift:0,tailAway:Y(e,[[0,0],[.12,.21*n,`snap`],[.42,-.13,`soft`],[.74,.05,`io`],[1,0,`io`]])+et(e,.24,.72,1.5,2.2)*.05,face:tt(e,[[.1,`gasp`],[.24,`wince`],[.62,`hitSide`],[.82,t<.62?`pout`:`squint`],[.92,`smile`]])}}function ot(e,t){let n=.93+t*.11,r=t*.7,i=Math.max(0,Y(e,[[0,0],[.032,0,`soft`],[.135,82*n,`snap`],[.34,72*n,`soft`],[.56,62*n,`io`],[.74,24,`io`],[.86,0,`soft`],[1,0,`io`]])+et(e,.16,.68,2,1.7,r)*6.5),a=Y(e,[[0,0],[.032,-.03,`out`],[.145,.49*n,`snap`],[.42,.42*n,`soft`],[.68,.24,`io`],[.86,.03,`io`],[1,0,`io`]])+et(e,.18,.64,2,2,r)*.055,o=Y(e,[[0,0],[.16,-.04,`soft`],[.64,-.03,`io`],[.86,.02,`io`],[1,0,`io`]]),s=Y(e,[[0,0],[.13,36*n,`snap`],[.46,33*n,`soft`],[.72,20,`io`],[.88,4,`io`],[1,0,`io`]])+et(e,.2,.72,1.5,1.9,r)*2.5,c=Y(e,[[0,0],[.048,12,`out`],[.16,-11*n,`snap`],[.48,-6,`soft`],[.83,8,`io`],[1,0,`io`]]),l=Y(e,[[0,0],[.14,.105*n,`snap`],[.48,.085*n,`soft`],[.76,.04,`io`],[1,0,`io`]])+et(e,.2,.72,1.5,1.9,r)*.014,u=Y(e,[[0,0],[.125,.84*n,`snap`],[.46,.62*n,`soft`],[.76,.22,`io`],[1,0,`io`]])+et(e,.18,.74,2,1.8,r)*.13,d=Y(e,[[0,0],[.135,.7*n,`snap`],[.48,.52*n,`soft`],[.78,.16,`io`],[1,0,`io`]])-et(e,.18,.74,2,1.8,r)*.12;return{headAway:Y(e,[[0,0],[.12,8,`snap`],[.34,-14*n,`soft`],[.64,-12*n,`io`],[.86,-2,`io`],[1,0,`io`]]),headY:Y(e,[[0,0],[.1,-7,`snap`],[.3,19*n,`soft`],[.64,17*n,`io`],[.86,4,`io`],[1,0,`io`]]),headTiltAway:Y(e,[[0,0],[.11,.08,`snap`],[.32,-.15*n,`soft`],[.64,-.13*n,`io`],[.86,-.02,`io`],[1,0,`io`]]),chestAway:s,chestY:c,chestTiltAway:l,hitArm:u,otherArm:d,hitLeg:a,otherLeg:o,hitLift:i,otherLift:0,tailAway:Y(e,[[0,0],[.15,.3*n,`snap`],[.5,.2,`soft`],[.8,-.06,`io`],[1,0,`io`]])+et(e,.2,.76,1.75,1.8,r)*.09,face:tt(e,[[.09,`gasp`],[.28,`wince`],[.64,`down`],[.79,`worry`],[.91,t<.5?`pout`:`smile`]])}}function st(e,t){let n=.93+t*.11,r=.85+t*.3,i=Y(e,[[0,0],[.036,-9*n,`snap`],[.17,50*n,`soft`],[.38,44*n,`io`],[.56,20,`io`],[.68,25,`io`],[.86,-5,`io`],[1,0,`io`]]),a=Y(e,[[0,0],[.16,12*r,`soft`],[.48,7*r,`io`],[.78,-2,`io`],[1,0,`io`]]),o=Y(e,[[0,0],[.17,.052*r,`soft`],[.5,.028*r,`io`],[1,0,`io`]]),s=Y(e,[[0,0],[.042,.26*n,`snap`],[.17,-.45*n,`soft`],[.44,-.4*n,`io`],[.68,-.18,`io`],[.86,.09,`io`],[1,0,`io`]]),c=Y(e,[[0,0],[.048,.22*n,`snap`],[.19,-.41*n,`soft`],[.46,-.36*n,`io`],[.7,-.15,`io`],[.86,.08,`io`],[1,0,`io`]]),l=Y(e,[[0,0],[.055,-10*n,`snap`],[.21,21*n,`soft`],[.52,17*n,`io`],[.78,-3,`io`],[1,0,`io`]]);return{headAway:Y(e,[[0,0],[.19,-9*r,`soft`],[.54,-6*r,`io`],[1,0,`io`]]),headY:l,headTiltAway:Y(e,[[0,0],[.19,-.09*r,`soft`],[.54,-.06*r,`io`],[.82,.02,`io`],[1,0,`io`]]),chestAway:a,chestY:i,chestTiltAway:o,hitArm:s,otherArm:c,hitLeg:Y(e,[[0,0],[.18,.17*n,`soft`],[.5,.14,`io`],[1,0,`io`]]),otherLeg:Y(e,[[0,0],[.19,.15*n,`soft`],[.5,.13,`io`],[1,0,`io`]]),hitLift:0,otherLift:0,tailAway:Y(e,[[0,0],[.14,-.22*n,`snap`],[.44,.12,`soft`],[.76,-.05,`io`],[1,0,`io`]]),face:tt(e,[[.13,`gasp`],[.39,`wince`],[.6,`down`],[.77,`worry`],[.91,t<.5?`pout`:`smile`]])}}function ct(e,t,n){let r=.93+n*.11,i=t<0?.92:1.04,a=Y(e,[[0,0],[.075,-.44*r*i,`snap`],[.2,.32*r,`soft`],[.36,-.22*r,`io`],[.56,.14,`io`],[.76,-.08,`io`],[1,0,`io`]])+et(e,.14,.72,2.5,2.2)*.08,o=Y(e,[[0,0],[.095,-27*r,`snap`],[.28,-15*r,`soft`],[.58,4,`io`],[.82,2,`io`],[1,0,`io`]]),s=Y(e,[[0,0],[.1,-22*r,`snap`],[.36,-15,`soft`],[.68,-7,`io`],[1,0,`io`]]),c=Y(e,[[0,0],[.1,-.092*r,`snap`],[.38,-.045,`soft`],[.72,-.015,`io`],[1,0,`io`]]),l=Y(e,[[0,0],[.075,-9,`snap`],[.24,26*r,`soft`],[.6,22*r,`io`],[.84,6,`io`],[1,0,`io`]]),u=Y(e,[[0,0],[.085,-18*r,`snap`],[.28,9,`soft`],[.62,7,`io`],[1,0,`io`]]),d=Y(e,[[0,0],[.08,-.08,`snap`],[.26,.21*r,`soft`],[.62,.17*r,`io`],[.84,.04,`io`],[1,0,`io`]]),f=Y(e,[[0,0],[.1,.84*r,`snap`],[.34,-.25,`soft`],[.66,-.16,`io`],[1,0,`io`]]),p=Y(e,[[0,0],[.11,.6*r,`snap`],[.38,.18,`soft`],[.72,.05,`io`],[1,0,`io`]]),m=Y(e,[[0,0],[.12,.1,`soft`],[.54,.05,`io`],[1,0,`io`]]),h=Y(e,[[0,0],[.12,.17*r,`soft`],[.54,.08,`io`],[1,0,`io`]]),g=tt(e,[[.12,`gasp`],[.25,`wince`],[.62,`right`],[.82,n<.55?`squint`:`pout`],[.92,`smile`]]);return{active:!0,headX:J(l,q.headX),headY:J(u,q.headY),headTilt:J(d,q.headTilt),chestX:J(s,q.chestX),chestY:J(o,q.chestY),chestTilt:J(c,q.chestTilt),leftArm:J(p,q.leftArm),rightArm:J(f,q.rightArm),leftLeg:J(m,q.leftLeg),rightLeg:J(h,q.rightLeg),leftLift:0,rightLift:0,tail:J(a,q.tail),face:g}}function lt(e,t){return e===`hitSide`?t<0?`left`:`right`:e===`awaySide`?t<0?`right`:`left`:e}function ut(e,t){let n=-t,r=t<0;return{active:!0,headX:J(n*e.headAway,q.headX),headY:J(e.headY,q.headY),headTilt:J(n*e.headTiltAway,q.headTilt),chestX:J(n*e.chestAway,q.chestX),chestY:J(e.chestY,q.chestY),chestTilt:J(n*e.chestTiltAway,q.chestTilt),leftArm:J(r?e.hitArm:e.otherArm,q.leftArm),rightArm:J(r?e.otherArm:e.hitArm,q.rightArm),leftLeg:J(r?e.hitLeg:e.otherLeg,q.leftLeg),rightLeg:J(r?e.otherLeg:e.hitLeg,q.rightLeg),leftLift:J(r?e.hitLift:e.otherLift,q.leftLift),rightLift:J(r?e.otherLift:e.hitLift,q.rightLift),tail:J(n*e.tailAway,q.tail),face:lt(e.face,t)}}function dt(e,t,n,r=0){let i=rt(e,r);if(!i||typeof n!=`number`||!Number.isFinite(n)||n<0||n>=i)return Qe();let a=t<0?-1:1,o=nt(r),s=n/i;return e===`tail`?ct(s,a,o):ut(e===`head`?it(s,o):e===`hand`?at(s,o):e===`foot`?ot(s,o):st(s,o),a)}var ft={pet:1.35,poke:.82,jump:1.18,eat:1.8,wash:2.3,sleep:1.1,wake:1.45,dance:4.5,toilet:2,brush:2.2,dress:1.05,wave:1.78,reward:1.45},pt=(e,t=0,n=1)=>Math.min(n,Math.max(t,e)),mt=e=>pt(e)**2*(3-2*pt(e)),{PI:ht,sin:X}=Math,gt=(e,t,n,r)=>t+(e-t)*Math.exp(-n/r),_t=[`headX`,`headY`,`headTilt`,`chestX`,`chestY`,`chestTilt`,`leftArm`,`rightArm`,`leftWrist`,`rightWrist`,`leftCurl`,`rightCurl`,`leftLeg`,`rightLeg`,`leftLift`,`rightLift`,`tail`,`height`,`shift`];function vt({random:e=Math.random,since:t=performance.now()}={}){let n=``,r,i=t,a=0,o,s,c=t,l,u,d=-1/0,f,p=0,m=`idle`,h=0,g=0,_=0,v=0,y=0,b=0,x=0,S=0,C=t+2400,w=!1;function T(e,t,c){o=s,n=e,i=c,r=t,a=e===`punch`?rt(t.part,t.variation):ft[e]||0}function E(T,E,D){let O=(T-t)*.001,k=pt((T-c)*.001,0,.2);c=T;let A=Math.max(0,(T-i)*.001),j=A<a?n:``,M=j?A/a:0,N=X(M*ht),P=X(M*ht*4)*N,F=r?.side||-1,I=E.sleeping,L=I?j===`sleep`?mt(M*1.45):1:j===`wake`?1-mt(M*3):0,ee=X(O*(I?1.7:2.45))+.17*X(O*4.7),R=j===`punch`?dt(r.part,F,A,r.variation):null,te=f||l||(T-d<2800?u:null),ne=te?pt((te.x-575)/456,-1,1):0,re=te?pt((te.y-375)/515,-1,1):0,ie=!I&&!R,ae=r?.part===`hand`&&(R?.face===`left`||R?.face===`right`),oe=r?.part===`foot`&&R?.face===`down`,se=ae?F:oe?F*.5:0,ce=ae?1.24:oe?1.85:0,le=l?pt((l.x-575)/330,-1,1):F;S=gt(S,le,k,.115),h=gt(h,ie?ne:se,k,.062),g=gt(g,ie?re:ce,k,.071),_=gt(_,ie?ne:0,k,.19),v=gt(v,ie?re:0,k,.21),x=gt(x,+!!l,k,.11),b=gt(b,+(m===`recording`||m===`requesting`),k,.18);let ue=m===`playing`?p:0;y=gt(y,ue,k,ue>y?.026:.071);let z={action:j,p:M,age:A,rest:L,height:0,shift:0,headX:_*16,headY:-ee*5+v*11+L*38,headTilt:.022*X(O*1.37)+_*.082+L*.14,chestX:3*X(O*1.05),chestY:-ee*6+L*112,chestTilt:.008*X(O*1.31),leftArm:-.235+.04*X(O*2.45-1),rightArm:-.235+.04*X(O*2.45+1),leftWrist:.04*X(O*2.45-1.4),rightWrist:.04*X(O*2.45+.65),leftCurl:.23+.08*X(O*2.45-1.8)+.39*L,rightCurl:.23+.08*X(O*2.45+.3)+.39*L,leftLeg:L*.07,rightLeg:L*.07,leftLift:0,rightLift:0,tail:X(O*1.85)*(I?.021:.087)+.025*X(O*3.22),face:`happy`,eyeX:h,eyeY:g,blink:0,speech:m===`playing`?y:null,brow:.17*X(O*1.9)+.36*b+.28*Math.abs(h)};if(R){for(let e of _t)z[e]+=R[e]||0;z.face=R.face;let e=X(A*22)*Math.exp(-A*3.8);z.leftWrist+=.28*R.leftArm+(F<0?.43:.2)*e,z.rightWrist+=.28*R.rightArm+(F>0?.43:.2)*e;let t=mt((A-.14)/.19)*mt((.78-M)/.27);for(let n of[-1,1]){let i=r.part===`hand`&&n===F,a=n<0?`leftCurl`:`rightCurl`;z[a]+=t*(i?.79:r.part===`foot`?-.13:.32)-.13*Math.max(0,e)}}else if(j===`wave`){let e=E.fun<30||E.energy<20,t=X(M*ht*(e?5:7)),n=mt(M/.2)*mt((1-M)/.26)*(e?.74:1);z[F<0?`leftArm`:`rightArm`]+=n*(1.36+.23*t),z[F<0?`leftWrist`:`rightWrist`]+=n*(.28+.28*X(M*ht*7-.82)),z[F<0?`leftCurl`:`rightCurl`]=.15+.33*(1-n)+.1*X(M*ht*7-1.34),z.chestX-=F*17*N,z.headTilt+=F*.12*N,z.brow+=.8*N,z.face=e?`smile`:M>.34&&M<.53?`laugh`:`happy`}else if(j===`pet`||x>.03){let e=Math.max(N,x),t=S;z.face=E.fun<30?`smile`:M>.64||l?.part===`head`?`asleep`:`laugh`,z.headTilt+=t*.145*e+.042*P,z.headX+=t*e*14,z.headY+=e*(l?.part===`head`?21:-8),z.chestY+=e*9,z.leftArm+=e*(t<0?.42:.2),z.rightArm+=e*(t>0?.42:.2),z.tail+=.2*e*X(O*7)}else if(j===`poke`)z.face=M<.48?`gasp`:`laugh`,z.headTilt-=.12*F*N,z.chestY+=20*P,z.leftArm+=.23*N,z.rightArm+=.23*N;else if(j===`jump`||j===`reward`||j===`wake`){let e=pt((M-.145)/.64),t=4*e*(1-e),n=X(ht*pt(M/.145))+.82*X(ht*pt((M-.785)/.215));z.height=(j===`jump`?202:101)*t,z.chestY+=n*38,z.headY+=n*14-t*6,z.leftArm+=t*1.47,z.rightArm+=t*1.32,z.leftCurl*=1-.85*t,z.rightCurl*=1-.85*t,z.leftLeg+=.31*t,z.rightLeg+=.42*t,z.tail+=.17*P,z.face=t>.28?`laugh`:M<.145?`smile`:`happy`}else if(j===`dance`){let e=X(M*ht*12)*N;z.shift=44*e,z.height=38*e**2,z.headTilt+=.16*e,z.chestTilt+=.08*e,z.leftArm+=N-.68*e,z.rightArm+=N+.68*e,z.leftLeg+=.42*Math.max(0,-e),z.rightLeg+=.42*Math.max(0,e),z.tail-=.15*e,e>.2&&(z.face=`laugh`)}else j===`eat`?(z.face=M<.42?`gasp`:M<.84?Math.floor(M*12)%2?`asleep`:`smile`:`laugh`,z.headY+=15*Math.abs(P),z.leftArm-=.45*N,z.rightArm-=.45*N):j===`brush`||j===`wash`?(z.face=j===`wash`?`laugh`:`happy`,z.headTilt+=P*.085,z.leftArm+=.32*P+.38*N,z.rightArm-=.32*P-.38*N):j===`toilet`?(z.face=`smile`,z.chestY+=90*N):j===`dress`&&(z.headTilt+=.13*P,z.chestTilt-=.08*P,z.leftArm+=.5*N,z.rightArm+=.5*N);b>.001&&(z.headTilt-=.135*b,z.headY+=(4+9*p)*b,z.leftArm+=.35*b,z.tail-=.08*b),(m===`recording`||m===`requesting`)&&(z.face=`smile`),m===`playing`&&(z.face=`smile`,z.headY-=15*y,z.headTilt+=.045*X(O*7)*y,z.brow+=.6*y,z.leftArm+=.23*y,z.rightArm+=.32*y),f&&(z.face=`gasp`,z.brow+=.42),I&&(z.face=`asleep`),T>C+165&&(w=!w&&e()<.13,C=T+(w?115:2100+e()*3400));let B=T-C;B>=0&&B<165&&!R&&!I&&(z.blink=mt(B/64)*mt((165-B)/84));let V=o?mt(A/(R?.094:.14)):1;V===1&&(o=null);for(let e of _t){if(D){let t=e.endsWith(`Arm`)?-.235:e===`chestY`?L*112:0;z[e]=t+(z[e]-t)*.13}o&&(z[e]=o[e]+V*(z[e]-o[e]))}return s=z,z}return{animate:T,sample:E,stroke(e){l=e},look(e,t){u=e,d=t},food(e){f=e},voice(e,t){m=e,e!==`idle`&&T(``,null,t),e===`idle`&&(p=0)},level(e){p=pt(e)}}}var yt=[[41,0,699,517],[755,0,697,517],[41,530,699,515],[755,530,697,515]],bt={asleep:[`faces`,0],laugh:[`faces`,1],smile:[`faces`,2],gasp:[`faces`,3],wince:[`reactions`,0],worry:[`reactions`,1],squint:[`reactions`,2],pout:[`reactions`,3],down:[`visemes`,2],left:[`visemes`,3],right:[`visemes`,3]},xt={wince:`asleep`,worry:`gasp`,squint:`smile`,pout:`smile`,down:`gasp`,left:`smile`,right:`smile`},St=[76,-5,986,683],Ct=[0,0,1254,1254],wt=new Path2D(`M0 0 H1090 V572 L863 584 L672 651 Q576 679 447 652 L0 598 Z`),Tt=new Path2D(`M366 439 C358 390 378 342 417 326 C480 301 531 348 530 405 Q530 443 499 451 Q417 471 366 439 Z`),Et=new Path2D(`M358 426 C341 370 388 311 439 321 C490 319 530 360 530 404 Q530 462 458 460 Q373 462 358 426 Z`),Dt=new Path2D(`M369 434 C348 379 391 330 443 332 C492 330 536 370 533 411 Q532 468 451 465 Q384 464 369 434 Z`),Ot={happy:{x:0,y:0,height:1,browY:250},smile:{x:4,y:4,height:.91,browY:264},gasp:{x:3,y:0,height:1,browY:240}};function kt(e,t,n,r,i=0){let[a,o,s,c]=St;e.drawImage(t[n],...yt[r],a,o+i,s,c)}function At(e,t,n,r){let{x:i,y:a,height:o,browY:s}=Ot[r];if(e.save(),e.translate(i,450+a),e.scale(1,o),e.translate(0,-450),n.blink>.2){let r=n.blink<.75&&t.visemes.naturalWidth;e.save(),e.beginPath();for(let t of[448,710])e.moveTo(t+110,383),e.ellipse(t,383,110,92,0,0,2*Math.PI);e.clip(),kt(e,t,r?`visemes`:`faces`,0,5),e.restore()}else jt(e,t.softron,n.eyeX,n.eyeY);e.restore();for(let a of[-1,1]){let o=Math.round(n.brow*9+a*n.eyeX*4-n.blink*3);if(!o)continue;let c=579+i+a*146;e.save(),e.beginPath(),e.ellipse(c,s,61,42,.4*a,0,2*Math.PI),e.clip(),r===`happy`?e.drawImage(t.softron,0,-o):kt(e,t,...bt[r],-o),e.restore()}}function jt(e,t,n,r,i=Tt,a=1158){if(!(i===Tt&&Math.hypot(n,r)<.07)){e.save();for(let o of[-1,1]){e.save(),o===1&&(e.translate(a,0),e.scale(-1,1)),e.clip(i);let s=e.createRadialGradient(446,404,20,446,401,102);s.addColorStop(0,`#fffefe`),s.addColorStop(.62,`#fff5f0`),s.addColorStop(.83,`#dea99a`),s.addColorStop(1,`#773f33`),e.fillStyle=s,e.fillRect(345,290,210,180);let c=462-o*n*32,l=400+r*22;e.save(),e.translate(c,l),e.scale(1-.085*n**2,1-.04*Math.min(1,r**2)),e.beginPath(),e.ellipse(0,0,65,67,0,0,2*Math.PI),e.clip(),o===1&&e.scale(-1,1),e.drawImage(t,o===1?631:395,330,137,138,-68,-69,137,138),e.restore();let u=e.createLinearGradient(0,312,0,363);u.addColorStop(0,`#3e1513a6`),u.addColorStop(1,`#441d1800`),e.fillStyle=u,e.fillRect(345,311,210,55),e.restore()}e.restore()}}function Mt(e,t){if(t<.047)return;let n=Math.min(1,t*1.28),r=79+13*n,i=14+100*n;e.save(),e.translate(580,501),e.beginPath(),e.moveTo(-r,-9),e.bezierCurveTo(-r*.67,13,r*.67,13,r,-9),e.bezierCurveTo(r*.85,i*.72,r*.49,i,0,i),e.bezierCurveTo(-r*.49,i,-r*.85,i*.72,-r,-9),e.closePath(),e.shadowColor=`#a63c2b9e`,e.shadowBlur=4,e.strokeStyle=`#8d3522`,e.lineWidth=3,e.stroke(),e.shadowBlur=0,e.clip();let a=e.createLinearGradient(0,2,0,i);a.addColorStop(0,`#33080a`),a.addColorStop(.55,`#5a080f`),a.addColorStop(1,`#ba3234`),e.fillStyle=a,e.fillRect(-100,-10,210,140);let o=e.createRadialGradient(0,i-12,0,0,i,65);o.addColorStop(0,`#ff8788`),o.addColorStop(1,`#be2336`),e.fillStyle=o,e.beginPath(),e.ellipse(0,i+3,58,8+n*46,0,0,2*Math.PI),e.fill();let s=e.createLinearGradient(0,3,0,22);s.addColorStop(0,`#b58a7b`),s.addColorStop(1,`#fff7ec`),e.fillStyle=s;for(let t of[-1,1])e.beginPath(),e.roundRect(t<0?-37:1,-12,36,34,11),e.fill();e.restore()}function Nt(e,t,n,r,i,a,o){let s=n.face;if(s!==`happy`){let e=t[bt[s][0]];e?.complete&&e.naturalWidth||(s=xt[s]??`smile`)}if(s===`happy`)e.save(),e.clip(wt),e.drawImage(t.softron,0,0),e.restore(),o(`head`,0,t.softron,Ct,Ct,(e,t)=>t<665&&(t<578||e<864));else{let[r,a]=bt[s];kt(e,t,r,a),o(`head`,0,t[r],yt[a],St),(s===`left`||s===`right`)&&i?.part===`hand`?jt(e,t.softron,n.eyeX,n.eyeY,Et,1152):s===`down`&&i?.part===`foot`?jt(e,t.softron,n.eyeX,n.eyeY,Dt,1165):(s===`right`||s===`squint`&&i?.side===1)&&(e.save(),e.beginPath(),e.roundRect(338,217,480,256,87),e.clip(),e.translate(1156,0),e.scale(-1,1),kt(e,t,r,a),e.restore())}Ot[s]&&At(e,t,n,s),n.speech!==null&&Mt(e,n.speech);for(let t of[r.glasses,r.hat]){let n=t&&a(t);n&&(e.drawImage(n,0,-150,1254,850),t===r.hat&&o(`head`,0,n,[0,0,1254,850],[0,-150,1254,850]))}}var Pt={punch:560,wave:1560,jump:1420,pet:940},Ft=(e,t,n)=>Math.max(t,Math.min(n,e)),It=e=>1-(1-e)**2;function Lt(e,t,n,r,i,a){e.save(),e.translate(t,n),e.rotate(r),e.beginPath(),e.moveTo(0,0),e.quadraticCurveTo(i*.5,-a*1.8,i,-a*.55),e.quadraticCurveTo(i*.6,a*.25,0,0),e.lineWidth=3,e.lineJoin=`round`,e.strokeStyle=`#9d461caa`,e.stroke(),e.fillStyle=`#fff4b8`,e.fill(),e.restore()}function Rt(e,t,n,r){e.beginPath(),e.moveTo(t,n-r);for(let i of[1,-1])e.quadraticCurveTo(t,n,t+r*i*.85,n),e.quadraticCurveTo(t,n,t,n+r*i);e.fillStyle=`#fff9d3`,e.fill()}function zt(e,t,n,r,i,a){e.save(),e.translate(t,n),e.rotate(i),e.scale(r,r),e.beginPath(),e.moveTo(0,.94),e.bezierCurveTo(2.04,-.35,.55,-1.44,0,-.6),e.bezierCurveTo(-.55,-1.44,-2.04,-.35,0,.94);let o=e.createLinearGradient(0,-.8,0,.8);o.addColorStop(0,a?`#fff58d`:`#ffb4c9`),o.addColorStop(.5,a?`#ffce20`:`#ff6292`),o.addColorStop(1,a?`#ff9221`:`#e62463`),e.fillStyle=o,e.lineWidth=.1,e.strokeStyle=`#fff2cc`,e.stroke(),e.fill(),e.beginPath(),e.ellipse(-.6,-.55,.18,.105,-.6,0,Math.PI*2),e.fillStyle=`#fffde1`,e.fill(),e.restore()}function Bt(e,t,n,r,i){if(r<=0||r>=1)return;e.save();let a=It(r);e.translate(t+n*(22+83*a*i),1235-38*a*i),e.scale(n*i,i),e.globalAlpha*=.76*Math.min(1,8*r)*(1-r**1.45);let o=12+23*a;e.beginPath(),e.moveTo(-1.8*o,.34*o),e.bezierCurveTo(-1.5*o,-.6*o,-o,-.4*o,-.8*o,-.4*o),e.bezierCurveTo(-.6*o,-1.5*o,.8*o,-1.5*o,.9*o,-.6*o),e.bezierCurveTo(1.8*o,-.7*o,1.8*o,.4*o,1.1*o,.48*o),e.closePath(),e.fillStyle=`#fff2d6`,e.fill(),e.beginPath(),e.arc(o*1.9,-o*(1+r),o*.26,0,2*Math.PI),e.fill(),e.restore()}function Vt(e,t,n){let{part:r,side:i,variation:a}=t,{x:o,y:s}=t,c=-.54+.35*(a-.5);r===`head`&&(s<215?c-=.6:o=i<0?Math.min(o,265):Math.max(o,885)),r===`hand`&&(c-=.25),r===`tail`&&(c-=.55),r===`foot`&&(c-=.12,Bt(e,575+i*205,i,n/Pt.punch,.77)),e.save(),e.translate(Ft(o,165,1089),Ft(s,165,1194)),e.scale(i,1);for(let t=0;t<3;t++){let r=(n-t*24)/335;if(r<=0||r>=1)continue;e.save(),e.rotate(c+.54*(t-1));let i=Math.sin(Math.PI*r),a=14+70*It(r);e.globalAlpha*=Math.min(1,5*i)*(1-r*r),Lt(e,a,0,.08,(t===1?65:45)*i,10*i),t===1&&Rt(e,a+66,-30,22*i),e.restore()}e.restore()}function Ht(e,t,n){let{side:r,variation:i}=t,a=t.x;t.y>200&&t.y<860&&(a=r<0?Math.min(260,a):Math.max(890,a)),a=Ft(a,155,1090);let o=Ft(t.y,190,1190);for(let t=0;t<2;t++){let s=(n-t*140)/800;if(s<=0||s>=1)continue;let c=Math.min(1,s*5,(1-s)*2.5),l=Math.sin(Math.PI*1.45*s+i)*20,u=a+r*(l+64*t+33*s),d=o-It(s)*(132-t*26);e.save(),e.globalAlpha*=c,zt(e,u,d,(t?25:38)*Math.sqrt(c),r*(.18+.23*s),t===1),t||Rt(e,u-42*r,d-39,17*c),e.restore()}}function Ut(e,t,n){let r=(n-350)/405;if(r<=0)return;let i=Math.sin(r%1*Math.PI),a=Math.sin(Math.PI*r);e.translate(575+t*469,633-37*a),e.scale(t,1),e.globalAlpha*=i,Lt(e,8,0,-1.37,96*i,13),Lt(e,44,-9,-1.23,57*i,9)}function Wt(){let e;function t(){e=null}function n(n,r,i){if(!Object.hasOwn(Pt,n))return t();let a=r?.side===1?1:-1;e={action:n,start:i,side:a,x:r?.x??575+a*310,y:r?.y??229,part:r?.part??`head`,variation:r?.variation??.5}}function r(n,r){if(!e||r<e.start)return;let{action:i,side:a,start:o}=e,s=r-o;if(s>=Pt[i])return t();if(n.save(),i===`punch`&&Vt(n,e,s),i===`pet`&&Ht(n,e,s),i===`wave`&&Ut(n,a,s),i===`jump`){let e=(s-930)/490;for(let t of[-1,1])Bt(n,575+t*241,t,e,1)}n.restore()}return{trigger:n,draw:r,clear:t}}var Gt=1600,Kt=1720,qt=225,Jt=350,Yt={arm:[75,65,492,512],tail:[660,40,528,550],leg:[105,657,401,538],body:[680,676,495,523]},Xt=[`sun`,`mint`,`berry`,`sky`,`stripe`,`pajamas`],Zt=e=>`data:image/svg+xml;charset=utf-8,`+encodeURIComponent(e);function Qt(e,t=`auto`){let n=new Image;return n.fetchPriority=t,n.src=e,n}var $t=e=>{let t=Xt.indexOf(e);return[168+t%2*655,5+Math.floor(t/2)*362,456,341]};function en(e){if(Xt.includes(e)){let[t,n,r,i]=$t(e);return`<svg viewBox="0 0 ${r} ${i}" aria-hidden="true"><image href="./shirts.webp" x="-${t}" y="-${n}" width="1448" height="1086"/></svg>`}return`<svg viewBox="${[`round`,`star`,`sunny`].includes(e)?`190 200 780 400`:`130 -160 890 520`}" aria-hidden="true"><image href="${Zt(le(e))}" x="0" y="-150" width="1254" height="850"/></svg>`}function tn(e,t,{onAction:n,reducedMotion:r}){let i=e.getContext(`2d`),a=Object.fromEntries([`softron`,`faces`,`shirts`,`parts`].map(e=>[e,Qt(`./`+e+`.webp`)])),o={};function s(e){if(!o[e]){let t=e.startsWith(`food-`)?_e(e.slice(5)):e===`toilet`?Le():[`brush`,`wash`].includes(e)?Ae(e):le(e);t.includes(`xmlns=`)||(t=t.replace(`<svg`,`<svg xmlns="http://www.w3.org/2000/svg"`)),o[e]=Qt(Zt(t))}let t=o[e];return t.complete&&t.naturalWidth?t:null}let c=vt(),l=Wt(),{begin:u,mark:d,hit:f}=Be(i),p=!1,m=!1,h=-1/0,g,_=``,v=`idle`;function y(t,n){let i=performance.now();g=n&&typeof n==`object`?n:null,g&&(e.dataset.part=g.part,e.dataset.side=g.side),c.animate(t,g,i),t===`eat`&&(_=n,s(`food-`+n)),[`brush`,`wash`,`toilet`].includes(t)&&s(t),r()||l.trigger(t,g,i),m&&M(i)}function b(e,t,n,r){i.save(),i.translate(e,t),i.rotate(n),i.translate(-e,-t),r(),i.restore()}function x(e,t,n,r,a){i.save(),i.translate(e,t),i.scale(n,r);let o=i.createRadialGradient(0,0,0,0,0,1);o.addColorStop(0,`rgba(40,17,8,${a})`),o.addColorStop(1,`rgba(28,16,5,0)`),i.fillStyle=o,i.fillRect(-1,-1,2,2),i.restore()}function S(e){e===1&&(i.translate(1150,0),i.scale(-1,1))}function C(e,t,n,r,a,o){i.drawImage(n,...r,...a),d(e,t,n,r,a,o)}let w=new Path2D(`M0 0 H600 V1200 L0 600 Z`),T=new Path2D(`M0 568 L600 1168 V1300 H0 Z`),E=new Path2D(`M0 750 L600 1260 V1300 H0 Z`),D=new Path2D(`M0 568 L600 1168 V1275 L0 765 Z`);function O(e,t,n,r){i.save(),S(e),b(414,744,t,()=>{let t=[158,674,318,344];i.save(),i.clip(w),C(`hand`,e,a.parts,Yt.arm,t,(e,t)=>t-e<=600),i.restore(),b(286,868,n,()=>{if(r<.16)return i.clip(T),C(`hand`,e,a.parts,Yt.arm,t,(e,t)=>t-e>=568);i.save(),i.translate(228,947),i.rotate(.705),i.scale(1,Math.cos(r)),i.rotate(-.705),i.translate(-228,-947),i.clip(E),C(`hand`,e,a.parts,Yt.arm,t,(e,t)=>t-.85*e>=750),i.restore(),i.clip(D),C(`hand`,e,a.parts,Yt.arm,t,(e,t)=>t-e>=568&&t-.85*e<=765)})}),i.restore()}function k(e,t,n,r){i.save(),S(e);let o=Math.min(1,(r.height+n)/24),s=-e*r.chestX/390+t*.24;i.translate(-e*r.chestX*.68*o,-n),b(430+48*o,1214-252*o,s+(t-s)*o,()=>C(`foot`,e,a.parts,Yt.leg,[297,889,271,363])),i.restore()}function A(e,t){i.save(),i.translate(e.chestX,e.chestY),b(575,928,e.chestTilt,()=>{C(`belly`,0,a.parts,Yt.body,[401,642,347,365]),O(-1,e.leftArm,e.leftWrist,e.leftCurl),O(1,e.rightArm,e.rightWrist,e.rightCurl),t.shirt&&C(`belly`,0,a.shirts,$t(t.shirt),[334,616,482,361]),x(573+e.headX*.4,647+e.headY*.48,216,80,.55),i.translate(e.headX,e.headY),b(575,617,e.headTilt,()=>Nt(i,a,e,t,g,s,d)),(e.action===`eat`||e.action===`brush`||e.action===`wash`)&&j(e)}),i.restore()}function j({action:e,p:t}){let n=s(e===`eat`?`food-`+_:e),r=e===`eat`?212*Math.min(1,t*7,Math.max(0,1.87-t*2.9)):222*Math.min(1,Math.sin(t*Math.PI)*3),a=e===`brush`?626+Math.sin(t*40)*92:e===`wash`?584+239*Math.sin(t*12):575,o=e===`brush`?554:e===`wash`?290+80*Math.sin(t*24):545+368*Math.max(0,1-t*2.5);n&&r>0&&i.drawImage(n,a-r/2,o-r/2,r,r)}function M(n){let o=r(),d=c.sample(n,t,o),f=t.sleeping?{shirt:`pajamas`}:t.outfit;i.setTransform(e.width/Gt,0,0,e.height/Kt,0,0),i.clearRect(0,0,Gt,Kt),i.translate(qt,Jt),u(),x(617,1226,500,88,.52-d.height/800);for(let e of[-1,1]){let t=d.height+(e===-1?d.leftLift:d.rightLift);x(575+e*144+d.shift,1231,165,38,.72*Math.max(0,1-t/65))}if(i.save(),i.translate(d.shift,-d.height),b(700,949,d.tail,()=>C(`tail`,1,a.parts,Yt.tail,[649+d.chestX*.6,593+d.chestY*.6,507,470])),k(-1,d.leftLeg,d.leftLift,d),k(1,d.rightLeg,d.rightLift,d),A(d,f),d.action===`toilet`){let e=s(`toilet`);e&&(i.globalAlpha=Math.min(1,Math.sin(d.p*Math.PI)*5),i.drawImage(e,15,646,1120,630))}i.restore(),o||l.draw(i,n);let p=d.action===`sleep`?`rest`:d.action||`idle`;e.dataset.action!==p&&(e.dataset.action=p),e.dataset.face!==d.face&&(e.dataset.face=d.face)}function N(t){requestAnimationFrame(N);let n=v===`idle`&&e.dataset.action===`idle`?r()?65:30:15;!m||p||document.hidden||t-h<n||(h=t,M(t))}function P(){let t=Math.min(1600,Math.max(480,Math.ceil(e.clientWidth*Math.max(devicePixelRatio,1.4))));e.width=t,e.height=Math.round(t*Kt/Gt),m&&M(performance.now())}new ResizeObserver(P).observe(e);let F=Object.values(a);for(let e of[`reactions`,`visemes`])a[e]=Qt(`./`+e+`.webp`,`low`),a[e].addEventListener(`load`,()=>ze(a[e]),{once:!0});Promise.all(F.map(e=>e.decode())).then(()=>{F.forEach(ze),m=!0,P(),e.previousElementSibling.hidden=!0,e.classList.add(`ready`),requestAnimationFrame(N)}).catch(()=>e.classList.add(`fallback`));function I(t){let n=e.getBoundingClientRect();return{x:(t.clientX-n.left)/n.width*Gt-qt,y:(t.clientY-n.top)/n.height*Kt-Jt}}let L=Je(e,{point:I,hit:f,sleeping:()=>t.sleeping,onAction(e,t){n(e,{...t,variation:Math.random()})},onLook(e){c.look(e,performance.now())},onStroke(e){v===`idle`&&c.stroke(e)}});return{animate:y,cancelGesture:L.cancel,anticipate(e){c.food(e&&I(e))},setVoice(e){v=e,e!==`idle`&&(L.cancel(),l.clear()),c.voice(e,performance.now())},level:c.level,pause(e){p=e,e&&L.cancel()}}}var nn=[[`hunger`,`Kenyang`,`food`,`#ffb323`,`food`],[`fun`,`Senang`,`heart`,`#ff5580`,`play`],[`hygiene`,`Bersih`,`wash`,`#2bbcff`,`care`],[`energy`,`Energi`,`bolt`,`#83db38`,`sleep`]],rn=e=>`<i class="art">${Ae(e)}</i>`,an=e=>e.toLocaleString(`id-ID`),on=e=>`<span class="price">${rn(`coin`)} ${an(e)}</span>`,sn=([e,t,n=e])=>`<button class="act ${e}" data-action="${e}"><span class="orb">${rn(n)}</span><b>${t}</b></button>`;function cn(e,t){e.innerHTML=`
    <div class="top">
      <button class="profile" data-action="profile" aria-label="Profil dan cara bermain">
        <span class="level">${rn(`star`)}<b></b></span>
        <span class="name">Softron</span><span class="xp"><i></i><b></b></span>
      </button>
      <div class="stats">
        ${nn.map(([e,t,n,r,i])=>`<button data-action="${i}" data-meter="${e}" style="--ring:${r}">${rn(n)}</button>`).join(``)}
      </div>
      <div class="top-right">
        <button data-action="bank" class="bank">${rn(`coin`)}<span></span><i class="plus" aria-hidden="true">+</i></button>
        <button data-action="settings" aria-label="Pengaturan" class="gear">${rn(`settings`)}</button>
      </div>
    </div>
    <nav class="side left" aria-label="Hadiah dan misi">
      ${[[`daily`,`Hadiah`,`gift`],[`quest`,`Misi`]].map(sn).join(``)}
    </nav>
    <nav class="side right" aria-label="Kamera dan istirahat">
      ${[[`photo`,`Foto`,`camera`],[`sleep`,`Tidur`]].map(sn).join(``)}
    </nav>
    <nav class="dock" aria-label="Aktivitas">
      ${[[`food`,`Makan`],[`play`,`Main`],[`talk`,`Bicara`,`mic`],[`care`,`Rawat`,`wash`],[`wardrobe`,`Baju`,`shirt`]].map(sn).join(``)}
    </nav>
    <div id="voice" hidden><span></span><div class="waves">${`<i></i>`.repeat(7)}</div><button data-action="cancel" aria-label="Batalkan rekaman">×</button></div>
    <div class="sleeping-text" aria-hidden="true"><span>z</span><span>z</span><span>Z</span></div>
  `;let n=t=>e.querySelector(t);return()=>{n(`.level b`).textContent=t.level,n(`.xp i`).style.width=t.xp/t.nextXp*100+`%`,n(`.xp b`).textContent=`${t.xp} / ${t.nextXp} XP`,n(`.bank span`).textContent=an(t.coins),n(`.bank`).setAttribute(`aria-label`,`${t.coins} koin. Dapatkan koin`);for(let[e,r]of nn){let i=n(`[data-meter="${e}"]`);i.style.setProperty(`--value`,t[e]+`%`),i.title=`${r} ${t[e]}%`,i.classList.toggle(`low`,t[e]<25),i.setAttribute(`aria-label`,i.title)}n(`.daily`).classList.toggle(`alert`,t.dailyReady),n(`.quest`).classList.toggle(`alert`,t.quests.some(e=>!e.claimed&&e.progress>=e.goal)),n(`.sleep b`).textContent=t.sleeping?`Bangun`:`Tidur`,document.body.classList.toggle(`night`,t.sleeping)}}var ln={food:`Pilih makanan`,wardrobe:`Lemari Softron`,daily:`Hadiah harian`,quest:`Misi harian`,settings:`Pengaturan`,profile:`Tentang Softron`,care:`Rawat Softron`,bank:`Dapatkan koin`,help:`Cara bermain`,photo:`Foto Softron`,confirm:`Mulai dari awal?`},un={shirt:`Kaus`,hat:`Topi`,glasses:`Kacamata`},dn=e=>`<p class="tip">${e}</p>`,fn=(e,t,n=`primary`)=>`<button data-action="${e}" class="${n}">${t}</button>`;function pn(n,r,i,a,o){let s=[`food`,`wardrobe`,`bank`].includes(n)?on(r.coins):``;return`<header><h2 id="panel-name">${ln[n]}</h2>${s}<button data-action="close" class="close" aria-label="Tutup">×</button></header><section>${(()=>{switch(n){case`food`:return`<p class="feed-hint">Ketuk makanan atau seret ke mulut Softron.</p>
        <div class="choices food-list">${e.map(e=>`<button class="tile" data-eat="${e.id}" title="+${e.value} kenyang"><i>${_e(e.id)}</i>${e.label}
          ${e.price?on(e.price):`<span class="free">Gratis</span>`}</button>`).join(``)}</div>`;case`wardrobe`:return`<div class="tabs">${Object.entries(un).map(([e,t])=>`<button data-slot="${e}" aria-pressed="${e===a}">${t}</button>`).join(``)}</div>
          <div class="choices outfits">
          ${t.filter(e=>e.slot===a).map(e=>{let t=r.owned.includes(e.id),n=e.id===r.outfit[a];return`<button class="tile" data-wear="${e.id}" aria-pressed="${o?o.id===e.id:n}">
              <i>${en(e.id)}</i>${e.label}
              ${t?`<span class="free">${n?`Dipakai`:`Pakai`}</span>`:on(e.price)}
              </button>`}).join(``)}
          <button class="tile remove" data-wear="none-${a}" aria-pressed="${!o&&!r.outfit[a]}"><i>×</i>Lepas</button></div>
          ${o?`<aside class="purchase">${fn(`undo`,`Batal`,`secondary`)}${fn(`buy`,`Beli & pakai ${on(o.price)}`)}</aside>`:``}`;case`care`:return`<div class="choices">${[[`wash`,`Mandi`,`wash`],[`brush`,`Sikat gigi`,`brush`],[`toilet`,`Toilet`,`toilet`],[`dance`,`Joget`,`heart`]].map(([e,t,n])=>`<button data-action="${e}" class="tile">${rn(n)}${t}</button>`).join(``)}</div>`;case`daily`:return`<div class="present">${rn(`gift`)}</div>
          <h3>Hari ke-${r.streak+Number(r.dailyReady)}</h3>
          <div class="days">${Array.from({length:7},(e,t)=>`<div class="${r.streak>t?`claimed`:r.streak===t&&r.dailyReady?`now`:``}">${r.streak>t?`✓`:Ae(`coin`)}<b>${30+t*5}</b></div>`).join(``)}</div>
          ${r.dailyReady?fn(`claimDaily`,`Ambil ${r.dailyReward} koin`):dn(`Hadiahmu sudah diambil. Sampai besok!`)}`;case`quest`:return`<div class="mission-list">${r.quests.map(e=>`<div>${rn({eat:`food`,pet:`heart`,game:`play`}[e.id])}
            <div><strong>${e.title}</strong><small>${e.progress} / ${e.goal}  ·  ${e.reward} koin + 10 XP</small></div>
            ${e.claimed?`<span class="done">✓</span>`:e.progress===e.goal?`<button class="primary" data-claim="${e.id}">Ambil</button>`:fn({eat:`food`,pet:`petHelp`,game:`play`}[e.id],`Mulai`,`secondary`)}</div>`).join(``)}</div>${dn(`Misi berganti setiap tengah malam.`)}`;case`bank`:return`${dn(`Main dan selesaikan misi untuk mengumpulkan koin. Setiap naik level, kamu dapat 50 koin lagi!`)}
          <div class="links">${fn(`daily`,`Hadiah harian`)+fn(`quest`,`Misi harian`)+fn(`play`,`Main`)}</div>`;case`settings`:return`<div class="settings-list">${[[`sound`,`Efek suara`],[`music`,`Musik latar`],[`reduced`,`Kurangi gerakan`]].map(([e,t])=>`<button data-switch="${e}" role="switch" aria-checked="${i[e]}">${t}<i></i></button>`).join(``)}</div>
          <div class="links">${fn(`help`,`Cara bermain`,`secondary`)+fn(`confirm`,`Ulang progres`,`quiet`)}</div>
          ${dn(r.persistent?`Progres disimpan otomatis di perangkat ini.`:`Penyimpanan diblokir. Progres hanya berlaku untuk sesi ini.`)}`;case`profile`:return`<h3>Level ${r.level} · ${r.xp} / ${r.nextXp} XP</h3>
          <div class="details">${nn.map(([e,t,n,i])=>`<div>${rn(n)} ${t}<span><i style="width:${r[e]}%;background:${i}"></i></span>${r[e]}%</div>`).join(``)}</div>
          ${fn(`help`,`Cara bermain`)}`;case`help`:return`<ul class="instructions">
          <li><b>Elus</b> kepala Softron atau tahan sebentar. Ketuk salah satu tangan agar dia melambai dengan tangan itu.</li>
          <li><b>Ketuk dua kali</b> di tempat yang sama untuk pukulan kartun. Kepala, perut, tangan, kaki, dan ekornya punya reaksi berbeda.</li>
          <li><b>Lompat</b> dengan menggeser ke atas atau mengetuk kakinya. Ketuk ekornya untuk joget.</li>
          <li><b>Bicara</b> dengan mengetuk mikrofon. Setelah hening atau paling lama 7 detik, Softron menirukan suaramu. Rekaman hanya diproses di perangkat ini, lalu dibuang.</li>
          <li><b>Rawat</b> Softron dengan makanan, mandi, sikat gigi, dan tidur. Ketuk bintang untuk melihat kondisinya.</li>
          <li><b>Main</b> untuk mendapat koin dan XP. Pilih Baju untuk mencoba pakaian sebelum membeli.</li>
          </ul>${fn(`close`,`Ayo main!`)}`;case`confirm`:return`${dn(`Level, koin, pakaian, misi dan rekor permainan di perangkat ini akan terhapus. Progres yang dihapus tidak bisa dipulihkan.`)}
          <div class="links">${fn(`settings`,`Batal`)+fn(`reset`,`Hapus progres`,`danger`)}</div>`;case`photo`:return`<canvas id="picture" width="1080" height="1080"></canvas>${fn(`savePhoto`,`Simpan foto`)}`}})()}</section>`}function mn(e,t,n,r){let i,a,o=!1,s=()=>{a?.remove(),i=a=null,n.anticipate(!1)};e.addEventListener(`pointerdown`,e=>{let t=e.target.closest(`[data-eat]`);t&&e.isPrimary&&e.button===0&&(o=!1,i={id:t.dataset.eat,x:e.clientX,y:e.clientY},t.setPointerCapture(e.pointerId))}),e.addEventListener(`pointermove`,r=>{if(i&&r.isPrimary){if(!a){let n=r.clientX-i.x,o=r.clientY-i.y;if(Math.hypot(n,o)<12||o>-8&&t.getBoundingClientRect().width>window.innerWidth*.7)return;a=document.createElement(`div`),a.className=`drag-snack`,a.innerHTML=_e(i.id),e.appendChild(a)}n.anticipate(r),a.style.left=r.clientX+`px`,a.style.top=r.clientY+`px`}}),e.addEventListener(`pointerup`,e=>{if(i&&e.isPrimary){if(a){o=!0;let n=t.getBoundingClientRect();Math.hypot(e.clientX-(n.left+n.width*.5),e.clientY-(n.top+n.height*.51))<n.width*.21&&r(i.id)}s()}}),e.addEventListener(`click`,e=>{o&&e.target.closest(`[data-eat]`)&&e.detail&&e.stopPropagation(),o=!1}),e.addEventListener(`pointercancel`,s),e.addEventListener(`close`,s)}function hn(e=`happy`,t=84){let n=e===`cheer`?`753 0`:e===`oops`?`753 530`:`41 530`;return`<svg width="${t}" height="${t*.74}" viewBox="${n} 693 516" aria-hidden="true">
    <image width="1494" height="1052" href="./faces.webp" />
  </svg>`}function gn(e){return`<svg class="sf-arc-card-art" viewBox="0 ${{"tangkap-pisang":2,"lompat-rimba":469,"memori-buah":937}[e]} 1122 461" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <image width="1122" height="1402" href="./arcade.webp" />
  </svg>`}var _n=[{id:`pisang`,label:`Pisang`,bg:`#FFF3C4`,svg:`<svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M14 42 C20 18 44 10 52 22 C41 24 33 34 29 48 C21 51 12 49 14 42 Z" fill="#FFD43B" stroke="#482b20" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M48 16 L54 14" stroke="#6E4427" stroke-width="4" stroke-linecap="round"/>
      <path d="M22 39 C26 28 36 22 44 23" fill="none" stroke="#FFF4B5" stroke-width="3" stroke-linecap="round"/>
    </svg>`},{id:`nanas`,label:`Nanas`,bg:`#FFE8B6`,svg:`<svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M24 22 L32 8 L40 22 Z" fill="#2FB373" stroke="#482b20" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M18 24 L26 12 L30 24 Z" fill="#4CD482" stroke="#482b20" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M46 24 L38 12 L34 24 Z" fill="#4CD482" stroke="#482b20" stroke-width="2.5" stroke-linejoin="round"/>
      <ellipse cx="32" cy="40" rx="16" ry="18" fill="#F7B728" stroke="#482b20" stroke-width="3.2"/>
      <path d="M22 32 L42 48 M42 32 L22 48" stroke="#D28612" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`},{id:`semangka`,label:`Semangka`,bg:`#DDF9E4`,svg:`<svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M10 30 A22 22 0 0 0 54 30 Z" fill="#2FB373" stroke="#482b20" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M15 30 A17 17 0 0 0 49 30 Z" fill="#FF6464"/>
      <circle cx="25" cy="36" r="2.2" fill="#482b20"/>
      <circle cx="32" cy="41" r="2.2" fill="#482b20"/>
      <circle cx="39" cy="36" r="2.2" fill="#482b20"/>
    </svg>`},{id:`mangga`,label:`Mangga`,bg:`#FFE5CC`,svg:`<svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M36 14 C48 16 52 34 42 47 C32 58 17 52 16 38 C15 24 25 13 36 14 Z" fill="#FF9F33" stroke="#482b20" stroke-width="3.2"/>
      <path d="M26 24 C32 19 42 22 42 32" fill="none" stroke="#FFD678" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M35 14 C38 8 46 8 48 14 C43 16 39 16 35 14 Z" fill="#35C47C" stroke="#482b20" stroke-width="2.5"/>
    </svg>`},{id:`kelapa`,label:`Kelapa`,bg:`#DAF6F4`,svg:`<svg viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="36" r="19" fill="#8C5332" stroke="#482b20" stroke-width="3.2"/>
      <ellipse cx="32" cy="32" rx="14" ry="11" fill="#FFF9EE" stroke="#482b20" stroke-width="2.6"/>
      <ellipse cx="32" cy="32" rx="8" ry="5.5" fill="#B5F0EC"/>
      <path d="M37 29 L46 11" stroke="#FF6F59" stroke-width="4" stroke-linecap="round"/>
    </svg>`},{id:`naga`,label:`Buah Naga`,bg:`#FFE0EE`,svg:`<svg viewBox="0 0 64 64" aria-hidden="true">
      <ellipse cx="32" cy="36" rx="17" ry="19" fill="#EC4F89" stroke="#482b20" stroke-width="3.2"/>
      <ellipse cx="32" cy="36" rx="11" ry="13" fill="#FFF9F4"/>
      <circle cx="28" cy="31" r="1.7" fill="#482b20"/>
      <circle cx="35" cy="32" r="1.7" fill="#482b20"/>
      <circle cx="31" cy="38" r="1.7" fill="#482b20"/>
      <circle cx="27" cy="42" r="1.7" fill="#482b20"/>
      <circle cx="36" cy="41" r="1.7" fill="#482b20"/>
      <path d="M24 18 L20 11 L30 16 M40 18 L44 11 L34 16" fill="#47C975" stroke="#482b20" stroke-width="2.2" stroke-linejoin="round"/>
    </svg>`},{id:`belimbing`,label:`Belimbing`,bg:`#F4F7C5`,svg:`<svg viewBox="0 0 64 64" aria-hidden="true">
      <polygon points="32,10 38,24 54,25 42,35 46,51 32,42 18,51 22,35 10,25 26,24" fill="#E5DC3F" stroke="#482b20" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="32" cy="33" r="6" fill="#FFF7A8"/>
      <circle cx="30" cy="32" r="1.4" fill="#6E4427"/>
      <circle cx="34" cy="34" r="1.4" fill="#6E4427"/>
    </svg>`},{id:`jambu`,label:`Jambu`,bg:`#DFF7D8`,svg:`<svg viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="37" r="17" fill="#6ED16B" stroke="#482b20" stroke-width="3.2"/>
      <circle cx="32" cy="37" r="11" fill="#FF92A5"/>
      <circle cx="29" cy="35" r="1.6" fill="#FFF3C4"/>
      <circle cx="35" cy="35" r="1.6" fill="#FFF3C4"/>
      <circle cx="32" cy="40" r="1.6" fill="#FFF3C4"/>
      <path d="M32 20 C35 12 43 12 45 18 C40 20 36 20 32 20 Z" fill="#2FA664" stroke="#482b20" stroke-width="2.4"/>
    </svg>`}];function Z(e){switch(e){case`home`:return`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 11.5 L12 4.5 L20 11.5 V19.5 C20 20.1 19.6 20.5 19 20.5 H14.5 V15 H9.5 V20.5 H5 C4.4 20.5 4 20.1 4 19.5 Z" fill="currentColor"/></svg>`;case`sound-on`:return`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 9.5 H8 L13.5 5 V19 L8 14.5 H4 Z" fill="currentColor"/><path d="M16.5 8.5 C18.2 10.2 18.2 13.8 16.5 15.5 M19 6 C22 9 22 15 19 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`;case`sound-off`:return`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 9.5 H8 L13.5 5 V19 L8 14.5 H4 Z" fill="currentColor"/><path d="M16.5 9.5 L21 14 M21 9.5 L16.5 14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`;case`pause`:return`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="6" y="5" width="4.5" height="14" rx="1.8" fill="currentColor"/><rect x="13.5" y="5" width="4.5" height="14" rx="1.8" fill="currentColor"/></svg>`;case`play`:return`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M7 5.5 L19 12 L7 18.5 Z" fill="currentColor"/></svg>`;case`back`:return`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M15 5 L8 12 L15 19" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;case`coin`:return`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="#F7BA2A" stroke="#482b20" stroke-width="2"/><circle cx="12" cy="12" r="5.8" fill="#FFE074"/><path d="M12 8.5 V15.5 M9.8 10.5 H14.2" stroke="#B67210" stroke-width="2" stroke-linecap="round"/></svg>`;case`star`:return`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><polygon points="12,2.5 14.9,8.4 21.4,9.3 16.7,13.9 17.8,20.4 12,17.3 6.2,20.4 7.3,13.9 2.6,9.3 9.1,8.4" fill="#F7BA2A" stroke="#482b20" stroke-width="1.8" stroke-linejoin="round"/></svg>`;case`star-empty`:return`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><polygon points="12,2.5 14.9,8.4 21.4,9.3 16.7,13.9 17.8,20.4 12,17.3 6.2,20.4 7.3,13.9 2.6,9.3 9.1,8.4" fill="#E8D8BF" stroke="#A68B73" stroke-width="1.8" stroke-linejoin="round"/></svg>`;case`heart`:return`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 20.5 C12 20.5 4 14.9 4 9.3 C4 6.5 6.2 4.5 8.8 4.5 C10.4 4.5 11.5 5.3 12 6.4 C12.5 5.3 13.6 4.5 15.2 4.5 C17.8 4.5 20 6.5 20 9.3 C20 14.9 12 20.5 12 20.5 Z" fill="#FF5D6C" stroke="#482b20" stroke-width="1.8" stroke-linejoin="round"/></svg>`;case`heart-empty`:return`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 20.5 C12 20.5 4 14.9 4 9.3 C4 6.5 6.2 4.5 8.8 4.5 C10.4 4.5 11.5 5.3 12 6.4 C12.5 5.3 13.6 4.5 15.2 4.5 C17.8 4.5 20 6.5 20 9.3 C20 14.9 12 20.5 12 20.5 Z" fill="#E9D8C2" stroke="#A68B73" stroke-width="1.8" stroke-linejoin="round"/></svg>`;case`trophy`:return`<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M7 4 H17 V10 C17 13.3 14.8 15.5 12 15.5 C9.2 15.5 7 13.3 7 10 Z" fill="#F7BA2A" stroke="#482b20" stroke-width="1.8"/><path d="M7 6 H4.5 C4.5 9.5 5.8 11 7.5 11 M17 6 H19.5 C19.5 9.5 18.2 11 16.5 11" fill="none" stroke="#482b20" stroke-width="1.8" stroke-linecap="round"/><path d="M12 15.5 V19 M8.5 19.5 H15.5" stroke="#482b20" stroke-width="2" stroke-linecap="round"/></svg>`;case`xp`:return`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><polygon points="13,2.5 5.5,13 11.5,13 10.5,21.5 18.5,11 12.5,11" fill="#16B5A3" stroke="#482b20" stroke-width="1.8" stroke-linejoin="round"/></svg>`;default:return``}}function vn(e,{x:t,y:n,scale:r=1,tilt:i=0,mood:a=`happy`,withBasket:o=!1,runPhase:s=0,airborne:c=!1,facing:l=1,blink:u=!1,scaleX:d=1,scaleY:f=1}){e.save(),e.translate(t,n),e.rotate(i),e.scale(l*r*d,r*f),e.save();let p=Math.sin(s*2)*.22;e.rotate(p),e.strokeStyle=`#8C5332`,e.lineWidth=6,e.lineCap=`round`,e.beginPath(),e.moveTo(-16,12),e.bezierCurveTo(-34,10,-36,-12,-24,-14),e.stroke(),e.restore();let m=c?.5:Math.sin(s)*.6;e.fillStyle=`#8C5332`,e.strokeStyle=`#482b20`,e.lineWidth=2.4,e.save(),e.translate(-8,22),e.rotate(-m),e.beginPath(),e.ellipse(0,6,6.5,9,0,0,Math.PI*2),e.fill(),e.stroke(),e.restore(),e.save(),e.translate(8,22),e.rotate(m),e.beginPath(),e.ellipse(0,6,6.5,9,0,0,Math.PI*2),e.fill(),e.stroke(),e.restore(),e.fillStyle=`#9B5E3A`,e.beginPath(),e.ellipse(0,12,18,16,0,0,Math.PI*2),e.fill(),e.stroke(),e.fillStyle=`#FFE6C7`,e.beginPath(),e.ellipse(2,14,10.5,9.5,0,0,Math.PI*2),e.fill(),e.fillStyle=`#16B5A3`,e.beginPath(),e.moveTo(-16,2),e.quadraticCurveTo(0,11,16,2),e.lineTo(12,12),e.quadraticCurveTo(0,18,-12,12),e.closePath(),e.fill(),e.stroke(),e.fillStyle=`#F7BA2A`,e.beginPath(),e.arc(0,11,3.6,0,Math.PI*2),e.fill();for(let t of[-22,22])e.fillStyle=`#9B5E3A`,e.beginPath(),e.arc(t,-16,9,0,Math.PI*2),e.fill(),e.stroke(),e.fillStyle=`#FBD3A8`,e.beginPath(),e.arc(t,-16,5,0,Math.PI*2),e.fill();if(e.fillStyle=`#9B5E3A`,e.beginPath(),e.arc(0,-15,22,0,Math.PI*2),e.fill(),e.stroke(),e.fillStyle=`#9B5E3A`,e.beginPath(),e.moveTo(-4,-36),e.quadraticCurveTo(-2,-46,5,-39),e.quadraticCurveTo(10,-44,10,-35),e.fill(),e.stroke(),e.fillStyle=`#35C47C`,e.beginPath(),e.ellipse(13,-36,7,4,-.45,0,Math.PI*2),e.fill(),e.stroke(),e.fillStyle=`#FFE6C7`,e.beginPath(),e.arc(-6,-16,10,0,Math.PI*2),e.arc(6,-16,10,0,Math.PI*2),e.ellipse(0,-9,15,11,0,0,Math.PI*2),e.fill(),e.fillStyle=`rgba(255, 148, 130, 0.65)`,e.beginPath(),e.ellipse(-11,-9,4,2.4,0,0,Math.PI*2),e.ellipse(11,-9,4,2.4,0,0,Math.PI*2),e.fill(),e.strokeStyle=`#482b20`,e.fillStyle=`#482b20`,e.lineWidth=2.6,a===`hurt`)for(let t of[-7,7])e.beginPath(),e.moveTo(t-3.5,-19),e.lineTo(t+3.5,-13),e.moveTo(t+3.5,-19),e.lineTo(t-3.5,-13),e.stroke();else if(u)for(let t of[-7,7])e.beginPath(),e.moveTo(t-4,-16),e.quadraticCurveTo(t,-13,t+4,-16),e.stroke();else for(let t of[-7,7])e.beginPath(),e.arc(t,-16,4.1,0,Math.PI*2),e.fill(),e.fillStyle=`#ffffff`,e.beginPath(),e.arc(t-1.3,-17.5,1.5,0,Math.PI*2),e.fill(),e.fillStyle=`#482b20`;e.fillStyle=`#6B3C26`,e.beginPath(),e.ellipse(0,-11,2.6,1.7,0,0,Math.PI*2),e.fill(),a===`hurt`?(e.beginPath(),e.arc(0,-5,3.6,0,Math.PI*2),e.fill()):a===`excited`?(e.fillStyle=`#E65A5A`,e.beginPath(),e.arc(0,-6.5,5.5,0,Math.PI),e.closePath(),e.fill(),e.stroke()):(e.beginPath(),e.moveTo(-6,-6.5),e.quadraticCurveTo(0,-1,6,-6.5),e.stroke()),o&&(e.save(),e.translate(0,14),e.fillStyle=`#E49D43`,e.strokeStyle=`#482b20`,e.lineWidth=2.6,e.beginPath(),e.moveTo(-34,-8),e.lineTo(34,-8),e.lineTo(25,16),e.lineTo(-25,16),e.closePath(),e.fill(),e.stroke(),e.fillStyle=`#F5BA5B`,e.beginPath(),typeof e.roundRect==`function`?e.roundRect(-37,-13,74,9,4.5):e.rect(-37,-13,74,9),e.fill(),e.stroke(),e.strokeStyle=`#B66F1D`,e.lineWidth=1.8,e.beginPath(),e.moveTo(-29,3),e.lineTo(29,3),e.moveTo(-14,-4),e.lineTo(-11,15),e.moveTo(0,-4),e.lineTo(0,15),e.moveTo(14,-4),e.lineTo(11,15),e.stroke(),e.fillStyle=`#9B5E3A`,e.strokeStyle=`#482b20`,e.lineWidth=2.2,e.beginPath(),e.arc(-28,-9,6,0,Math.PI*2),e.arc(28,-9,6,0,Math.PI*2),e.fill(),e.stroke(),e.restore()),e.restore()}function yn(e,t,n,r=18,i=!1,a=0){e.save(),e.translate(t,n),e.rotate(a);let o=r/18;e.scale(o,o),i&&(e.shadowColor=`rgba(255, 209, 60, 0.85)`,e.shadowBlur=12),e.fillStyle=i?`#FFE45E`:`#FFD13B`,e.strokeStyle=`#482b20`,e.lineWidth=2.5,e.beginPath(),e.moveTo(-14,8),e.bezierCurveTo(-10,-14,12,-18,17,-6),e.bezierCurveTo(8,-5,1,3,-1,14),e.bezierCurveTo(-8,16,-15,14,-14,8),e.closePath(),e.fill(),e.stroke(),e.shadowBlur=0,e.strokeStyle=i?`#FFFFFF`:`#FFF4B5`,e.lineWidth=2.4,e.lineCap=`round`,e.beginPath(),e.moveTo(-7,5),e.quadraticCurveTo(-2,-6,9,-8),e.stroke(),e.strokeStyle=`#6E4427`,e.lineWidth=3,e.beginPath(),e.moveTo(15,-8),e.lineTo(19,-11),e.stroke(),e.restore()}var bn=[523.25,587.33,659.25,783.99,880,1046.5,1174.66,1318.51];function xn(e=!0){let t=!!e,n=null,r=!1,i=new Set;function a(){if(r||!t||typeof window>`u`)return null;let e=window.AudioContext||window.webkitAudioContext;if(!e)return null;if(!n)try{n=new e}catch{return null}return n.state===`suspended`&&n.resume().catch(()=>{}),n}function o({freq:e=520,endFreq:t=null,duration:n=.12,type:r=`triangle`,gain:o=.14,delay:s=0,attack:c=.008}){let l=a();if(l)try{let a=l.currentTime+s,u=l.createOscillator(),d=l.createGain();u.type=r,u.frequency.setValueAtTime(Math.max(40,e),a),t!==null&&u.frequency.exponentialRampToValueAtTime(Math.max(40,t),a+n),d.gain.setValueAtTime(1e-4,a),d.gain.linearRampToValueAtTime(o,a+c),d.gain.exponentialRampToValueAtTime(1e-4,a+n),u.connect(d),d.connect(l.destination),i.add(u),u.onended=()=>{i.delete(u);try{u.disconnect(),d.disconnect()}catch{}},u.start(a),u.stop(a+n+.02)}catch{}}return{isEnabled(){return t},setEnabled(e){t=!!e},toggle(){return t=!t,t&&this.playClick(),t},unlock(){a()},playClick(){o({freq:540,endFreq:680,duration:.075,type:`triangle`,gain:.1})},playStart(){o({freq:440,duration:.09,type:`triangle`,gain:.12,delay:0}),o({freq:587.33,duration:.09,type:`triangle`,gain:.13,delay:.07}),o({freq:880,duration:.16,type:`sine`,gain:.14,delay:.14})},playCatch(e=1){let t=bn[Math.min(bn.length-1,Math.max(0,e-1))];o({freq:t,endFreq:t*1.12,duration:.11,type:`triangle`,gain:.14}),o({freq:t*2,duration:.07,type:`sine`,gain:.05,delay:.02})},playBonus(){o({freq:659.25,duration:.1,type:`triangle`,gain:.13,delay:0}),o({freq:880,duration:.11,type:`triangle`,gain:.14,delay:.06}),o({freq:1174.66,duration:.18,type:`sine`,gain:.15,delay:.12})},playHeal(){o({freq:523.25,duration:.11,type:`sine`,gain:.13,delay:0}),o({freq:659.25,duration:.12,type:`sine`,gain:.14,delay:.08}),o({freq:1046.5,duration:.2,type:`sine`,gain:.13,delay:.16})},playJump(e=!1){e?(o({freq:430,endFreq:860,duration:.15,type:`sine`,gain:.13}),o({freq:660,endFreq:1040,duration:.1,type:`triangle`,gain:.07,delay:.03})):o({freq:290,endFreq:610,duration:.13,type:`triangle`,gain:.13})},playHurt(){o({freq:240,endFreq:110,duration:.18,type:`sawtooth`,gain:.1}),o({freq:170,endFreq:88,duration:.2,type:`triangle`,gain:.12,delay:.04})},playFlip(){o({freq:380,endFreq:590,duration:.07,type:`sine`,gain:.1})},playMatch(e=1){let t=Math.min(bn.length-2,Math.max(0,e-1)),n=bn[t],r=bn[t+1];o({freq:n,duration:.12,type:`triangle`,gain:.14,delay:0}),o({freq:r,duration:.18,type:`sine`,gain:.15,delay:.07})},playMismatch(){o({freq:280,endFreq:220,duration:.11,type:`triangle`,gain:.1,delay:0}),o({freq:220,endFreq:175,duration:.14,type:`triangle`,gain:.1,delay:.09})},playVictory(){let e=[523.25,659.25,783.99,1046.5];e.forEach((t,n)=>{o({freq:t,duration:n===e.length-1?.34:.12,type:n===e.length-1?`sine`:`triangle`,gain:.14,delay:n*.085})})},playGameOver(){let e=[440,392,329.63,261.63];e.forEach((t,n)=>{o({freq:t,duration:n===e.length-1?.28:.12,type:`triangle`,gain:.11,delay:n*.09})})},destroy(){r=!0;for(let e of i)try{e.stop(),e.disconnect()}catch{}if(i.clear(),n){try{n.close()}catch{}n=null}}}}var Sn=60,Cn=3;function wn({container:e,audio:t,onHudUpdate:n,onRoundEnd:r}){let i=document.createElement(`canvas`);i.className=`sf-arc-canvas`,i.setAttribute(`aria-label`,`Arena permainan Tangkap Pisang`);let a=document.createElement(`div`);a.className=`sf-arc-hint-chip`,a.textContent=`Geser layar / mouse atau tekan ◀ ▶ untuk bergerak`,e.innerHTML=``,e.appendChild(i),e.appendChild(a);let o=i.getContext(`2d`),s=800,c=480,l=1,u=null,d=0,f=!1,p=`ready`,m=!1,h=0,g=Cn,_=Sn,v=0,y=0,b=0,x=.5,S=0,C=0,w=!1,T={x:400,vx:0,targetX:null,tilt:0,runPhase:0,mood:`happy`,moodTimer:0,scaleX:1,scaleY:1,blinkTimer:2.4,isBlinking:!1},E={left:!1,right:!1},D=!1,O=[],k=[],A=[];function j(){if(f)return;let t=e.getBoundingClientRect();s=Math.max(300,Math.floor(t.width||800)),c=Math.max(260,Math.floor(t.height||480)),l=Math.min(2,window.devicePixelRatio||1),i.width=Math.floor(s*l),i.height=Math.floor(c*l),o.setTransform(l,0,0,l,0,0),T.x=N(T.x,48,s-48),p!==`playing`&&ie()}let M=null;typeof ResizeObserver<`u`&&(M=new ResizeObserver(j),M.observe(e)),window.addEventListener(`resize`,j);function N(e,t,n){return Math.max(t,Math.min(n,e))}function P(){n({score:h,hearts:g,maxHearts:Cn,timeLeft:Math.ceil(_),combo:v>=2?v:0,extraLabel:_<=15&&_>0&&p===`playing`?`DEMAM PISANG!`:``})}function F(){h=0,g=Cn,_=Sn,v=0,y=0,b=0,x=.45,S=0,C=0,w=!1,m=!1,O=[],k=[],A=[],T.x=s*.5,T.vx=0,T.targetX=null,T.tilt=0,T.mood=`happy`,T.moodTimer=0,T.scaleX=1,T.scaleY=1,P()}function I(e,t,n,r=`#482b20`){A.push({x:e,y:t,text:n,color:r,life:.9,maxLife:.9})}function L(e,t,n,r=10){for(let i=0;i<r;i++){let a=Math.PI*2*i/r+Math.random()*.5,o=70+Math.random()*140;k.push({x:e,y:t,vx:Math.cos(a)*o,vy:Math.sin(a)*o-40,r:3.5+Math.random()*4,color:n,life:.45+Math.random()*.25,maxLife:.7})}}function ee(){let e=_<=15,t=1-_/Sn,n=Math.min(54,s*.1),r=n+Math.random()*Math.max(40,s-n*2),i=Math.random(),a=`banana`;a=g<Cn&&i<.055?`heart`:i<(e?.22:.1)?`golden`:i<(e?.4:.28)?`mango`:i<(e?.64:.55)?`banana`:i<.82?`coconut`:`spiky`;let o=c*(.35+t*.24+(e?.08:0)),l=(Math.random()-.3)*c*.14;O.push({kind:a,x:r,y:-26,vy:Math.max(150,o+l),swayAmp:a===`spiky`||a===`golden`?28+Math.random()*24:10,swayFreq:2.2+Math.random()*1.8,phase:Math.random()*Math.PI*2,baseX:r,rot:(Math.random()-.5)*.6,vrot:(Math.random()-.5)*2.6,r:a===`golden`?20:a===`coconut`?19:18})}function R(e){if(m||f)return;m=!0,p=`ended`,oe(),P();let n=h>=420?3:h>=220?2:+(h>=80),i=e===`time`&&h>=80;i?t.playVictory():t.playGameOver();let a=e===`hearts`?`Softron menangkap ${b} buah sebelum 3 hati habis (kombo tertinggi x${Math.max(1,y)}).`:`Waktu habis! Softron menangkap ${b} buah dengan kombo tertinggi x${Math.max(1,y)}!`;r({score:h,stars:n,summary:a,won:i})}function te(e){if(S+=e,_=Math.max(0,_-e),_<=15&&!w&&_>0&&(w=!0,t.playBonus(),I(s*.5,c*.34,`DEMAM PISANG!`,`#CF8710`)),_<=0){R(`time`);return}T.blinkTimer-=e,T.blinkTimer<=0&&(T.isBlinking=!T.isBlinking,T.blinkTimer=T.isBlinking?.12:2.2+Math.random()*2.2),T.moodTimer>0&&(T.moodTimer-=e,T.moodTimer<=0&&(T.mood=`happy`)),C>0&&(C=Math.max(0,C-e)),T.scaleX+=(1-T.scaleX)*Math.min(1,e*12),T.scaleY+=(1-T.scaleY)*Math.min(1,e*12);let n=Math.max(460,s*.85),r=+!!E.right-!!E.left;if(r!==0)T.targetX=null,T.vx+=(r*n-T.vx)*Math.min(1,e*15),T.x+=T.vx*e;else if(T.targetX!==null){let t=T.targetX-T.x,r=N(t*14,-n*1.4,n*1.4);T.vx+=(r-T.vx)*Math.min(1,e*18),T.x+=T.vx*e,Math.abs(t)<2&&!D&&(T.targetX=null)}else T.vx*=Math.max(0,1-e*14),T.x+=T.vx*e;T.x=N(T.x,46,s-46),T.tilt=N(T.vx/1400,-.22,.22),T.runPhase+=(Math.abs(T.vx)*.032+2.2)*e;let i=_<=15,a=1-_/Sn;if(x-=e,x<=0){ee();let e=i?.36:.72-a*.24;x=Math.max(.28,e+(Math.random()-.5)*.18)}let o=c-66,l=o+12;for(let n=O.length-1;n>=0;n--){let r=O[n];r.y+=r.vy*e,r.phase+=r.swayFreq*e,r.x=N(r.baseX+Math.sin(r.phase)*r.swayAmp,24,s-24),r.rot+=r.vrot*e;let i=r.x-T.x,a=r.y-l;if(Math.abs(i)<46+r.r*.45&&Math.abs(a)<30+r.r*.45){if(O.splice(n,1),r.kind===`coconut`||r.kind===`spiky`){if(g=Math.max(0,g-1),v=0,T.mood=`hurt`,T.moodTimer=.6,T.scaleX=1.18,T.scaleY=.82,C=.28,t.playHurt(),L(r.x,l,`#FF6F59`,12),I(T.x,o-46,`Aduh! -1 Hati`,`#D94A36`),P(),g<=0){R(`hearts`);return}}else if(r.kind===`heart`)b+=1,g<Cn?(g+=1,I(T.x,o-46,`+1 Hati!`,`#E6496C`)):(h+=25,I(T.x,o-46,`+25 Bonus!`,`#E6496C`)),T.mood=`excited`,T.moodTimer=.45,T.scaleX=.88,T.scaleY=1.14,t.playHeal(),L(r.x,l,`#FF758F`,12),P();else{b+=1,v+=1,v>y&&(y=v);let e=Math.min(4,1+Math.floor((v-1)/4)),n=(r.kind===`golden`?35:r.kind===`mango`?20:10)*e;if(h+=n,T.mood=`excited`,T.moodTimer=.35,T.scaleX=1.14,T.scaleY=.88,r.kind===`golden`)t.playBonus(),L(r.x,l,`#FFD43B`,15),I(T.x,o-48,`PISANG EMAS +${n}!`,`#C97B0C`);else{t.playCatch(v),L(r.x,l,r.kind===`mango`?`#FF9F33`:`#FFE066`,9);let i=e>1?`+${n} (x${e})`:`+${n}`;I(T.x,o-42,i,`#0D8D7F`)}P()}}else r.y>c+34&&((r.kind===`banana`||r.kind===`golden`)&&v>=2&&(v=0,P()),O.splice(n,1))}for(let t=k.length-1;t>=0;t--){let n=k[t];n.x+=n.vx*e,n.y+=n.vy*e,n.vy+=320*e,n.life-=e,n.life<=0&&k.splice(t,1)}for(let t=A.length-1;t>=0;t--){let n=A[t];n.y-=48*e,n.life-=e,n.life<=0&&A.splice(t,1)}P()}function ne(e){if(e.kind===`banana`||e.kind===`golden`)yn(o,e.x,e.y,e.r,e.kind===`golden`,e.rot);else{if(o.save(),o.translate(e.x,e.y),o.rotate(e.rot),e.kind===`mango`)o.fillStyle=`#FF9B30`,o.strokeStyle=`#482b20`,o.lineWidth=2.4,o.beginPath(),o.ellipse(0,2,13,16,.25,0,Math.PI*2),o.fill(),o.stroke(),o.fillStyle=`#FFE07A`,o.beginPath(),o.ellipse(-4,-3,3.5,6,.2,0,Math.PI*2),o.fill(),o.fillStyle=`#35C47C`,o.beginPath(),o.ellipse(5,-14,7,3.8,-.4,0,Math.PI*2),o.fill(),o.stroke();else if(e.kind===`heart`)o.fillStyle=`#FF5D73`,o.strokeStyle=`#482b20`,o.lineWidth=2.4,o.beginPath(),o.moveTo(0,14),o.bezierCurveTo(-18,2,-16,-14,-6,-14),o.bezierCurveTo(-1,-14,0,-9,0,-7),o.bezierCurveTo(0,-9,1,-14,6,-14),o.bezierCurveTo(16,-14,18,2,0,14),o.closePath(),o.fill(),o.stroke(),o.fillStyle=`#FFF`,o.beginPath(),o.arc(-6,-7,3,0,Math.PI*2),o.fill();else if(e.kind===`coconut`)o.fillStyle=`#7C4B2C`,o.strokeStyle=`#482b20`,o.lineWidth=2.6,o.beginPath(),o.arc(0,0,17,0,Math.PI*2),o.fill(),o.stroke(),o.fillStyle=`#482b20`,o.beginPath(),o.arc(-5,-4,2.4,0,Math.PI*2),o.arc(5,-4,2.4,0,Math.PI*2),o.arc(0,4,2.6,0,Math.PI*2),o.fill();else if(e.kind===`spiky`){o.fillStyle=`#7E9E34`,o.strokeStyle=`#482b20`,o.lineWidth=2.3,o.beginPath();for(let e=0;e<20;e++){let t=e%2==0?19:12,n=Math.PI*e/10,r=Math.cos(n)*t,i=Math.sin(n)*t;e===0?o.moveTo(r,i):o.lineTo(r,i)}o.closePath(),o.fill(),o.stroke(),o.fillStyle=`#FF6F59`,o.beginPath(),o.arc(-4,-1,2.4,0,Math.PI*2),o.arc(4,-1,2.4,0,Math.PI*2),o.fill()}o.restore()}}function re(){let e=_<=15&&p===`playing`,t=o.createLinearGradient(0,0,0,c);e?(t.addColorStop(0,`#FFE37A`),t.addColorStop(.55,`#B4F5E4`),t.addColorStop(1,`#F9DF9F`)):(t.addColorStop(0,`#6CE0F7`),t.addColorStop(.6,`#C4F7EA`),t.addColorStop(1,`#F9E3A9`)),o.fillStyle=t,o.fillRect(0,0,s,c);let n=s-78;o.save(),o.translate(n,64),o.fillStyle=`rgba(255, 224, 102, 0.32)`,o.beginPath(),o.arc(0,0,44+Math.sin(S*2.5)*4,0,Math.PI*2),o.fill(),o.fillStyle=`#FFE066`,o.beginPath(),o.arc(0,0,26,0,Math.PI*2),o.fill(),o.restore(),o.fillStyle=`rgba(255, 255, 255, 0.78)`;for(let e=0;e<3;e++){let t=(S*(14+e*6)+e*290)%(s+180)-90,n=54+e*38;o.beginPath(),o.arc(t,n,19,0,Math.PI*2),o.arc(t+18,n-6,22,0,Math.PI*2),o.arc(t+38,n,17,0,Math.PI*2),o.fill()}let r=c-102;o.fillStyle=`#2EC4B6`,o.fillRect(0,r,s,42),o.fillStyle=`rgba(255, 255, 255, 0.35)`;for(let e=0;e<6;e++){let t=(e*170+S*18)%(s+120)-60;o.beginPath(),o.ellipse(t,r+14+e%2*10,28,3,0,0,Math.PI*2),o.fill()}o.fillStyle=`#F6D78E`,o.beginPath(),o.moveTo(0,c-70),o.quadraticCurveTo(s*.5,c-88,s,c-68),o.lineTo(s,c),o.lineTo(0,c),o.closePath(),o.fill(),o.fillStyle=`#5AC469`,o.beginPath(),o.moveTo(0,c-38),o.quadraticCurveTo(s*.3,c-48,s*.65,c-38),o.quadraticCurveTo(s*.85,c-32,s,c-42),o.lineTo(s,c),o.lineTo(0,c),o.closePath(),o.fill();let i=Math.sin(S*2)*6;o.fillStyle=`#2FB373`,o.beginPath(),o.moveTo(0,0),o.quadraticCurveTo(55,8+i,102,42+i),o.quadraticCurveTo(45,36+i*.5,0,56),o.closePath(),o.fill(),o.beginPath(),o.moveTo(s,0),o.quadraticCurveTo(s-55,10-i,s-102,44-i),o.quadraticCurveTo(s-45,38-i*.5,s,58),o.closePath(),o.fill()}function ie(){if(o.save(),C>0){let e=C*22;o.translate((Math.random()-.5)*e,(Math.random()-.5)*e)}re();let e=c-66;o.fillStyle=`rgba(72, 43, 32, 0.18)`,o.beginPath(),o.ellipse(T.x,e+33,34,9,0,0,Math.PI*2),o.fill();for(let e of O)ne(e);vn(o,{x:T.x,y:e,scale:Math.min(1.06,Math.max(.84,s/640)),tilt:T.tilt,mood:T.mood,withBasket:!0,runPhase:T.runPhase,blink:T.isBlinking,scaleX:T.scaleX,scaleY:T.scaleY});for(let e of k)o.globalAlpha=N(e.life/e.maxLife,0,1),o.fillStyle=e.color,o.beginPath(),o.arc(e.x,e.y,e.r,0,Math.PI*2),o.fill();o.globalAlpha=1,o.textAlign=`center`,o.font=`800 18px 'Baloo 2', system-ui, sans-serif`;for(let e of A)o.globalAlpha=N(e.life/e.maxLife,0,1),o.lineWidth=4,o.strokeStyle=`#FFF9EE`,o.strokeText(e.text,e.x,e.y),o.fillStyle=e.color,o.fillText(e.text,e.x,e.y);o.globalAlpha=1,o.restore()}function ae(e){if(f||p!==`playing`)return;d||=e;let t=Math.min(.05,Math.max(0,(e-d)/1e3));d=e,te(t),p===`playing`&&(ie(),u=requestAnimationFrame(ae))}function oe(){u!==null&&(cancelAnimationFrame(u),u=null),d=0}function se(e){if(p!==`playing`)return;let t=i.getBoundingClientRect();T.targetX=N(e.clientX-t.left,44,s-44)}function ce(e){t.unlock(),D=!0,se(e)}function le(e){(D||e.pointerType===`mouse`)&&se(e)}function ue(){D=!1}function z(e){e.code===`ArrowLeft`||e.code===`KeyA`?E.left=!0:(e.code===`ArrowRight`||e.code===`KeyD`)&&(E.right=!0)}function B(e){e.code===`ArrowLeft`||e.code===`KeyA`?E.left=!1:(e.code===`ArrowRight`||e.code===`KeyD`)&&(E.right=!1)}return i.addEventListener(`pointerdown`,ce),i.addEventListener(`pointermove`,le),window.addEventListener(`pointerup`,ue),window.addEventListener(`pointercancel`,ue),window.addEventListener(`keydown`,z),window.addEventListener(`keyup`,B),j(),F(),ie(),{start(){f||(t.unlock(),t.playStart(),F(),p=`playing`,d=0,u=requestAnimationFrame(ae))},pause(){p===`playing`&&(p=`paused`,oe())},resume(){p===`paused`&&!f&&(p=`playing`,d=0,u=requestAnimationFrame(ae))},restart(){this.start()},isPlaying(){return p===`playing`},destroy(){f=!0,oe(),M&&M.disconnect(),window.removeEventListener(`resize`,j),i.removeEventListener(`pointerdown`,ce),i.removeEventListener(`pointermove`,le),window.removeEventListener(`pointerup`,ue),window.removeEventListener(`pointercancel`,ue),window.removeEventListener(`keydown`,z),window.removeEventListener(`keyup`,B),e.innerHTML=``}}}var Tn={challenge:{id:`challenge`,label:`Tantangan 4×4`,pairs:8,cols:4,duration:75},relax:{id:`relax`,label:`Santai 4×3`,pairs:6,cols:4,duration:60}};function En(e){let t=e.slice();for(let e=t.length-1;e>0;e--){let n=Math.floor(Math.random()*(e+1));[t[e],t[n]]=[t[n],t[e]]}return t}function Dn({container:e,audio:t,onHudUpdate:n,onRoundEnd:r}){let i=Tn.challenge,a=`ready`,o=!1,s=!1,c=[],l=[],u=!1,d=0,f=0,p=0,m=0,h=0,g=i.duration,_=0,v=null,y=new Set;function b(e,t){let n=setTimeout(()=>{y.delete(n),o||e()},t);return y.add(n),n}function x(){v!==null&&(clearInterval(v),v=null);for(let e of y)clearTimeout(e);y.clear()}let S=document.createElement(`div`);S.className=`sf-arc-memory-wrap`;let C=document.createElement(`div`);C.className=`sf-arc-mode-row`;let w=document.createElement(`div`);w.className=`sf-arc-memory-banner`,w.textContent=`Siap mengingat buah tropis?`;let T=document.createElement(`div`);T.className=`sf-arc-memory-grid cols-4`,T.setAttribute(`role`,`grid`),T.setAttribute(`aria-label`,`Papan kartu Memori Buah`),S.appendChild(C),S.appendChild(w),S.appendChild(T),e.innerHTML=``,e.appendChild(S);function E(){C.innerHTML=``;for(let e of Object.values(Tn)){let n=document.createElement(`button`);n.type=`button`,n.className=`sf-arc-mode-chip${e.id===i.id?` is-active`:``}`,n.textContent=e.label,n.addEventListener(`click`,()=>{o||(t.unlock(),t.playClick(),i=e,E(),a===`playing`||a===`peeking`?P():(O(),D()))}),C.appendChild(n)}}function D(){n({score:d,hearts:null,maxHearts:0,timeLeft:Math.ceil(g),combo:f>=2?f:0,extraLabel:`Langkah: ${m} · ${h}/${i.pairs}`})}function O(){let e=En(_n).slice(0,i.pairs);c=En([...e,...e]).map((e,t)=>({index:t,fruitId:e.id,label:e.label,bg:e.bg,svg:e.svg,flipped:!1,matched:!1,mismatch:!1,el:null})),l=[],u=!1,d=0,f=0,p=0,m=0,h=0,g=i.duration,_=0,s=!1,k()}function k(){T.innerHTML=``,T.className=`sf-arc-memory-grid cols-${i.cols}`,c.forEach((e,t)=>{let n=document.createElement(`button`);n.type=`button`,n.className=`sf-arc-card-tile`,n.dataset.index=String(t),n.setAttribute(`aria-label`,`Kartu ${t+1}, tertutup`),n.innerHTML=`
        <span class="sf-arc-tile-inner">
          <span class="sf-arc-tile-face sf-arc-tile-back">
            <span class="sf-arc-tile-back-emblem">${Z(`star`)}</span>
          </span>
          <span class="sf-arc-tile-face sf-arc-tile-front" style="background:${e.bg}">
            ${e.svg}
            <span class="sf-arc-tile-label">${e.label}</span>
          </span>
        </span>
      `,n.addEventListener(`click`,()=>N(t)),e.el=n,T.appendChild(n)}),A()}function A(){c.forEach((e,t)=>{if(!e.el)return;e.el.classList.toggle(`is-flipped`,e.flipped),e.el.classList.toggle(`is-matched`,e.matched),e.el.classList.toggle(`is-mismatch`,e.mismatch),e.el.classList.toggle(`is-focused`,t===_&&a===`playing`),e.el.disabled=e.matched;let n=e.matched?`${e.label}, sudah cocok`:e.flipped?`${e.label}, terbuka`:`tertutup`;e.el.setAttribute(`aria-label`,`Kartu ${t+1}, ${n}`)})}function j(){v!==null&&clearInterval(v),v=setInterval(()=>{o||a!==`playing`||(g=Math.max(0,g-1),D(),g<=0&&M(!1))},1e3)}function M(e){if(s||o)return;if(s=!0,a=`ended`,x(),e){let e=Math.floor(g)*6,n=Math.max(0,(i.pairs*3-m)*12);d+=e+n,t.playVictory()}else t.playGameOver();D();let n=0;e?n=g>=Math.floor(i.duration*.35)?3:2:h>=Math.ceil(i.pairs/2)&&(n=1);let c=e?`Semua ${i.pairs} pasang buah cocok dalam ${m} langkah (sisa ${Math.ceil(g)} dtk, kombo maks x${Math.max(1,p)})!`:`Waktu habis! Berhasil mencocokkan ${h} dari ${i.pairs} pasang buah.`;r({score:d,stars:n,summary:c,won:e})}function N(e){if(o||a!==`playing`||u)return;let n=c[e];if(!n||n.flipped||n.matched||(t.unlock(),_=e,n.flipped=!0,l.push(e),t.playFlip(),A(),l.length<2))return;m+=1;let[r,s]=l,g=c[r],v=c[s];if(g.fruitId===v.fruitId){g.matched=!0,v.matched=!0,l=[],h+=1,f+=1,f>p&&(p=f);let e=80+(f-1)*35;d+=e,t.playMatch(f),w.textContent=f>=2?`Hebat! Kombo x${f} · +${e} poin!`:`Cocok! ${g.label} · +${e} poin`,A(),D(),h>=i.pairs&&(u=!0,M(!0))}else f=0,u=!0,g.mismatch=!0,v.mismatch=!0,w.textContent=`Belum cocok — ingat posisinya ya!`,t.playMismatch(),A(),D(),b(()=>{g.flipped=!1,v.flipped=!1,g.mismatch=!1,v.mismatch=!1,l=[],u=!1,a===`playing`&&(w.textContent=`Temukan pasangan buah yang sama!`),A()},650)}function P(){o||(x(),t.unlock(),t.playStart(),O(),a=`peeking`,u=!0,c.forEach(e=>{e.flipped=!0}),w.textContent=`Intip sekilas! Ingat posisi buahnya...`,A(),D(),b(()=>{a===`peeking`&&(c.forEach(e=>{e.flipped=!1}),u=!1,a=`playing`,w.textContent=`Ayo cari pasangan buah tropis!`,A(),j())},1500))}function F(e){if(a!==`playing`)return;let t=c.length;if(!t)return;let n=i.cols;e.code===`ArrowRight`||e.code===`KeyD`?(e.preventDefault(),_=(_+1)%t,A()):e.code===`ArrowLeft`||e.code===`KeyA`?(e.preventDefault(),_=(_-1+t)%t,A()):e.code===`ArrowDown`||e.code===`KeyS`?(e.preventDefault(),_=(_+n)%t,A()):e.code===`ArrowUp`||e.code===`KeyW`?(e.preventDefault(),_=(_-n+t)%t,A()):(e.code===`Space`||e.code===`Enter`)&&(e.preventDefault(),N(_))}return window.addEventListener(`keydown`,F),E(),O(),D(),{start(){P()},pause(){(a===`playing`||a===`peeking`)&&(a=`paused`,x())},resume(){if(a===`paused`&&!o){if(c.every(e=>e.flipped&&!e.matched))c.forEach(e=>{e.flipped=!1});else if(l.length===2){for(let e of l)c[e]&&!c[e].matched&&(c[e].flipped=!1,c[e].mismatch=!1);l=[]}u=!1,a=`playing`,w.textContent=`Ayo lanjutkan pencarian buah!`,A(),j()}},restart(){P()},isPlaying(){return a===`playing`||a===`peeking`},destroy(){o=!0,x(),window.removeEventListener(`keydown`,F),e.innerHTML=``}}}var On=3;function kn({container:e,audio:t,onHudUpdate:n,onRoundEnd:r}){let i=document.createElement(`canvas`);i.className=`sf-arc-canvas`,i.setAttribute(`aria-label`,`Arena permainan Lompat Rimba`);let a=document.createElement(`div`);a.className=`sf-arc-touch-bar`,a.innerHTML=`
    <button type="button" class="sf-arc-touch-pad" data-act="drop" aria-label="Turun cepat">⬇ Turun</button>
    <button type="button" class="sf-arc-touch-pad" data-act="jump" aria-label="Lompat">⬆ Lompat!</button>
  `;let o=document.createElement(`div`);o.className=`sf-arc-hint-chip`,o.textContent=`Ketuk / Spasi untuk lompat (2x lompat ganda) · ⬇ turun cepat`,e.innerHTML=``,e.appendChild(i),e.appendChild(o),e.appendChild(a);let s=i.getContext(`2d`),c=a.querySelector(`[data-act="jump"]`),l=a.querySelector(`[data-act="drop"]`),u=800,d=460,f=365,p=1,m=null,h=0,g=!1,_=`ready`,v=!1,y=0,b=0,x=0,S=On,C=0,w=310,T=0,E=0,D=1.1,O=0,k={x:130,y:0,vy:0,jumpsLeft:2,coyoteTimer:0,jumpBuffer:0,invulnTimer:0,spinAngle:0,runPhase:0,scaleX:1,scaleY:1,mood:`happy`,moodTimer:0,blinkTimer:2.2,isBlinking:!1},A=[],j=[],M=[],N=[];function P(e,t,n){return Math.max(t,Math.min(n,e))}function F(){if(g)return;let t=e.getBoundingClientRect();u=Math.max(300,Math.floor(t.width||800)),d=Math.max(260,Math.floor(t.height||460)),f=Math.floor(d*.78),k.x=P(Math.floor(u*.19),72,165),p=Math.min(2,window.devicePixelRatio||1),i.width=Math.floor(u*p),i.height=Math.floor(d*p),s.setTransform(p,0,0,p,0,0),_!==`playing`&&ue()}let I=null;typeof ResizeObserver<`u`&&(I=new ResizeObserver(F),I.observe(e)),window.addEventListener(`resize`,F);function L(){n({score:y,hearts:S,maxHearts:On,timeLeft:null,combo:0,extraLabel:`🍌 ${C}`})}function ee(){y=0,b=0,x=0,S=On,C=0,w=310,T=0,E=0,D=1.05,O=0,v=!1,A=[],j=[],M=[],N=[],k.y=0,k.vy=0,k.jumpsLeft=2,k.coyoteTimer=.09,k.jumpBuffer=0,k.invulnTimer=0,k.spinAngle=0,k.scaleX=1,k.scaleY=1,k.mood=`happy`,k.moodTimer=0,L()}function R(e,t,n,r=`#0D8D7F`){N.push({x:e,y:t,text:n,color:r,life:.85,maxLife:.85})}function te(e,t,n=`#FFF6DF`,r=7){for(let i=0;i<r;i++)M.push({x:e+(Math.random()-.5)*14,y:t+(Math.random()-.5)*8,vx:-40-Math.random()*110,vy:-30-Math.random()*90,r:3+Math.random()*4.5,color:n,life:.35+Math.random()*.25,maxLife:.6})}function ne(){_===`playing`&&(t.unlock(),k.jumpBuffer=.12)}function re(){return k.y>=-2||k.coyoteTimer>0?(k.vy=-590,k.jumpsLeft=1,k.coyoteTimer=0,k.jumpBuffer=0,k.scaleX=.82,k.scaleY=1.22,t.playJump(!1),te(k.x,f+12,`#FFF3D4`,8),!0):k.jumpsLeft>0&&(k.vy=-530,k.jumpsLeft=0,k.jumpBuffer=0,k.spinAngle=Math.PI*2,k.scaleX=.85,k.scaleY=1.18,t.playJump(!0),te(k.x,f+k.y+12,`#47D7C5`,10),!0)}function ie(){_===`playing`&&k.y<-10&&(k.vy=Math.max(k.vy,680))}function ae(){let e=Math.min(1,T/9e3),t=Math.random(),n=`log`;t<.36?n=`log`:t<.62?n=`crab`:t<.84?n=`totem`:T>650&&(n=`toucan`);let r=u+60,i;if(i=n===`log`?{kind:n,x:r,y:f-22,w:38,h:42,passed:!1,phase:0}:n===`totem`?{kind:n,x:r,y:f-38,w:34,h:74,passed:!1,phase:0}:n===`crab`?{kind:n,x:r,y:f-16,w:40,h:30,passed:!1,phase:Math.random()*6}:{kind:n,x:r,y:f-96,w:46,h:28,passed:!1,phase:Math.random()*6},A.push(i),Math.random()<.8){let e=Math.random()<.18;if(n===`toucan`)for(let t=-1;t<=1;t++)j.push({x:r+t*34,y:f-24,r:14,golden:e&&t===0,bob:t*.7});else{let t=n===`totem`?128:96;for(let n=-1;n<=1;n++)j.push({x:r+n*38,y:f-t+Math.abs(n)*26,r:14,golden:e&&n===0,bob:n*.8})}}let a=1.25-e*.42;D=Math.max(.76,a+Math.random()*.58)}function oe(){if(v||g)return;v=!0,_=`ended`,B(),L();let e=y>=520?3:y>=260?2:+(y>=100),n=e>=1;e>=2?t.playVictory():t.playGameOver();let i=`Softron berlari sejauh ${Math.floor(T/14)}m dan mengumpulkan ${C} pisang hutan!`;r({score:y,stars:e,summary:i,won:n})}function se(e){E+=e,w=Math.min(540,310+E*5.2),T+=w*e,b=Math.floor(T/18),y=b+x,O>0&&(O=Math.max(0,O-e)),k.invulnTimer>0&&(k.invulnTimer=Math.max(0,k.invulnTimer-e)),k.moodTimer>0&&(k.moodTimer-=e,k.moodTimer<=0&&(k.mood=`happy`)),k.blinkTimer-=e,k.blinkTimer<=0&&(k.isBlinking=!k.isBlinking,k.blinkTimer=k.isBlinking?.12:2.1+Math.random()*2.2),k.scaleX+=(1-k.scaleX)*Math.min(1,e*11),k.scaleY+=(1-k.scaleY)*Math.min(1,e*11),k.spinAngle>0&&(k.spinAngle=Math.max(0,k.spinAngle-e*16));let n=k.y<-1;n?k.coyoteTimer=Math.max(0,k.coyoteTimer-e):(k.coyoteTimer=.095,k.jumpsLeft=2,k.runPhase+=w*.045*e),k.jumpBuffer>0&&(k.jumpBuffer=Math.max(0,k.jumpBuffer-e),re()),k.vy+=1580*e,k.y+=k.vy*e,k.y>=0&&(n&&k.vy>220&&(k.scaleX=1.22,k.scaleY=.8,te(k.x,f+12,`#F4D896`,6)),k.y=0,k.vy=0,k.jumpsLeft=2),D-=e,D<=0&&ae();let r=f+k.y-18;for(let n=A.length-1;n>=0;n--){let i=A[n];i.phase+=e*7;let a=i.kind===`crab`?45:i.kind===`toucan`?75:0;i.x-=(w+a)*e;let o=i.kind===`toucan`?i.y+Math.sin(i.phase)*8:i.y;if(k.invulnTimer<=0){let e=Math.abs(k.x-i.x)<16+i.w*.42,n=Math.abs(r-o)<22+i.h*.42;if(e&&n&&(S=Math.max(0,S-1),k.invulnTimer=1.3,k.mood=`hurt`,k.moodTimer=.7,k.vy=-290,O=.3,t.playHurt(),te(k.x,r,`#FF6F59`,12),R(k.x,r-34,`Aduh! -1 Hati`,`#D94A36`),L(),S<=0)){oe();return}}i.x<-80&&A.splice(n,1)}for(let n=j.length-1;n>=0;n--){let i=j[n];i.x-=w*e,i.bob+=e*5;let a=i.y+Math.sin(i.bob)*4,o=k.x-i.x,s=r-a;if(o*o+s*s<1156){C+=1;let e=i.golden?40:15;x+=e,y=b+x,k.mood=`excited`,k.moodTimer=.32,i.golden?(t.playBonus(),te(i.x,a,`#FFD43B`,12),R(i.x,a-18,`EMAS +${e}!`,`#C97B0C`)):(t.playCatch(Math.min(8,1+C%6)),te(i.x,a,`#FFE066`,7),R(i.x,a-16,`+${e}`,`#0D8D7F`)),j.splice(n,1)}else i.x<-50&&j.splice(n,1)}for(let t=M.length-1;t>=0;t--){let n=M[t];n.x+=n.vx*e,n.y+=n.vy*e,n.vy+=260*e,n.life-=e,n.life<=0&&M.splice(t,1)}for(let t=N.length-1;t>=0;t--){let n=N[t];n.y-=42*e,n.life-=e,n.life<=0&&N.splice(t,1)}L()}function ce(){let e=s.createLinearGradient(0,0,0,f);e.addColorStop(0,`#69D8F5`),e.addColorStop(.65,`#C4F7E6`),e.addColorStop(1,`#FFF1C5`),s.fillStyle=e,s.fillRect(0,0,u,d),s.fillStyle=`rgba(255, 224, 102, 0.32)`,s.beginPath(),s.arc(u-84,62,42,0,Math.PI*2),s.fill(),s.fillStyle=`#FFE066`,s.beginPath(),s.arc(u-84,62,24,0,Math.PI*2),s.fill(),s.fillStyle=`rgba(255, 255, 255, 0.8)`;for(let e=0;e<4;e++){let t=u-((T*.08+e*260)%(u+180)-90),n=48+e%2*34;s.beginPath(),s.arc(t,n,18,0,Math.PI*2),s.arc(t+18,n-6,22,0,Math.PI*2),s.arc(t+38,n,16,0,Math.PI*2),s.fill()}let t=T*.16%340;s.fillStyle=`#47C7B2`;for(let e=-340;e<u+340;e+=340)s.beginPath(),s.arc(e-t+170,f+40,190,Math.PI,0),s.fill();let n=T*.42%240;for(let e=-240;e<u+240;e+=240){let t=e-n+90;s.strokeStyle=`#9D6942`,s.lineWidth=10,s.lineCap=`round`,s.beginPath(),s.moveTo(t,f),s.quadraticCurveTo(t-10,f-58,t+6,f-108),s.stroke(),s.fillStyle=`#33B46F`;for(let e of[-2.4,-1.6,-.6,.25])s.save(),s.translate(t+6,f-108),s.rotate(e),s.beginPath(),s.ellipse(22,0,24,8,0,0,Math.PI*2),s.fill(),s.restore()}s.fillStyle=`#53BE63`,s.fillRect(0,f,u,16),s.fillStyle=`#7CE075`,s.fillRect(0,f,u,6),s.fillStyle=`#E0AE66`,s.fillRect(0,f+14,u,d-f-14);let r=T%68;s.fillStyle=`#C9934C`;for(let e=-68;e<u+68;e+=68)s.beginPath(),s.ellipse(e-r+20,f+34,12,4,0,0,Math.PI*2),s.fill()}function le(e){s.save();let t=e.kind===`toucan`?e.y+Math.sin(e.phase)*8:e.y;if(s.translate(e.x,t),e.kind===`log`)s.fillStyle=`#9B6037`,s.strokeStyle=`#482b20`,s.lineWidth=2.6,s.beginPath(),typeof s.roundRect==`function`?s.roundRect(-e.w/2,-e.h/2,e.w,e.h,10):s.rect(-e.w/2,-e.h/2,e.w,e.h),s.fill(),s.stroke(),s.fillStyle=`#D7A06A`,s.beginPath(),s.ellipse(0,-e.h/2+6,e.w*.42,6,0,0,Math.PI*2),s.fill(),s.stroke(),s.fillStyle=`#49C46D`,s.beginPath(),s.arc(-8,6,6,0,Math.PI*2),s.arc(0,9,5,0,Math.PI*2),s.fill();else if(e.kind===`totem`)s.fillStyle=`#B87E4E`,s.strokeStyle=`#482b20`,s.lineWidth=2.6,s.beginPath(),typeof s.roundRect==`function`?s.roundRect(-e.w/2,-e.h/2,e.w,e.h,9):s.rect(-e.w/2,-e.h/2,e.w,e.h),s.fill(),s.stroke(),s.fillStyle=`#16B5A3`,s.fillRect(-e.w/2+4,-14,e.w-8,10),s.fillStyle=`#FFD15C`,s.beginPath(),s.arc(-6,-22,4,0,Math.PI*2),s.arc(6,-22,4,0,Math.PI*2),s.fill(),s.fillStyle=`#482b20`,s.beginPath(),s.arc(-6,-22,1.8,0,Math.PI*2),s.arc(6,-22,1.8,0,Math.PI*2),s.fill(),s.fillStyle=`#FF6F59`,s.fillRect(-9,8,18,8);else if(e.kind===`crab`){let t=Math.abs(Math.sin(e.phase))*4;s.translate(0,-t),s.fillStyle=`#FF6B57`,s.strokeStyle=`#482b20`,s.lineWidth=2.4,s.beginPath(),s.arc(-18,-6,6,0,Math.PI*2),s.arc(18,-6,6,0,Math.PI*2),s.fill(),s.stroke(),s.beginPath(),s.ellipse(0,2,18,13,0,0,Math.PI*2),s.fill(),s.stroke(),s.fillStyle=`#FFF`,s.beginPath(),s.arc(-6,-10,4.2,0,Math.PI*2),s.arc(6,-10,4.2,0,Math.PI*2),s.fill(),s.stroke(),s.fillStyle=`#482b20`,s.beginPath(),s.arc(-6,-10,2,0,Math.PI*2),s.arc(6,-10,2,0,Math.PI*2),s.fill()}else if(e.kind===`toucan`){let t=Math.sin(e.phase*1.8)*10;s.strokeStyle=`#482b20`,s.lineWidth=2.3,s.fillStyle=`#313742`,s.beginPath(),s.ellipse(4,-6+t*.5,14,7,-.35,0,Math.PI*2),s.fill(),s.stroke(),s.fillStyle=`#3E4654`,s.beginPath(),s.ellipse(2,2,17,11,0,0,Math.PI*2),s.fill(),s.stroke(),s.fillStyle=`#FFD43B`,s.beginPath(),s.ellipse(-7,2,8,8,0,0,Math.PI*2),s.fill(),s.fillStyle=`#FF8C32`,s.beginPath(),s.moveTo(-12,-4),s.quadraticCurveTo(-28,-4,-30,4),s.lineTo(-12,6),s.closePath(),s.fill(),s.stroke(),s.fillStyle=`#482b20`,s.beginPath(),s.arc(-8,-2,2.3,0,Math.PI*2),s.fill()}s.restore()}function ue(){if(s.save(),O>0){let e=O*20;s.translate((Math.random()-.5)*e,(Math.random()-.5)*e)}ce();let e=P(1+k.y/220,.35,1);s.fillStyle=`rgba(72, 43, 32, 0.2)`,s.beginPath(),s.ellipse(k.x,f+12,24*e,7*e,0,0,Math.PI*2),s.fill();for(let e of j)yn(s,e.x,e.y+Math.sin(e.bob)*4,e.r,e.golden,Math.sin(e.bob)*.25);for(let e of A)le(e);if(!(k.invulnTimer>0&&Math.floor(k.invulnTimer*14)%2==0)){let e=k.y<-4,t=e?P(k.vy/1900,-.35,.3)+k.spinAngle:.08;vn(s,{x:k.x,y:f+k.y-16,scale:Math.min(.95,Math.max(.76,d/470)),tilt:t,mood:k.mood,withBasket:!1,runPhase:k.runPhase,airborne:e,facing:1,blink:k.isBlinking,scaleX:k.scaleX,scaleY:k.scaleY})}for(let e of M)s.globalAlpha=P(e.life/e.maxLife,0,1),s.fillStyle=e.color,s.beginPath(),s.arc(e.x,e.y,e.r,0,Math.PI*2),s.fill();s.globalAlpha=1,s.textAlign=`center`,s.font=`800 18px 'Baloo 2', system-ui, sans-serif`;for(let e of N)s.globalAlpha=P(e.life/e.maxLife,0,1),s.lineWidth=4,s.strokeStyle=`#FFF9EE`,s.strokeText(e.text,e.x,e.y),s.fillStyle=e.color,s.fillText(e.text,e.x,e.y);s.globalAlpha=1,s.restore()}function z(e){if(g||_!==`playing`)return;h||=e;let t=Math.min(.05,Math.max(0,(e-h)/1e3));h=e,se(t),_===`playing`&&(ue(),m=requestAnimationFrame(z))}function B(){m!==null&&(cancelAnimationFrame(m),m=null),h=0}function V(e){e.preventDefault(),ne()}function H(e){e.preventDefault(),e.stopPropagation(),ne()}function de(e){e.preventDefault(),e.stopPropagation(),ie()}function fe(e){_===`playing`&&(e.code===`Space`||e.code===`ArrowUp`||e.code===`KeyW`?(e.preventDefault(),e.repeat||ne()):(e.code===`ArrowDown`||e.code===`KeyS`)&&(e.preventDefault(),ie()))}return i.addEventListener(`pointerdown`,V),c.addEventListener(`pointerdown`,H),l.addEventListener(`pointerdown`,de),window.addEventListener(`keydown`,fe),F(),ee(),ue(),{start(){g||(t.unlock(),t.playStart(),ee(),_=`playing`,h=0,m=requestAnimationFrame(z))},pause(){_===`playing`&&(_=`paused`,B())},resume(){_===`paused`&&!g&&(_=`playing`,h=0,m=requestAnimationFrame(z))},restart(){this.start()},isPlaying(){return _===`playing`},destroy(){g=!0,B(),I&&I.disconnect(),window.removeEventListener(`resize`,F),i.removeEventListener(`pointerdown`,V),c.removeEventListener(`pointerdown`,H),l.removeEventListener(`pointerdown`,de),window.removeEventListener(`keydown`,fe),e.innerHTML=``}}}var An=`softron_arcade_records_v1`,jn={BANANA:`tangkap-pisang`,JUNGLE:`lompat-rimba`,MEMORY:`memori-buah`},Mn=[{id:jn.BANANA,name:`Tangkap Pisang`,subtitle:`Tangkap pisang matang & hindari kelapa jatuh!`,tag:`Refleks Cepat`,accent:`honey`,rules:[`Geser Softron dengan jari, mouse, atau tombol panah kiri/kanan.`,`Tangkap pisang & buah tropis untuk rangkai kombo tinggi.`,`Hindari kelapa keras & buah berduri — kamu punya 3 hati & 60 detik!`]},{id:jn.JUNGLE,name:`Lompat Rimba`,subtitle:`Lari menyusuri pulau tropis & lompati rintangan!`,tag:`Aksi Lari`,accent:`teal`,rules:[`Ketuk layar, klik, atau tekan Spasi / Panah Atas untuk melompat.`,`Tekan sekali lagi di udara untuk lompat ganda, Panah Bawah untuk turun cepat.`,`Kumpulkan pisang & hindari kayu, karang, kepiting, serta burung hutan!`]},{id:jn.MEMORY,name:`Memori Buah`,subtitle:`Cocokkan pasangan kartu buah pulau dengan cepat!`,tag:`Asah Ingatan`,accent:`coral`,rules:[`Ingat posisi buah saat intip singkat di awal ronde.`,`Buka dua kartu yang sama — pasangan beruntun memberi bonus kombo!`,`Klik, ketuk, atau pakai tombol panah + Spasi sebelum waktu habis.`]}];function Nn(){return{[jn.BANANA]:{bestScore:0,plays:0,bestStars:0},[jn.JUNGLE]:{bestScore:0,plays:0,bestStars:0},[jn.MEMORY]:{bestScore:0,plays:0,bestStars:0}}}function Pn(){let e=Nn();try{if(typeof window>`u`||!window.localStorage)return e;let t=window.localStorage.getItem(An);if(!t)return e;let n=JSON.parse(t);if(!n||typeof n!=`object`)return e;for(let t of Object.values(jn)){let r=n[t];r&&typeof r==`object`&&(e[t]={bestScore:Number.isFinite(r.bestScore)&&r.bestScore>0?Math.floor(r.bestScore):0,plays:Number.isFinite(r.plays)&&r.plays>0?Math.floor(r.plays):0,bestStars:Number.isFinite(r.bestStars)&&r.bestStars>0?Math.min(3,Math.floor(r.bestStars)):0})}return e}catch{return e}}function Fn(e,t,n=0){let r=Math.max(0,Math.floor(Number(t)||0)),i=Math.max(0,Math.min(3,Math.floor(Number(n)||0))),a=Pn(),o=a[e]||{bestScore:0,plays:0,bestStars:0},s=r>0&&r>o.bestScore;a[e]={bestScore:Math.max(o.bestScore,r),plays:o.plays+1,bestStars:Math.max(o.bestStars,i)};try{typeof window<`u`&&window.localStorage&&window.localStorage.setItem(An,JSON.stringify(a))}catch{}return{records:a,record:a[e],isNewRecord:s}}function In(e,t,n=0){let r=Math.max(0,Math.floor(Number(t)||0));if(r<=0)return{coins:0,xp:0,score:0};let i=0,a=0;e===jn.BANANA?(i=Math.min(1,.14+r/520),a=Math.min(1,.18+r/480)):e===jn.JUNGLE?(i=Math.min(1,.14+r/680),a=Math.min(1,.18+r/620)):e===jn.MEMORY?(i=Math.min(1,.16+r/950),a=Math.min(1,.2+r/880)):(i=Math.min(1,.15+r/600),a=Math.min(1,.2+r/550));let o=n>=3?.12:n===2?.05:0;return{coins:Ln(Math.round((i+o)*30),1,30),xp:Ln(Math.round((a+o)*15),1,15),score:r}}function Ln(e,t,n){let r=Math.floor(Number(e)||0);return Math.max(t,Math.min(n,r))}var Rn=`
.sf-arc-host {
  box-sizing: border-box;
  overflow: hidden;
  user-select: none;
  -webkit-user-select: none;
}

.sf-arc-root,
.sf-arc-root *,
.sf-arc-root *::before,
.sf-arc-root *::after {
  box-sizing: border-box;
}

.sf-arc-root {
  --sf-ivory: #fff9ee;
  --sf-ivory-soft: #fff2db;
  --sf-border: #e5cfa9;
  --sf-ink: #482b20;
  --sf-ink-muted: #7b5645;
  --sf-teal: #16b5a3;
  --sf-teal-dark: #0d8d7f;
  --sf-teal-light: #d7f7f2;
  --sf-honey: #f7ba2a;
  --sf-honey-dark: #cf8710;
  --sf-honey-light: #fff0bf;
  --sf-coral: #ff6f59;
  --sf-coral-dark: #d94a36;
  --sf-leaf: #46be68;
  --sf-shadow: 0 12px 28px rgba(72, 43, 32, 0.14);
  --sf-font-display: 'Baloo 2', 'Fredoka', cursive, system-ui, sans-serif;
  --sf-font-body: 'Nunito', system-ui, -apple-system, sans-serif;

  position: relative;
  width: 100%;
  height: 100%;
  min-height: 100%;
  display: flex;
  flex-direction: column;
  font-family: var(--sf-font-body);
  color: var(--sf-ink);
  background:
    radial-gradient(circle at 12% 14%, rgba(255, 241, 173, 0.85) 0%, rgba(255, 241, 173, 0) 32%),
    radial-gradient(circle at 88% 12%, rgba(255, 255, 255, 0.65) 0%, rgba(255, 255, 255, 0) 28%),
    linear-gradient(180deg, #6ee1f5 0%, #a9f2e6 52%, #f9e6b3 100%);
  overflow: hidden;
  padding: env(safe-area-inset-top, 0px) env(safe-area-inset-right, 0px) env(safe-area-inset-bottom, 0px) env(safe-area-inset-left, 0px);
}

/* Dekorasi pulau tropis latar belakang */
.sf-arc-root::before,
.sf-arc-root::after {
  content: '';
  position: absolute;
  pointer-events: none;
  z-index: 0;
}

.sf-arc-root::before {
  bottom: -90px;
  left: -10%;
  width: 120%;
  height: 220px;
  border-radius: 50% 50% 0 0;
  background: linear-gradient(180deg, #56c971 0%, #37a55b 100%);
  opacity: 0.35;
}

.sf-arc-root::after {
  top: -40px;
  right: -40px;
  width: 220px;
  height: 220px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 224, 102, 0.7) 0%, rgba(255, 224, 102, 0) 70%);
}

.sf-arc-shell {
  position: relative;
  z-index: 1;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* Tombol orisinal bulat & taktil */
.sf-arc-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: 2.5px solid var(--sf-ink);
  border-radius: 999px;
  padding: 10px 18px;
  font-family: var(--sf-font-display);
  font-weight: 700;
  font-size: 1rem;
  line-height: 1.1;
  color: var(--sf-ink);
  background: var(--sf-ivory);
  box-shadow: 0 4px 0 var(--sf-ink);
  cursor: pointer;
  transition: transform 0.12s ease, box-shadow 0.12s ease, background-color 0.15s ease;
  touch-action: manipulation;
  min-height: 44px;
}

.sf-arc-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 5px 0 var(--sf-ink);
}

.sf-arc-btn:active {
  transform: translateY(3px);
  box-shadow: 0 1px 0 var(--sf-ink);
}

.sf-arc-btn:focus-visible {
  outline: 3px solid var(--sf-honey);
  outline-offset: 2px;
}

.sf-arc-btn-primary {
  background: linear-gradient(180deg, #ffd661 0%, var(--sf-honey) 100%);
  color: var(--sf-ink);
}

.sf-arc-btn-teal {
  background: linear-gradient(180deg, #32d1be 0%, var(--sf-teal) 100%);
  color: #ffffff;
  text-shadow: 0 1px 0 rgba(72, 43, 32, 0.35);
}

.sf-arc-btn-coral {
  background: linear-gradient(180deg, #ff8c78 0%, var(--sf-coral) 100%);
  color: #ffffff;
  text-shadow: 0 1px 0 rgba(72, 43, 32, 0.3);
}

.sf-arc-btn-icon {
  padding: 9px 12px;
  min-width: 44px;
}

.sf-arc-btn-sm {
  padding: 7px 14px;
  font-size: 0.92rem;
  min-height: 40px;
}

/* ================= HUB MENU ================= */
.sf-arc-hub {
  width: 100%;
  height: 100%;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 16px 16px 28px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.sf-arc-hub-inner {
  width: 100%;
  max-width: 1040px;
  margin-block: auto;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.sf-arc-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  background: var(--sf-ivory);
  border: 2.5px solid var(--sf-ink);
  border-radius: 24px;
  padding: 12px 16px;
  box-shadow: 0 6px 0 rgba(72, 43, 32, 0.16);
}

.sf-arc-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.sf-arc-mascot-btn {
  border: none;
  background: linear-gradient(180deg, #d7f7f2 0%, #fff2c4 100%);
  border: 2px solid var(--sf-ink);
  border-radius: 20px;
  width: 64px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  cursor: pointer;
  padding: 2px;
  transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.sf-arc-mascot-btn:hover {
  transform: scale(1.06) rotate(-3deg);
}

.sf-arc-mascot-btn.is-boing {
  animation: sfArcBounce 0.48s ease;
}

.sf-arc-title-wrap {
  min-width: 0;
}

.sf-arc-title {
  margin: 0;
  font-family: var(--sf-font-display);
  font-weight: 800;
  font-size: clamp(1.25rem, 2.5vw, 1.8rem);
  line-height: 1.1;
  color: var(--sf-ink);
}

.sf-arc-subtitle {
  margin: 2px 0 0;
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--sf-ink-muted);
}

.sf-arc-top-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.sf-arc-stats-strip {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 16px;
  border-radius: 18px;
  background: rgba(255, 249, 238, 0.88);
  border: 2px solid var(--sf-border);
  font-weight: 700;
  font-size: 0.92rem;
}

.sf-arc-pill-group {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.sf-arc-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border-radius: 999px;
  background: var(--sf-ivory);
  border: 1.8px solid var(--sf-border);
  font-weight: 800;
  font-size: 0.86rem;
  color: var(--sf-ink);
}

.sf-arc-pill-teal {
  background: var(--sf-teal-light);
  border-color: var(--sf-teal);
  color: #0b6b61;
}

.sf-arc-pill-honey {
  background: var(--sf-honey-light);
  border-color: var(--sf-honey);
  color: #7c4d04;
}

.sf-arc-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}

.sf-arc-card {
  display: flex;
  flex-direction: column;
  background: var(--sf-ivory);
  border: 2.5px solid var(--sf-ink);
  border-radius: 26px;
  padding: 14px;
  box-shadow: 0 7px 0 rgba(72, 43, 32, 0.16);
  transition: transform 0.18s ease, box-shadow 0.18s ease;
}

.sf-arc-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 11px 0 rgba(72, 43, 32, 0.18);
}

.sf-arc-card-art-wrap {
  position: relative;
  border-radius: 18px;
  overflow: hidden;
  border: 2px solid var(--sf-ink);
  background: #d8f8ee;
  aspect-ratio: 2 / 1;
}

.sf-arc-card-art {
  width: 100%;
  height: 100%;
  display: block;
}

.sf-arc-card-tag {
  position: absolute;
  top: 8px;
  left: 8px;
  padding: 3px 10px;
  border-radius: 999px;
  font-family: var(--sf-font-display);
  font-weight: 700;
  font-size: 0.78rem;
  background: var(--sf-ivory);
  border: 2px solid var(--sf-ink);
  color: var(--sf-ink);
}

.sf-arc-card-body {
  display: flex;
  flex-direction: column;
  flex: 1;
  padding: 12px 4px 4px;
  gap: 8px;
}

.sf-arc-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.sf-arc-card-title {
  margin: 0;
  font-family: var(--sf-font-display);
  font-weight: 800;
  font-size: 1.3rem;
  line-height: 1.15;
}

.sf-arc-stars {
  display: inline-flex;
  align-items: center;
  gap: 2px;
}

.sf-arc-card-desc {
  margin: 0;
  font-size: 0.92rem;
  line-height: 1.4;
  color: var(--sf-ink-muted);
  font-weight: 700;
  flex: 1;
}

.sf-arc-card-record {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: var(--sf-ivory-soft);
  border: 1.8px dashed var(--sf-border);
  border-radius: 14px;
  padding: 8px 11px;
  font-size: 0.85rem;
  font-weight: 800;
}

.sf-arc-card-record span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.sf-arc-card-cta {
  width: 100%;
  margin-top: 4px;
  font-size: 1.05rem;
}

/* ================= STAGE PERMAINAN ================= */
.sf-arc-stage {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 10px 14px 14px;
  gap: 10px;
  overflow: hidden;
}

.sf-arc-hud {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  background: var(--sf-ivory);
  border: 2.5px solid var(--sf-ink);
  border-radius: 20px;
  padding: 8px 12px;
  box-shadow: 0 5px 0 rgba(72, 43, 32, 0.14);
  flex-shrink: 0;
}

.sf-arc-hud-left,
.sf-arc-hud-center,
.sf-arc-hud-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.sf-arc-hud-center {
  flex-wrap: wrap;
  justify-content: center;
}

.sf-arc-hud-game {
  font-family: var(--sf-font-display);
  font-weight: 800;
  font-size: 1.08rem;
  white-space: nowrap;
}

.sf-arc-metric {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: var(--sf-ivory-soft);
  border: 2px solid var(--sf-border);
  border-radius: 999px;
  padding: 4px 12px;
  font-family: var(--sf-font-display);
  font-weight: 800;
  font-size: 0.98rem;
  min-height: 36px;
}

.sf-arc-metric-score {
  background: var(--sf-honey-light);
  border-color: var(--sf-honey);
}

.sf-arc-metric-combo {
  background: var(--sf-teal-light);
  border-color: var(--sf-teal);
  color: #0b6b61;
  transition: transform 0.15s ease;
}

.sf-arc-metric-combo.is-pop {
  transform: scale(1.12);
}

.sf-arc-hearts {
  display: inline-flex;
  align-items: center;
  gap: 2px;
}

.sf-arc-playwrap {
  position: relative;
  flex: 1;
  min-height: 0;
  width: 100%;
  max-width: 1080px;
  margin: 0 auto;
  border-radius: 26px;
  border: 3px solid var(--sf-ink);
  background: var(--sf-ivory);
  box-shadow: var(--sf-shadow);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.sf-arc-canvas {
  width: 100%;
  height: 100%;
  display: block;
  touch-action: none;
  cursor: pointer;
}

/* Kontrol bantu sentuh untuk aksi */
.sf-arc-touch-bar {
  position: absolute;
  left: 12px;
  right: 12px;
  bottom: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  pointer-events: none;
  z-index: 4;
}

.sf-arc-touch-pad {
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-width: 58px;
  min-height: 52px;
  padding: 0 18px;
  border-radius: 999px;
  border: 2.5px solid var(--sf-ink);
  background: rgba(255, 249, 238, 0.88);
  color: var(--sf-ink);
  font-family: var(--sf-font-display);
  font-weight: 800;
  font-size: 1rem;
  box-shadow: 0 4px 0 rgba(72, 43, 32, 0.35);
  touch-action: none;
  cursor: pointer;
}

.sf-arc-touch-pad:active {
  transform: translateY(2px);
  background: var(--sf-honey-light);
}

.sf-arc-hint-chip {
  position: absolute;
  bottom: 10px;
  left: 50%;
  transform: translateX(-50%);
  pointer-events: none;
  z-index: 3;
  background: rgba(255, 249, 238, 0.88);
  border: 1.8px solid var(--sf-border);
  border-radius: 999px;
  padding: 4px 12px;
  font-size: 0.78rem;
  font-weight: 800;
  color: var(--sf-ink-muted);
  white-space: nowrap;
  max-width: calc(100% - 12px);
}

/* ================= MEMORI BUAH ================= */
.sf-arc-memory-wrap {
  width: 100%;
  height: 100%;
  container-type: size;
  display: grid;
  grid-template-rows: auto auto minmax(0, 1fr);
  grid-template-columns: minmax(0, 1fr);
  align-items: center;
  justify-items: center;
  padding: 14px;
  gap: 10px;
  background:
    radial-gradient(circle at 18% 18%, rgba(255, 235, 166, 0.7), transparent 40%),
    linear-gradient(180deg, #dcf8f0 0%, #fff7e6 100%);
  overflow: hidden;
}

.sf-arc-memory-banner {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 30px;
  font-family: var(--sf-font-display);
  font-weight: 800;
  font-size: 1.02rem;
  color: #0b756a;
  text-align: center;
  line-height: 1.12;
}

.sf-arc-memory-grid {
  width: 100%;
  height: 100%;
  max-width: min(540px, 115cqh - 100px);
  max-height: min(540px, 100cqw);
  display: grid;
  gap: 10px;
  grid-auto-rows: minmax(0, 1fr);
  place-items: center;
}

.sf-arc-memory-grid.cols-4 {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.sf-arc-card-tile {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 0;
  max-height: 140px;
  perspective: 800px;
  border: none;
  background: transparent;
  padding: 0;
  cursor: pointer;
  touch-action: manipulation;
  outline: none;
}

.sf-arc-card-tile:focus-visible .sf-arc-tile-inner,
.sf-arc-card-tile.is-focused .sf-arc-tile-inner {
  box-shadow: 0 0 0 4px var(--sf-honey), 0 6px 14px rgba(72, 43, 32, 0.16);
}

.sf-arc-tile-inner {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  border-radius: 18px;
  transform-style: preserve-3d;
  transition: transform 0.36s cubic-bezier(0.22, 1, 0.36, 1);
}

.sf-arc-card-tile.is-flipped .sf-arc-tile-inner,
.sf-arc-card-tile.is-matched .sf-arc-tile-inner {
  transform: rotateY(180deg);
}

.sf-arc-card-tile.is-mismatch .sf-arc-tile-inner {
  animation: sfArcShake 0.38s ease;
}

.sf-arc-card-tile.is-matched .sf-arc-tile-front {
  border-color: var(--sf-teal);
  box-shadow: 0 0 0 3px rgba(22, 181, 163, 0.25);
  animation: sfArcPop 0.35s ease;
}

.sf-arc-tile-face {
  position: absolute;
  inset: 0;
  border-radius: 18px;
  border: 2.5px solid var(--sf-ink);
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 6px;
}

.sf-arc-tile-back {
  background:
    radial-gradient(circle at 30% 25%, rgba(255, 255, 255, 0.25), transparent 55%),
    linear-gradient(155deg, #24c6b3 0%, #0e9488 100%);
  box-shadow: inset 0 -4px 0 rgba(72, 43, 32, 0.16);
}

.sf-arc-tile-back-emblem {
  width: 54%;
  height: 54%;
  border-radius: 50%;
  background: rgba(255, 249, 238, 0.22);
  border: 2px dashed rgba(255, 249, 238, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
}

.sf-arc-tile-front {
  transform: rotateY(180deg);
  background: var(--sf-ivory);
  gap: 2px;
}

.sf-arc-tile-front svg {
  width: 68%;
  height: 68%;
  display: block;
}

.sf-arc-tile-label {
  font-family: var(--sf-font-display);
  font-weight: 700;
  font-size: clamp(0.66rem, 1.5vw, 0.82rem);
  line-height: 1;
  color: var(--sf-ink);
}

.sf-arc-mode-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
}

.sf-arc-mode-chip {
  border: 2px solid var(--sf-ink);
  border-radius: 999px;
  padding: 6px 14px;
  background: var(--sf-ivory);
  color: var(--sf-ink);
  font-family: var(--sf-font-display);
  font-weight: 700;
  font-size: 0.9rem;
  cursor: pointer;
}

.sf-arc-mode-chip.is-active {
  background: var(--sf-teal);
  color: #ffffff;
}

/* ================= MODAL / OVERLAY ================= */
.sf-arc-overlay {
  position: absolute;
  inset: 0;
  z-index: 12;
  background: rgba(45, 26, 18, 0.48);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  animation: sfArcFadeIn 0.18s ease;
}

.sf-arc-modal {
  width: 100%;
  max-width: 440px;
  max-height: 100%;
  overflow-y: auto;
  background: var(--sf-ivory);
  border: 3px solid var(--sf-ink);
  border-radius: 28px;
  padding: 20px 22px;
  box-shadow: 0 14px 34px rgba(45, 26, 18, 0.28);
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.sf-arc-modal-title {
  margin: 0;
  font-family: var(--sf-font-display);
  font-weight: 800;
  font-size: 1.55rem;
  line-height: 1.15;
}

.sf-arc-modal-sub {
  margin: 0;
  font-size: 0.94rem;
  font-weight: 700;
  color: var(--sf-ink-muted);
}

.sf-arc-rules-list {
  width: 100%;
  margin: 0;
  padding: 12px 14px 12px 28px;
  text-align: left;
  background: var(--sf-ivory-soft);
  border: 2px solid var(--sf-border);
  border-radius: 18px;
  font-size: 0.9rem;
  font-weight: 700;
  line-height: 1.45;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.sf-arc-result-score {
  font-family: var(--sf-font-display);
  font-weight: 800;
  font-size: 2.3rem;
  line-height: 1;
  color: var(--sf-ink);
}

.sf-arc-record-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 999px;
  background: linear-gradient(180deg, #ffe270 0%, #f7ba2a 100%);
  border: 2px solid var(--sf-ink);
  font-family: var(--sf-font-display);
  font-weight: 800;
  font-size: 0.86rem;
  animation: sfArcBounce 0.55s ease;
}

.sf-arc-reward-box {
  width: 100%;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.sf-arc-reward-item {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 18px;
  border: 2px solid var(--sf-border);
  background: var(--sf-ivory-soft);
  font-family: var(--sf-font-display);
  font-weight: 800;
  font-size: 1.12rem;
}

.sf-arc-reward-item.coins {
  background: var(--sf-honey-light);
  border-color: var(--sf-honey);
}

.sf-arc-reward-item.xp {
  background: var(--sf-teal-light);
  border-color: var(--sf-teal);
  color: #0b6b61;
}

.sf-arc-modal-actions {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 9px;
  margin-top: 4px;
}

.sf-arc-modal-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 9px;
}

@keyframes sfArcBounce {
  0% { transform: scale(0.92); }
  45% { transform: scale(1.08); }
  100% { transform: scale(1); }
}

@keyframes sfArcPop {
  0% { transform: rotateY(180deg) scale(1); }
  50% { transform: rotateY(180deg) scale(1.08); }
  100% { transform: rotateY(180deg) scale(1); }
}

@keyframes sfArcShake {
  0%, 100% { transform: rotateY(180deg) translateX(0); }
  25% { transform: rotateY(180deg) translateX(-6px); }
  75% { transform: rotateY(180deg) translateX(6px); }
}

@keyframes sfArcFadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

/* ================= RESPONSIVE ================= */
@media (max-width: 900px) {
  .sf-arc-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .sf-arc-hub {
    padding: 12px 12px 24px;
  }
  .sf-arc-topbar {
    flex-wrap: wrap;
    padding: 10px 12px;
  }
  .sf-arc-top-actions {
    width: 100%;
    justify-content: flex-end;
  }
  .sf-arc-mascot-btn {
    width: 52px;
    height: 52px;
  }
  .sf-arc-grid {
    grid-template-columns: 1fr;
    gap: 14px;
  }
  .sf-arc-stage {
    padding: 8px 8px 10px;
    gap: 8px;
  }
  .sf-arc-hud {
    flex-wrap: wrap;
    padding: 7px 10px;
    gap: 8px;
  }
  .sf-arc-hud-center {
    order: 3;
    flex-basis: 100%;
    gap: 4px;
  }
  .sf-arc-metric {
    padding: 3px 7px;
    font-size: 0.88rem;
    min-height: 32px;
  }
  .sf-arc-memory-grid {
    gap: 7px;
  }
  .sf-arc-tile-face {
    border-radius: 14px;
    padding: 4px;
  }
  .sf-arc-hint-chip {
    font-size: 0.72rem;
    padding: 3px 9px;
  }
  .sf-arc-modal {
    padding: 16px;
    border-radius: 22px;
  }
}

@media (max-width: 380px) {
  .sf-arc-hud-game { font-size: 0.91rem; }
  .sf-arc-hud [data-act="pause"] span { display: none; }
  .sf-arc-memory-wrap { padding: 10px; }
  .sf-arc-mode-chip { padding: 6px 9px; }
}

@media (max-width: 900px) {
  .sf-arc-stage:has(.sf-arc-memory-wrap) .sf-arc-metric-combo { display: none; }
  .sf-arc-hint-chip:has(+ .sf-arc-touch-bar) {
    top: 10px;
    bottom: auto;
    width: max-content;
    white-space: normal;
    text-align: center;
  }
}

@media (max-height: 500px) and (orientation: landscape) {
  .sf-arc-stage { padding: 6px; gap: 6px; }
  .sf-arc-hud { padding: 4px 8px; gap: 4px; }
  .sf-arc-hud-game,
  .sf-arc-hud [data-act="pause"] span { display: none; }
  .sf-arc-hud-center { order: 0; flex-basis: auto; gap: 4px; }
  .sf-arc-metric { padding: 3px 6px; font-size: .82rem; min-height: 30px; }
  .sf-arc-touch-bar { bottom: 6px; }
  .sf-arc-touch-pad { min-height: 42px; padding: 0 12px; }
  .sf-arc-hint-chip { display: none; }
  .sf-arc-memory-wrap {
    grid-template-columns: minmax(140px, 30%) 1fr;
    grid-template-rows: 1fr 1fr;
    padding: 8px;
  }
  .sf-arc-mode-row { align-self: end; }
  .sf-arc-memory-banner { align-self: start; font-size: .9rem; }
  .sf-arc-memory-grid {
    grid-column: 2;
    grid-row: 1 / 3;
    max-width: min(100%, 140cqh);
    max-height: 100%;
    gap: 6px;
  }
  .sf-arc-tile-face { padding: 2px; border-radius: 12px; }
  .sf-arc-tile-label { display: none; }
  .sf-arc-tile-front svg { width: 90%; height: 90%; }
}
`;function zn(e,t={}){if(!e||typeof e.appendChild!=`function`)return()=>{};let{onExit:n,onReward:r,soundEnabled:i=!0}=t||{},a=xn(i!==!1),o=!1,s=`hub`,c=null,l=`none`,u=null;e.classList.add(`sf-arc-host`),e.innerHTML=``;let d=document.createElement(`style`);d.setAttribute(`data-sf-arc-style`,`true`),d.textContent=Rn;let f=document.createElement(`div`);f.className=`sf-arc-root`,f.setAttribute(`role`,`region`),f.setAttribute(`aria-label`,`Taman Bermain Softron`);let p=document.createElement(`div`);p.className=`sf-arc-shell`,f.appendChild(p),e.appendChild(d),e.appendChild(f);function m(e){let t=`<span class="sf-arc-stars" aria-hidden="true">`;for(let n=1;n<=3;n++)t+=Z(n<=e?`star`:`star-empty`);return t+=`</span>`}function h(e,t){let n=`<span class="sf-arc-hearts" aria-label="${e} dari ${t} hati">`;for(let r=1;r<=t;r++)n+=Z(r<=e?`heart`:`heart-empty`);return n+=`</span>`}function g(){let e=a.isEnabled();return`${Z(e?`sound-on`:`sound-off`)}<span>${e?`Suara`:`Bisu`}</span>`}function _(){if(c){try{c.destroy()}catch{}c=null}l=`none`}function v(){o||(a.playClick(),_(),typeof n==`function`&&n())}function y(){if(o)return;_(),s=`hub`;let e=Pn(),t=Object.values(e).reduce((e,t)=>e+(t.plays||0),0),n=Object.values(e).reduce((e,t)=>e+(t.bestStars||0),0),r=Mn.map(t=>{let n=e[t.id]||{bestScore:0,plays:0,bestStars:0},r=t.accent===`teal`?`sf-arc-btn-teal`:t.accent===`coral`?`sf-arc-btn-coral`:`sf-arc-btn-primary`;return`
        <article class="sf-arc-card">
          <div class="sf-arc-card-art-wrap">
            ${gn(t.id)}
            <span class="sf-arc-card-tag">${t.tag}</span>
          </div>
          <div class="sf-arc-card-body">
            <div class="sf-arc-card-head">
              <h2 class="sf-arc-card-title">${t.name}</h2>
              ${m(n.bestStars)}
            </div>
            <p class="sf-arc-card-desc">${t.subtitle}</p>
            <div class="sf-arc-card-record">
              <span>${Z(`trophy`)} Rekor: <strong>${n.bestScore}</strong></span>
              <span>Main: ${n.plays}x</span>
            </div>
            <button type="button" class="sf-arc-btn ${r} sf-arc-card-cta" data-launch="${t.id}">
              ${Z(`play`)} Mainkan!
            </button>
          </div>
        </article>
      `}).join(``);p.innerHTML=`
      <div class="sf-arc-hub">
        <div class="sf-arc-hub-inner">
          <header class="sf-arc-topbar">
            <div class="sf-arc-brand">
              <button type="button" class="sf-arc-mascot-btn" data-act="boop" aria-label="Sapa Softron">
                ${hn(`happy`,58)}
              </button>
              <div class="sf-arc-title-wrap">
                <h1 class="sf-arc-title">Taman Bermain Softron</h1>
                <p class="sf-arc-subtitle">Pilih permainan mini seru & kumpulkan koin serta XP!</p>
              </div>
            </div>
            <div class="sf-arc-top-actions">
              <button type="button" class="sf-arc-btn sf-arc-btn-sm" data-act="sound" aria-pressed="${a.isEnabled()}">
                ${g()}
              </button>
              <button type="button" class="sf-arc-btn sf-arc-btn-primary sf-arc-btn-sm" data-act="exit">
                ${Z(`home`)} Kembali ke Rumah
              </button>
            </div>
          </header>

          <div class="sf-arc-stats-strip">
            <div class="sf-arc-pill-group">
              <span class="sf-arc-pill sf-arc-pill-honey">${Z(`star`)} ${n} / 9 Bintang Pulau</span>
              <span class="sf-arc-pill sf-arc-pill-teal">${Z(`trophy`)} ${t} Ronde Selesai</span>
            </div>
            <span>Hadiah per ronde: maks 30 koin & 15 XP</span>
          </div>

          <section class="sf-arc-grid" aria-label="Daftar permainan mini">
            ${r}
          </section>
        </div>
      </div>
    `;let i=p.querySelector(`[data-act="sound"]`),c=p.querySelector(`[data-act="exit"]`),l=p.querySelector(`[data-act="boop"]`);i.addEventListener(`click`,()=>{let e=a.toggle();i.setAttribute(`aria-pressed`,String(e)),i.innerHTML=g()}),c.addEventListener(`click`,v),l.addEventListener(`click`,()=>{a.unlock(),a.playBonus(),l.classList.remove(`is-boing`),l.offsetWidth,l.classList.add(`is-boing`),l.innerHTML=hn(`cheer`,58),u&&clearTimeout(u),u=setTimeout(()=>{!o&&s===`hub`&&l.isConnected&&(l.innerHTML=hn(`happy`,58))},650)}),p.querySelectorAll(`[data-launch]`).forEach(e=>{e.addEventListener(`click`,()=>{a.unlock(),a.playClick(),b(e.getAttribute(`data-launch`))})})}function b(e){if(o)return;let t=Mn.find(t=>t.id===e);if(!t)return;_(),s=`game`,p.innerHTML=`
      <div class="sf-arc-stage">
        <header class="sf-arc-hud">
          <div class="sf-arc-hud-left">
            <button type="button" class="sf-arc-btn sf-arc-btn-sm sf-arc-btn-icon" data-act="back-hub" aria-label="Kembali ke pilih permainan">
              ${Z(`back`)}
            </button>
            <span class="sf-arc-hud-game">${t.name}</span>
          </div>
          <div class="sf-arc-hud-center" data-hud-metrics></div>
          <div class="sf-arc-hud-right">
            <button type="button" class="sf-arc-btn sf-arc-btn-sm sf-arc-btn-icon" data-act="sound" aria-label="Atur suara" aria-pressed="${a.isEnabled()}">
              ${Z(a.isEnabled()?`sound-on`:`sound-off`)}
            </button>
            <button type="button" class="sf-arc-btn sf-arc-btn-primary sf-arc-btn-sm" data-act="pause" aria-label="Jeda permainan">
              ${Z(`pause`)} <span>Jeda</span>
            </button>
          </div>
        </header>
        <main class="sf-arc-playwrap">
          <div data-game-mount style="width:100%;height:100%;position:relative;"></div>
          <div data-overlay-slot></div>
        </main>
      </div>
    `;let n=p.querySelector(`[data-hud-metrics]`),i=p.querySelector(`[data-game-mount]`),u=p.querySelector(`[data-overlay-slot]`),d=p.querySelector(`[data-act="back-hub"]`),f=p.querySelector(`[data-act="sound"]`),g=p.querySelector(`[data-act="pause"]`);function b({score:e=0,hearts:t=null,maxHearts:r=0,timeLeft:i=null,combo:a=0,extraLabel:s=``}){if(o||!n.isConnected)return;let c=[];c.push(`<span class="sf-arc-metric sf-arc-metric-score">Skor: ${Math.floor(e)}</span>`),t!==null&&r>0&&c.push(`<span class="sf-arc-metric">${h(t,r)}</span>`),i!=null&&c.push(`<span class="sf-arc-metric">⏱ ${Math.max(0,Math.ceil(i))}d</span>`),a>=2&&c.push(`<span class="sf-arc-metric sf-arc-metric-combo is-pop">Kombo x${a}</span>`),s&&c.push(`<span class="sf-arc-metric">${s}</span>`),n.innerHTML=c.join(``)}function x(){l=`none`,u.innerHTML=``}function S(){l=`ready`;let e=Pn()[t.id]||{bestScore:0},n=t.rules.map(e=>`<li>${e}</li>`).join(``);u.innerHTML=`
        <div class="sf-arc-overlay">
          <div class="sf-arc-modal" role="dialog" aria-modal="true" aria-label="Aturan ${t.name}">
            ${hn(`happy`,76)}
            <h2 class="sf-arc-modal-title">${t.name}</h2>
            <p class="sf-arc-modal-sub">Rekor terbaikmu: <strong>${e.bestScore}</strong></p>
            <ol class="sf-arc-rules-list">${n}</ol>
            <div class="sf-arc-modal-actions">
              <button type="button" class="sf-arc-btn sf-arc-btn-primary" data-ov="start">
                ${Z(`play`)} Mulai Main!
              </button>
              <button type="button" class="sf-arc-btn sf-arc-btn-sm" data-ov="hub">
                Pilih Permainan Lain
              </button>
            </div>
          </div>
        </div>
      `,u.querySelector(`[data-ov="start"]`).addEventListener(`click`,()=>{x(),c?.start()}),u.querySelector(`[data-ov="hub"]`).addEventListener(`click`,()=>{a.playClick(),y()})}function C(){c&&l!==`result`&&l!==`ready`&&(c.pause(),l=`paused`,u.innerHTML=`
        <div class="sf-arc-overlay">
          <div class="sf-arc-modal" role="dialog" aria-modal="true" aria-label="Permainan dijeda">
            ${hn(`happy`,72)}
            <h2 class="sf-arc-modal-title">Permainan Dijeda</h2>
            <p class="sf-arc-modal-sub">Istirahat sebentar di pulau tropis bersama Softron.</p>
            <div class="sf-arc-modal-actions">
              <button type="button" class="sf-arc-btn sf-arc-btn-primary" data-ov="resume">
                ${Z(`play`)} Lanjutkan
              </button>
              <button type="button" class="sf-arc-btn sf-arc-btn-teal" data-ov="restart">
                Ulangi Ronde
              </button>
              <div class="sf-arc-modal-row">
                <button type="button" class="sf-arc-btn sf-arc-btn-sm" data-ov="hub">Menu Mini-Game</button>
                <button type="button" class="sf-arc-btn sf-arc-btn-sm" data-ov="exit">Ke Rumah</button>
              </div>
            </div>
          </div>
        </div>
      `,u.querySelector(`[data-ov="resume"]`).addEventListener(`click`,()=>{a.playClick(),x(),c?.resume()}),u.querySelector(`[data-ov="restart"]`).addEventListener(`click`,()=>{x(),c?.restart()}),u.querySelector(`[data-ov="hub"]`).addEventListener(`click`,()=>{a.playClick(),y()}),u.querySelector(`[data-ov="exit"]`).addEventListener(`click`,v))}function w({score:e,stars:n=0,summary:i=``,won:d=!1}){if(o||s!==`game`)return;let f=Math.max(0,Math.floor(Number(e)||0)),{record:p,isNewRecord:h}=Fn(t.id,f,n),g=In(t.id,f,n),_={coins:Ln(g.coins,0,30),xp:Ln(g.xp,0,15),game:String(t.name),score:f};if(typeof r==`function`)try{r(_)}catch{}l=`result`;let b=n>=2||d?`cheer`:f>0?`happy`:`oops`,S=n>=3?`Luar Biasa!`:d||n>=1?`Ronde Selesai!`:`Ayo Coba Lagi!`;u.innerHTML=`
        <div class="sf-arc-overlay">
          <div class="sf-arc-modal" role="dialog" aria-modal="true" aria-label="Hasil permainan ${t.name}">
            ${hn(b,82)}
            <h2 class="sf-arc-modal-title">${S}</h2>
            ${m(n)}
            <div class="sf-arc-result-score">${f}</div>
            ${h?`<span class="sf-arc-record-badge">${Z(`trophy`)} REKOR BARU!</span>`:`<span class="sf-arc-modal-sub">Rekor terbaik: ${p.bestScore}</span>`}
            <p class="sf-arc-modal-sub">${i}</p>
            <div class="sf-arc-reward-box" aria-label="Hadiah ronde">
              <div class="sf-arc-reward-item coins">${Z(`coin`)} +${_.coins} Koin</div>
              <div class="sf-arc-reward-item xp">${Z(`xp`)} +${_.xp} XP</div>
            </div>
            <div class="sf-arc-modal-actions">
              <button type="button" class="sf-arc-btn sf-arc-btn-primary" data-ov="replay">
                ${Z(`play`)} Main Lagi
              </button>
              <div class="sf-arc-modal-row">
                <button type="button" class="sf-arc-btn sf-arc-btn-sm" data-ov="hub">Pilih Permainan</button>
                <button type="button" class="sf-arc-btn sf-arc-btn-sm" data-ov="exit">Ke Rumah</button>
              </div>
            </div>
          </div>
        </div>
      `,u.querySelector(`[data-ov="replay"]`).addEventListener(`click`,()=>{x(),c?.restart()}),u.querySelector(`[data-ov="hub"]`).addEventListener(`click`,()=>{a.playClick(),y()}),u.querySelector(`[data-ov="exit"]`).addEventListener(`click`,v)}c=(t.id===jn.BANANA?wn:t.id===jn.JUNGLE?kn:Dn)({container:i,audio:a,onHudUpdate:b,onRoundEnd:w}),d.addEventListener(`click`,()=>{a.playClick(),y()}),f.addEventListener(`click`,()=>{let e=a.toggle();f.setAttribute(`aria-pressed`,String(e)),f.innerHTML=Z(e?`sound-on`:`sound-off`)}),g.addEventListener(`click`,()=>{a.playClick(),l===`paused`?(x(),c?.resume()):l===`none`&&C()}),c._showPause=C,c._resumeFromKey=()=>{x(),c?.resume()},c._startFromKey=()=>{x(),c?.start()},S()}function x(e){if(!o){if(e.code===`Escape`)e.preventDefault(),s===`hub`?v():l===`none`?c?._showPause?.():l===`paused`?(a.playClick(),c?._resumeFromKey?.()):l===`ready`&&(a.playClick(),y());else if(e.code===`KeyP`&&s===`game`)e.preventDefault(),l===`none`?(a.playClick(),c?._showPause?.()):l===`paused`&&(a.playClick(),c?._resumeFromKey?.());else if((e.code===`Enter`||e.code===`Space`)&&s===`game`){if((e.target&&e.target.tagName?e.target.tagName.toUpperCase():``)===`BUTTON`)return;l===`ready`&&(e.preventDefault(),c?._startFromKey?.())}}}function S(){o||document.hidden&&s===`game`&&l===`none`&&c?.isPlaying?.()&&c._showPause?.()}return window.addEventListener(`keydown`,x),document.addEventListener(`visibilitychange`,S),y(),function(){o||(o=!0,u&&=(clearTimeout(u),null),_(),window.removeEventListener(`keydown`,x),document.removeEventListener(`visibilitychange`,S),a.destroy(),f.parentNode===e&&e.removeChild(f),d.parentNode===e&&e.removeChild(d),e.classList.remove(`sf-arc-host`))}}var Q=e=>document.querySelector(e),Bn=h(),{state:Vn}=Bn,$=k(),Hn={sound:!0,music:!1,reduced:matchMedia(`(prefers-reduced-motion: reduce)`).matches},Un=`softron.options.v1`;try{let e=JSON.parse(localStorage.getItem(Un));for(let t in Hn)typeof e?.[t]==`boolean`&&(Hn[t]=e[t])}catch{}var Wn=Q(`#home`),Gn=Q(`#panel`),Kn=Q(`#arcade`),qn=cn(Q(`#hud`),Vn),Jn=``,Yn=`shirt`,Xn=null,Zn=`idle`,Qn,$n=Object.create(Vn,{outfit:{get:()=>Xn?{...Vn.outfit,[Yn]:Xn.id}:Vn.outfit}}),er=tn(Q(`#pet`),$n,{onAction:dr,reducedMotion:()=>Hn.reduced});mn(Gn,Q(`#pet`),er,e=>dr(`eat`,e));function tr(){document.body.classList.toggle(`reduced`,Hn.reduced),$.setSound(Hn.sound),$.setMusic(Hn.music)}tr(),qn(),document.addEventListener(`pointerdown`,()=>$.unlock(),{passive:!0}),document.addEventListener(`keydown`,()=>$.unlock());var nr;function rr(e,t=1900){let n=Gn.open?Q(`#panel .notice`):Q(`#toast`);n.textContent=e,n.hidden=!1,clearTimeout(nr),nr=setTimeout(()=>{n.hidden=!0},t)}var ir=Q(`#motes`);for(let e=0;e<20;e++){let e=document.createElement(`i`);e.style.cssText=`left:${Math.random()*96}%;top:${12+Math.random()*63}%;animation-delay:-${Math.random()*11}s;animation-duration:${6+Math.random()*6}s`,ir.append(e)}function ar(e,t=8){if(!Hn.reduced)for(let n=0;n<t;n++){let t=document.createElement(`span`),r=Math.random()>.5?1:-1,i=e===`bubble`;t.className=i?`bubble`:``,i||(t.innerHTML=Ae(e));let a=Math.random();t.style.cssText=`--dx:${r*(40+a*105)}%;left:${50+r*(4+Math.random()*20)}%;top:${(i?60:40)+Math.random()*13}%;width:${3+Math.random()*4}%;animation-delay:${n*(i?59:48)}ms`,Q(`#particles`).append(t),setTimeout(()=>t.remove(),1400+n*65)}}function or(){Gn.close(),Jn=``,Xn=null,Gn.innerHTML=``,document.body.classList.remove(`tray-open`)}function sr(e=!0){let t=e&&Gn.querySelector(`.choices`)?.scrollLeft,n=Gn.querySelector(`:focus`)?.dataset,r=[`care`,`wardrobe`,`food`].includes(Jn);if(Gn.className=r?`tray ${Jn}`:`card ${Jn}`,Gn.innerHTML=pn(Jn,Vn,Hn,Yn,Xn)+`<div class="notice" role="status" hidden></div>`,document.body.classList.toggle(`tray-open`,r),Gn.open||Gn.showModal(),t&&(Gn.querySelector(`.choices`).scrollLeft=t),n){let[e]=Object.keys(n);e&&Gn.querySelector(`[data-${e}="${n[e]}"]`)?.focus({preventScroll:!0})}}function cr(e){er.cancelGesture(),$.cancelVoice(),$.play(`open`),Q(`#toast`).hidden=!0,Xn=null,Yn=`shirt`,Jn=e,sr(!1),Jn===`photo`&&lr()}function lr(){let e=Q(`#picture`),t=e.getContext(`2d`),n=Vn.sleeping?Q(`.moonlight`):Q(`.room`),r=e.width,i=Math.min(n.naturalWidth,n.naturalHeight);t.drawImage(n,(n.naturalWidth-i)/2,(n.naturalHeight-i)*.65,i,i,0,0,r,r);let a=Q(`#pet`);a.classList.contains(`ready`)?t.drawImage(a,86,-75,908,976):t.drawImage(Q(`.standby`),203,122,700,700)}function ur(e){return qn(),e.ok?(e.levelUp&&($.play(`reward`),ar(`coin`,14)),!0):($.play(`error`),rr(e.message),!1)}function dr(e,t){Vn.sleeping&&(e=`wake`),e===`sleep`&&er.cancelGesture(),$.cancelVoice();let n=Bn.act(e,t);ur(n)&&(Jn&&or(),er.animate(e,t),e===`punch`?$.react(t.part,t.side,t.variation):$.play({dance:`laugh`,wave:`pet`,brush:`wash`,toilet:`wash`}[e]??e),e===`dance`&&ar(`star`),(e===`wash`||e===`brush`)&&ar(`bubble`,23),e===`eat`&&ar(`heart`,4),e===`punch`&&rr({head:`Aduh, kepalaku!`,hand:`Aduh! Tos pelan saja, ya.`,foot:`Aduh, kakiku!`,belly:`Aduh, perutku!`,tail:`Aduh! Itu ekorku!`}[t.part]||n.message,1150),[`eat`,`wash`,`toilet`,`brush`,`dance`,`wake`].includes(e)&&!n.levelUp&&rr(n.message),n.levelUp&&rr(n.message,2600))}function fr(e){Zn=e,er.setVoice(e);let t=Q(`#voice`);if(t.hidden=e===`idle`,Q(`#home`).dataset.voice=e,Q(`.talk b`).textContent={idle:`Bicara`,requesting:`Batal`,recording:`Selesai`,playing:`Berhenti`}[e],Q(`#voice span`).textContent={recording:`Aku dengarkan…`,playing:`Giliranku!`,requesting:`Izinkan mikrofon…`}[e]||``,e===`playing`){let e=Bn.act(`talk`);ur(e)&&e.levelUp&&rr(e.message,2600)}}function pr(){if(Zn===`recording`)return $.stopVoice();if(Zn!==`idle`)return $.cancelVoice();Q(`#toast`).hidden=!0,er.cancelGesture(),$.startVoice({onState:fr,onLevel:e=>{er.level(e),Q(`#voice`).style.setProperty(`--volume`,e)},onError:e=>rr(e,4400)})}function mr(){or(),$.cancelVoice(),$.setMusic(!1),Wn.inert=!0,er.pause(!0),Kn.hidden=!1;let e;Qn=zn(Kn,{soundEnabled:Hn.sound,onReward(t){e=Bn.act(`game`,t),qn()},onExit(){Qn?.(),Qn=void 0,Wn.inert=!1,Kn.hidden=!0,er.pause(!1),$.setMusic(Hn.music),e?.ok&&(rr(e.message),er.animate(`reward`),ar(`coin`),$.play(`reward`)),Q(`.dock .play`).focus({preventScroll:!0})}})}function hr(e){let n=t.find(t=>t.id===e);n&&!Vn.owned.includes(e)?(Xn=n,$.play(`tap`)):(Xn=null,ur(Bn.equip(e)),$.play(`dress`),er.animate(`dress`)),sr()}function gr(e){if(e!==`talk`&&$.cancelVoice(),!(Vn.sleeping&&[`sleep`,`food`,`care`,`play`,`talk`,`wardrobe`,`petHelp`].includes(e)&&(dr(`wake`),e===`sleep`)))switch(e){case`play`:mr();break;case`talk`:pr();break;case`cancel`:break;case`sleep`:Jn&&or(),dr(`sleep`);break;case`wash`:case`brush`:case`toilet`:case`dance`:dr(e);break;case`petHelp`:or(),rr(`Usap kepala Softron tiga kali!`);break;case`close`:$.play(`close`),or();break;case`undo`:Xn=null,sr();break;case`buy`:Xn&&ur(Bn.buy(Xn.id))&&(hr(Xn.id),$.play(`buy`),ar(`star`));break;case`claimDaily`:ur(Bn.daily())&&(or(),$.play(`reward`),ar(`coin`),rr(`+${Vn.dailyReward} koin!`));break;case`reset`:try{localStorage.removeItem(`softron_arcade_records_v1`)}catch{}Bn.reset(),or(),qn(),er.animate(`wave`);break;case`savePhoto`:{let e=document.createElement(`a`);e.download=`Softron-`+new Date().toISOString().slice(0,10)+`.png`,e.href=Q(`#picture`).toDataURL(`image/png`),e.click(),$.play(`tap`);break}default:cr(e)}}document.addEventListener(`click`,e=>{if(Qn)return;let t=e.target.closest(`button`);if(!t)return;let n=t.dataset;if(n.action)gr(n.action);else if(n.eat)dr(`eat`,n.eat);else if(n.slot)Yn=n.slot,Xn=null,$.play(`tap`),sr(!1);else if(n.wear)hr(n.wear);else if(n.claim){let e=Bn.claim(n.claim);ur(e)&&(sr(),rr(e.message),$.play(`reward`))}else if(n.switch){Hn[n.switch]=!Hn[n.switch];try{localStorage.setItem(Un,JSON.stringify(Hn))}catch{}tr(),$.play(`tap`),t.setAttribute(`aria-checked`,Hn[n.switch])}}),Gn.addEventListener(`click`,e=>{if(e.target!==Gn)return;let t=Gn.getBoundingClientRect();(e.clientX<t.left||e.clientX>t.right||e.clientY<t.top||e.clientY>t.bottom)&&or()}),Gn.addEventListener(`cancel`,e=>{e.preventDefault(),or()}),document.addEventListener(`keydown`,e=>{e.key===`Escape`&&$.cancelVoice()});function _r(){Bn.tick().changed&&(qn(),[`quest`,`daily`,`profile`].includes(Jn)&&sr())}function vr(){if(Vn.sleeping||Jn||Qn||Zn!==`idle`||document.hidden||!Q(`#toast`).hidden)return;let e={hunger:`Aku lapar. Ada pisang?`,hygiene:`Aku ingin mandi!`,energy:`Aku mengantuk…`,fun:`Ayo main bersama!`},t=Object.keys(e).sort((e,t)=>Vn[e]-Vn[t])[0];Vn[t]<25&&rr(e[t],3500)}if(setTimeout(vr,4800),setInterval(vr,9e4),setInterval(_r,1800),document.addEventListener(`visibilitychange`,_r),Vn.persistent||rr(`Penyimpanan diblokir. Progres hanya tersimpan selama sesi ini.`,5e3),`serviceWorker`in navigator){let e=()=>navigator.serviceWorker.register(`./sw.js`).catch(()=>{});document.readyState===`complete`?e():window.addEventListener(`load`,e,{once:!0})}