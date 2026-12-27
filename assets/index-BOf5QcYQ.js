(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e=[{id:`banana`,label:`Pisang`,price:0,value:15,emoji:`🍌`},{id:`apple`,label:`Apel`,price:5,value:22,emoji:`🍎`},{id:`watermelon`,label:`Semangka`,price:8,value:26,emoji:`🍉`},{id:`strawberry`,label:`Stroberi`,price:10,value:30,emoji:`🍓`},{id:`mango`,label:`Mangga`,price:12,value:35,emoji:`🥭`},{id:`bread`,label:`Roti`,price:15,value:40,emoji:`🍞`},{id:`pizza`,label:`Piza`,price:24,value:60,emoji:`🍕`},{id:`icecream`,label:`Es krim`,price:18,value:45,emoji:`🍦`}],t=[{id:`sun`,label:`Mentari`,slot:`shirt`,price:0,color:`#ffb31a`},{id:`mint`,label:`Daun mint`,slot:`shirt`,price:0,color:`#36c99a`},{id:`berry`,label:`Beri`,slot:`shirt`,price:55,color:`#ec5273`},{id:`sky`,label:`Langit`,slot:`shirt`,price:65,color:`#58b9fa`},{id:`stripe`,label:`Pelaut`,slot:`shirt`,price:120,color:`#357bcf`},{id:`cap`,label:`Topi merah`,slot:`hat`,price:75,color:`#f45144`},{id:`bucket`,label:`Topi pantai`,slot:`hat`,price:110,color:`#20b9a6`},{id:`crown`,label:`Mahkota`,slot:`hat`,price:350,color:`#ffbf24`},{id:`round`,label:`Kacamata bulat`,slot:`glasses`,price:60,color:`#674133`},{id:`star`,label:`Bintang`,slot:`glasses`,price:155,color:`#fc6599`},{id:`sunny`,label:`Kacamata hitam`,slot:`glasses`,price:95,color:`#253f5c`}],n=`softron.progress.v1`,r=6e4,i={hunger:5*r,fun:7*r,hygiene:9*r,energy:10*r},a=[`shirt`,`hat`,`glasses`],o=[{id:`eat`,title:`Beri makan Softron`,goal:1,reward:15},{id:`pet`,title:`Elus Softron 3 kali`,goal:3,reward:20},{id:`game`,title:`Selesaikan 1 permainan`,goal:1,reward:30}],s={pet:{fun:5,xp:3,message:`Hehe, geli!`},poke:{fun:1,message:`Cilukba!`},punch:{fun:-5,message:`Aduh! Elus saja, ya.`},jump:{fun:6,energy:-2,xp:2,message:`Hup! Tinggi sekali!`},talk:{fun:8,xp:4,message:`Aku bisa menirukanmu!`},wash:{hygiene:40,xp:6,message:`Segar sekali!`},dance:{fun:16,energy:-4,hygiene:-3,xp:5,message:`Ayo joget bareng!`},toilet:{hygiene:10,xp:2,message:`Lega sekali!`},brush:{hygiene:16,xp:3,message:`Gigiku bersih!`}};function c(e,t,n=2**53-1){return Number.isFinite(e)?Math.min(n,Math.max(0,Math.floor(e))):t}function l(e){let t=new Date(e);return Date.UTC(t.getFullYear(),t.getMonth(),t.getDate())/864e5}function u(e){return o.map(t=>{let n=Array.isArray(e)&&e.find(e=>e?.id===t.id),r=c(n?.progress,0,t.goal);return{...t,progress:r,claimed:r===t.goal&&n?.claimed===!0}})}function d(e){return 60+(e-1)*20}function f(e,n={}){let r=Math.max(1,c(n.level,1,1e5)),o=l(e),s=t.filter(e=>e.price===0||Array.isArray(n.owned)&&n.owned.includes(e.id)).map(e=>e.id),f={shirt:`sun`,hat:null,glasses:null};for(let e of a){let r=n.outfit?.[e];(r===null||s.includes(r)&&t.some(t=>t.id===r&&t.slot===e))&&(f[e]=r)}let m={name:`Softron`,level:r,nextXp:d(r),xp:c(n.xp,0,d(r)-1),coins:c(n.coins,250),sleeping:n.sleeping===!0,owned:s,outfit:f,hunger:67,fun:82,hygiene:76,energy:88,timers:{},day:o,quests:u(n.day===o?n.quests:null),lastDaily:c(n.lastDaily,null,o),streak:c(n.streak,0),persistent:!1};for(let t of Object.keys(i))m[t]=c(n[t],m[t],100),m.timers[t]=c(n.timers?.[t],e,e);return p(m),m}function p(e){e.dailyReady=e.lastDaily!==e.day,(e.lastDaily===null||e.day-e.lastDaily>1)&&(e.streak=0);let t=e.dailyReady?e.streak:Math.max(0,e.streak-1);e.dailyReward=30+Math.min(t,6)*5}var m=e=>({ok:!1,message:e});function h({storage:o,now:h=Date.now}={}){let g;try{o===void 0&&(o=globalThis.localStorage),g=JSON.parse(o?.getItem(n)??`null`)}catch{}let _=f(h(),g??{});function v(){try{return _.persistent=!0,o.setItem(n,JSON.stringify(_)),{ok:!0,message:`Progres tersimpan.`}}catch{return _.persistent=!1,m(`Progres hanya tersimpan selama sesi ini.`)}}function y(){let e=h(),t=l(e),n=!1;t!==_.day&&(_.day=t,_.quests=u(),p(_),n=!0);for(let[t,a]of Object.entries(i)){let i=t===`energy`&&_.sleeping;if(i&&_.energy===100)continue;let o=i?2e3:a,s=Math.min(360*r,e-_.timers[t]);if(s<0&&(_.timers[t]=e,n=!0),s<o)continue;let c=Math.floor(s/o);_.timers[t]=e-s%o,_[t]=i?Math.min(100,_[t]+c):Math.max(0,_[t]-c),n=!0}return n&&v(),{ok:!0,changed:n}}function b(e,{coins:t=0,xp:n=0,mission:r}={}){let i=_.quests.find(e=>e.id===r);i&&i.progress<i.goal&&i.progress++,_.xp+=n;let a=_.xp>=_.nextXp;return a&&(_.xp-=_.nextXp,_.level++,_.nextXp=d(_.level),t+=50,e=`Naik ke level ${_.level}! +50 koin`),_.coins+=t,v(),{ok:!0,message:e,coins:t,xp:n,levelUp:a}}function x(t,n){if(y(),_.sleeping&&t!==`wake`)return m(`Bangunkan aku dulu, ya!`);if(t===`sleep`||t===`wake`)return t===`wake`&&!_.sleeping?m(`Aku sudah bangun!`):(_.sleeping=t===`sleep`,_.timers.energy=h(),b(_.sleeping?`Selamat tidur, Softron!`:`Aku sudah bangun!`));if(t===`eat`){let t=e.find(e=>e.id===n);return t?_.hunger===100?m(`Aku masih kenyang!`):t.price>_.coins?m(`Koin belum cukup. Coba pisang gratis!`):(_.hunger=Math.min(100,_.hunger+t.value),_.hygiene=Math.max(0,_.hygiene-2),b(`Nyam! ${t.label} enak!`,{mission:`eat`,coins:0-t.price,xp:5})):m(`Pilih makanan dulu.`)}if(t===`game`){if(!n||typeof n.game!=`string`||!Number.isFinite(n.score))return m(`Hasil permainan tidak valid.`);let e=c(n.coins,0,30),t=c(n.xp,0,15);return _.fun=Math.min(100,_.fun+25),_.hygiene=Math.max(0,_.hygiene-4),_.energy=Math.max(0,_.energy-6),_.hunger=Math.max(0,_.hunger-5),b(`Seru! +${e} koin, +${t} XP`,{coins:e,xp:t,mission:`game`})}if(!Object.hasOwn(s,t))return m(`Aktivitas tidak tersedia.`);let r=s[t],a=!1;for(let e of Object.keys(i)){if(!r[e])continue;let t=c(_[e]+r[e],0,100);t>_[e]&&(a=!0),_[e]=t}return b(r.message,{xp:a?r.xp??0:0,mission:t})}function S(e){y();let n=t.find(t=>t.id===e);return n?_.owned.includes(e)?m(`Sudah ada di lemari.`):n.price>_.coins?m(`Koin belum cukup.`):(_.owned.push(e),b(`${n.label} masuk lemari!`,{coins:-n.price})):m(`Barang tidak tersedia.`)}function C(e){y();let n=a.find(t=>e===`none-${t}`);if(n)return _.outfit[n]=null,b(`Sudah dilepas.`);let r=t.find(t=>t.id===e);return!r||!_.owned.includes(e)?m(`Beli dulu di lemari.`):(_.outfit[r.slot]=e,b(`Cocok, kan?`))}function w(e){y();let t=_.quests.find(t=>t.id===e);return!t||t.progress<t.goal?m(`Selesaikan misinya dulu.`):t.claimed?m(`Hadiah sudah diambil.`):(t.claimed=!0,b(`Misi selesai! +${t.reward} koin`,{coins:t.reward,xp:10}))}function T(){return y(),_.dailyReady?(_.lastDaily=_.day,_.streak++,p(_),b(`Hari ke-${_.streak}! +${_.dailyReward} koin`,{coins:_.dailyReward})):m(`Kembali lagi besok, ya!`)}function E(){return Object.assign(_,f(h())),b(`Mulai lagi bersama Softron!`)}return y().changed||v(),{state:_,tick:y,act:x,buy:S,equip:C,claim:w,daily:T,reset:E,save:v}}var g={tap:[[570,780,.065,0,.065]],pet:[[440,645,.16,0,.07],[660,850,.22,.12,.06]],poke:[[480,165,.13,0,.11],[820,350,.075,0,.04]],punch:[[180,45,.17,0,.14,`triangle`],[325,80,.09,0,.07]],jump:[[245,950,.23,0,.085,`triangle`],[490,1900,.19,.02,.028]],laugh:[[520,880,.1,0,.085],[620,970,.12,.13,.085],[740,540,.14,.29,.08]],eat:[[230,90,.11,0,.12,`triangle`],[390,190,.08,.12,.08,`triangle`],[240,480,.18,.21,.07]],wash:[[340,560,.11,0,.065],[470,810,.13,.08,.07],[650,1120,.14,.23,.06],[500,830,.11,.36,.055]],sleep:[[523,523,.48,0,.05],[392,392,.55,.23,.052],[262,262,.72,.52,.055]],wake:[[392,392,.24,0,.065],[523,523,.27,.12,.07],[784,784,.48,.24,.058]],coin:[[990,990,.12,0,.08],[1320,1320,.3,.08,.07]],reward:[[523,523,.27,0,.078],[659,659,.27,.09,.078],[784,784,.3,.18,.08],[1047,1047,.58,.29,.09],[1568,1568,.46,.3,.035]],buy:[[740,740,.13,0,.065],[555,555,.11,.075,.06],[1110,1110,.35,.16,.075]],dress:[[587,740,.15,0,.055],[880,1175,.21,.085,.06],[1175,1480,.2,.19,.032]],open:[[350,560,.13,0,.065],[560,700,.13,.065,.045]],close:[[600,330,.15,0,.06]],error:[[300,230,.13,0,.075,`triangle`],[245,165,.18,.14,.075,`triangle`]]},_=[48,45,41,43,48,45,41,43],v=[[64,0,67,0,0,72,0,71],[0,69,0,64,0,60,0,0],[65,0,0,69,0,67,0,64],[62,0,0,0,67,0,0,0],[0,67,0,72,0,76,0,74],[0,72,0,69,0,64,0,0],[65,0,69,0,0,72,0,69],[67,0,0,62,0,0,0,0]],y=e=>440*2**((e-69)/12),b=7,x=`Aku belum dengar suaramu. Coba bicara lebih dekat, ya!`;function S(e,t,n,r,i,a,o,s=`sine`){let c=e.context,l=c.createOscillator(),u=c.createGain(),d=t+a;l.type=s,l.frequency.setValueAtTime(n,d),l.frequency.exponentialRampToValueAtTime(r,d+i),u.gain.setValueAtTime(0,d),u.gain.linearRampToValueAtTime(o,d+.009),u.gain.exponentialRampToValueAtTime(1e-4,d+i),l.connect(u).connect(e),l.start(d),l.stop(d+i+.01)}function C(e){let t=0;for(let n of e)t+=n*n;return Math.sqrt(t/e.length)}function w(e){let t=e.getChannelData(0),n=e.sampleRate,r=Math.min(t.length,n*b),i=Math.round(n*.02),a,o;for(let e=0;e<r;e+=i)C(t.subarray(e,Math.min(e+i,r)))<.008||(a??=e,o=e+i);if(a==null)return null;let s=Math.max(0,a/n-.12);return[s,Math.min(r/n,o/n+.16)-s]}function T(e){switch(e.name){case`NotAllowedError`:case`SecurityError`:return`Izinkan mikrofon di pengaturan situs, lalu coba lagi.`;case`NotFoundError`:case`OverconstrainedError`:return`Mikrofon tidak ditemukan. Coba sambungkan dulu, ya!`;case`NotReadableError`:case`AbortError`:return`Mikrofon sedang bermasalah. Tutup aplikasi lain yang memakainya, lalu coba lagi.`;default:return`Mikrofon belum bisa dipakai. Ketuk lagi untuk mencoba.`}}function E(){let e,t,n,r,i,a=!0,o=!1,s=!1,c=globalThis.document;function l(){if(!e||e.state===`closed`)return;let s=i||c?.hidden;if(t.gain.setTargetAtTime(a&&!s?1:0,e.currentTime,.012),n.gain.setTargetAtTime(o&&!s?1:0,e.currentTime,.04),!o||c?.hidden)clearInterval(r),r=void 0;else if(r==null){let t=0,i=e.currentTime,a=()=>{for(i=Math.max(i,e.currentTime);i<e.currentTime+.18;){let e=Math.floor(t/8),r=t%8,a=v[e][r];if(r===0||r===4){let t=y(_[e]+(r===4?7:0));S(n,i,t,t,1.2,0,.053)}if(a){let e=y(a);S(n,i,e,e,.84,0,.042),S(n,i,e*3,e*3,.19,0,.008)}t=(t+1)%64,i+=30/88}};a(),r=setInterval(a,100)}}function u(){if(!s){if(!e||e.state===`closed`){let r=globalThis.AudioContext||globalThis.webkitAudioContext;if(!r)return;try{e=new r,t=e.createGain(),n=e.createGain(),t.connect(e.destination),n.connect(e.destination),l()}catch{e=void 0;return}}e.state!==`running`&&e.resume().catch(()=>{})}}function d(n){if(!(!a||i||s||c?.hidden||!Object.hasOwn(g,n))&&(u(),e))for(let r of g[n])S(t,e.currentTime,...r)}function f(e){clearTimeout(e.deadline),clearInterval(e.meter),e.input?.disconnect(),e.input=null;for(let t of e.stream?.getTracks()??[])t.stop();e.stream=null}function p(e,t){if(!e||e!==i)return;i=null;let n=e.recorder;n&&(n.ondataavailable=n.onstop=n.onerror=null,n.state!==`inactive`&&n.stop()),f(e),e.source&&(e.source.onended=null,e.source.stop(),e.source.disconnect()),e.analyser?.disconnect(),l(),e.onLevel?.(0),e.onState?.(`idle`),t&&e.onError?.(t)}function m(e){let t=new Float32Array(e.analyser.fftSize),n=!1,r=0,i=performance.now();e.meter=setInterval(()=>{e.analyser.getFloatTimeDomainData(t);let a=C(t);if(e.onLevel?.(Math.min(1,Math.sqrt(a*6))),!e.recording)return;let o=performance.now();a>(n?.012:.021)?(i=o,++r>=3&&(n=!0)):(r=0,n&&o-i>=950&&D())},32)}async function h(t,n){if(i===t){t.recording=!1,f(t);try{let r=await new Blob(n,{type:t.recorder.mimeType}).arrayBuffer();if(i!==t)return;let a=await e.decodeAudioData(r);if(i!==t)return;let o=w(a);if(!o)return p(t,x);if(e.state!==`running`){if(e.resume().catch(()=>{}),await new Promise(e=>setTimeout(e,200)),i!==t)return;if(e.state!==`running`)return p(t,`Ketuk mikrofon lagi untuk mengaktifkan suara.`)}let s=t.source=e.createBufferSource();s.buffer=a,s.playbackRate.value=1.33,s.connect(t.analyser).connect(e.destination),s.onended=()=>p(t),s.start(0,...o),m(t),t.onState?.(`playing`)}catch{p(t,`Rekamannya belum bisa diputar. Coba bicara lagi, ya!`)}}}async function E(t={}){if(s)return;p(i);let n=i={...t};if(n.onState?.(`requesting`),globalThis.isSecureContext===!1)return p(n,`Buka Softron lewat HTTPS agar mikrofon bisa dipakai.`);if(u(),!e||!globalThis.navigator?.mediaDevices?.getUserMedia||!globalThis.MediaRecorder)return p(n,`Peramban ini belum mendukung perekaman suara.`);l();try{let t=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:!0,noiseSuppression:!0,autoGainControl:!0}});if(i!==n){for(let e of t.getTracks())e.stop();return}n.stream=t;let r=n.recorder=new MediaRecorder(t),a=[];r.ondataavailable=e=>{e.data.size&&a.push(e.data)},r.onstop=()=>h(n,a),r.onerror=()=>p(n,`Rekaman terhenti. Coba nyalakan mikrofon lagi.`),n.input=e.createMediaStreamSource(t),n.analyser=e.createAnalyser(),n.analyser.fftSize=2048,n.input.connect(n.analyser),r.start(),n.recording=!0,n.deadline=setTimeout(D,1e3*b),m(n),n.onState?.(`recording`)}catch(e){p(n,T(e))}}function D(){i?.recording&&(i.recording=!1,i.recorder.state!==`inactive`&&i.recorder.stop(),f(i),i.onLevel?.(0))}function O(){c.hidden?p(i):o&&u(),l()}return c?.addEventListener(`visibilitychange`,O),{unlock:u,play:d,startVoice:E,stopVoice:D,cancelVoice:()=>p(i),setSound(e){a=!!e,l()},setMusic(e){o=!!e,o&&u(),l()},dispose(){s=!0,o=!1,p(i),clearInterval(r),c?.removeEventListener(`visibilitychange`,O),e&&e.state!==`closed`&&e.close().catch(()=>{})}}}var D=e=>e.split(` `).map((e,t,n)=>`<stop offset="${t/(n.length-1)}" stop-color="#${e}"/>`).join(``),O=(e,t,n=0,r=1)=>`<linearGradient id="${e}" x1="0" y1="0" x2="${n}" y2="${r}">${D(t)}</linearGradient>`,k=(e,t,n=.3,r=.18,i=.8)=>`<radialGradient id="${e}" cx="${n}" cy="${r}" r="${i}">${D(t)}</radialGradient>`,A=e=>e.startsWith(`#`)||e===`none`?e:`url(#${e})`,j=(e,t,n=1)=>`<path d="${e}" fill="${A(t)}" opacity="${n}"/>`,M=(e,t,n,r=1,i=``)=>`<path d="${e}" fill="none" stroke="${A(t)}" stroke-width="${n}" opacity="${r}" ${i?`stroke-dasharray="${i}"`:``}/>`,N=(e,t,n,r,i,a=1)=>`<ellipse cx="${e}" cy="${t}" rx="${n}" ry="${r}" fill="${A(i)}" opacity="${a}"/>`,P=(e,t)=>`<g transform="${e}">${t}</g>`,F=(e,t=.5,n=10)=>`<g transform="translate(0 ${n})" filter="url(#blur)" opacity="${t}">${e}</g>`,I=(e,t=`#ffefe0`)=>M(e,`#421318`,4,.34,`7 6`)+P(`translate(0 -1.5)`,M(e,t,2.1,.7,`7 6`)),L=(e,t,n)=>P(`translate(${e} ${t}) scale(${n})`,j(`M0 -32 Q1 -1 25 0 Q1 1 0 32 Q-1 1 -25 0 Q-1 -1 0 -32`,`#fff`)),ee=`
  <filter id="blur" x="-30%" y="-70%" width="160%" height="240%">
    <feGaussianBlur stdDeviation="7"/>
  </filter>
  <pattern id="fabric" width="5" height="5" patternUnits="userSpaceOnUse">
    <path d="M0 5L5 0 M-1 1L1 -1 M4 6L6 4" stroke="white" opacity=".65"/>
    <path d="M1 0L5 4 M0 4L1 5" stroke="#260204" opacity=".8"/>
  </pattern>
  ${O(`gold`,`a84210 ffae13 fff8a9 ffc533 ff9812 ffed81 cc5708`,1,.1)}
  ${O(`edge`,`ffef7e fff9c7 ffb923 db6107 822702`)}
  ${k(`bead`,`fffde6 ffff73 ffb70a eb7200 95320a`,.27,.22,.82)}
`;function te(){let e=`M256 236C269 23 400 -100 570 -103C762 -107 871 28 881 236Q855 255 807 219Q517 118 300 237Q271 250 256 236Z`,t=`M271 209C358 116 504 95 659 121C793 144 818 203 769 210C709 220 659 169 485 194C354 212 278 289 234 265C209 251 234 230 271 209Z`,n=`M522 -51Q529 -68 538 -51L556 -14 601 -7Q614 -4 604 7L572 38 580 79Q581 95 566 88L528 69 489 89Q475 95 478 81L485 37 454 7Q442 -5 458 -8L503 -14Z`;return[k(`red`,`ff9960 ff553a ed2823 c31521 780c24`,.22,.25,.78)+O(`brim`,`ff854c ff4c31 f72b1f bb0c20`,.3,1)+O(`binding`,`ff9a62 ff603b c21120 7d091e`)+O(`ivory`,`ffffff fffdeb ffecc6 f3ad80`,.3,1),P(`rotate(-3 568 120)`,F(j(`M283 213Q541 101 856 219Q771 251 624 213Q471 182 278 265Z`,`#431210`),.46,7)+j(e,`red`)+j(e,`fabric`,.15)+j(`M569 -101Q756 -82 722 179Q795 185 878 236Q844 -98 569 -101`,`#630419`,.2)+M(`M265 169C294 5 410 -102 567 -100`,`#ffdf91`,6,.8)+M(`M570 -100C443 -109 351 50 352 172M570 -100C698 -86 740 64 722 152`,`#87081f`,5,.5)+I(`M561 -93C438 -90 363 55 362 165M580 -90C688 -72 725 63 711 149`,`#ffb79c`)+M(`M567 -88L538 -45M526 70L519 122`,`#89111a`,4,.4)+j(`M541 -94C539 -128 606 -128 606 -94Q571 -102 541 -94`,`red`)+M(`M549 -106Q561 -117 580 -115`,`#ffd68d`,3.5,.9)+[339,774].map((e,t)=>P(`translate(${e} ${t?2:15}) rotate(${t?-28:34})`,N(0,0,10,14,`#ff9b72`,.65)+N(0,-2,10,13,`#ac1620`)+N(0,-1,6,9,`#650a1b`))).join(``)+F(j(n,`#470214`),.4,6)+M(n,`#a22014`,12)+M(n,`gold`,8)+j(n,`ivory`)+j(n,`fabric`,.2)+M(n,`#fff8d4`,4,.9,`2 4`)+P(`translate(0 8)`,j(t,`#790b1b`))+M(t,`binding`,8)+j(t,`brim`)+j(t,`fabric`,.17)+M(`M241 232C336 154 450 115 578 118`,`#ffac68`,5,.87)+I(`M239 249C271 274 369 199 491 182C632 159 714 204 767 197`)+I(`M250 239C280 253 368 188 489 171C630 148 715 192 762 185`,`#ffae97`))]}function R(){let e=`M277 156L330 -24C340 -71 449 -99 571 -99C709 -99 800 -78 813 -23L868 160Q589 71 277 156Z`,t=`M280 137L299 70C396 20 728 11 844 69L865 146Q578 77 280 137Z`,n=`M267 151C333 89 778 74 877 151L939 243Q956 273 919 266C809 246 788 174 573 182C365 183 327 257 218 267Q178 270 203 235Z`,r=`M219 244C343 224 353 164 575 164C782 160 808 214 919 245`,i=Array.from({length:5},(e,t)=>P(`rotate(${72*t})`,j(`M-4 6C-49 -18 -31 -76 0 -58C38 -75 40 -19 -4 6Z`,`petal`)+M(`M-1 -9Q-9 -33 -1 -46`,`#fffcc8`,3,.32))).join(``);return[O(`aqua`,`69ffda 36e5c8 1cbfb3 149d9f 016b7e 004465`,1,.14)+k(`turquoise`,`90ffdf 34e1c9 14b5b1 008595 014a69`,.25,.16,.86)+O(`ribbon`,`ffeca0 ffd528 ffac15 ff7724 dc4913`,1,.12)+O(`petal`,`fffab8 ff9e7e fe4b54 cd1744`,.14,1)+O(`palm`,`d3fe54 79c332 208140 086548`,.9,.38),F(j(`M255 204Q556 43 901 206Q806 236 724 210Q544 176 401 225Q306 259 255 245Z`,`#34111a`),.48,14)+j(`M208 257Q280 287 331 234L332 185ZM934 258Q881 286 824 236L839 181Z`,`#04546b`)+j(e,`turquoise`)+j(e,`fabric`,.18)+M(`M326 0Q375 -65 566 -60Q761 -67 817 2M394 -77Q462 -92 539 -90`,`#9affde`,5,.64)+I(`M342 -9Q391 -73 566 -70Q749 -75 808 -11M470 -59L454 42M687 -53L702 41`,`#bdfff0`)+M(`M329 -13L308 59`,`#c7ffe4`,5,.9)+j(t,`ribbon`)+j(t,`fabric`,.22)+I(`M303 80C412 28 739 24 841 78`)+M(`M300 93C431 40 724 39 844 91`,`#fff1a9`,9)+M(`M290 111C418 57 724 52 852 108`,`#e65c21`,8,.8)+M(n,`#03586b`,9)+j(n,`aqua`)+j(n,`fabric`,.23)+M(`M202 234L270 150C323 113 480 97 569 99`,`#bcffdf`,5,.89)+M(`M209 257C330 243 356 174 575 175C777 169 816 233 929 256`,`#77f7de`,4,.58)+I(r,`#aaffd6`)+P(`translate(0 -18)`,I(r,`#77ffdd`))+P(`translate(768 77) rotate(-12)`,j(`M0 0Q52 -117 117 -91Q108 -34 0 0M0 0Q70 -62 133 -7Q73 43 0 0`,`palm`)+M(`M15 -10L100 -78M15 -2L114 -8`,`#eeff9b`,3,.62)+F(N(0,0,57,51,`#591622`),.48,12)+i+N(1,1,21,21,`#af2138`,.58)+N(0,-2,18,18,`bead`)+N(-5,-8,6,5,`#fffcca`))]}function ne(){let e=`M376 133L321 -51Q393 -9 428 33Q459 58 490 21L574 -115L665 21Q695 58 731 25L821 -52L780 140Q570 69 376 133Z`,t=`M366 104Q579 36 788 104M374 169Q577 105 780 169`,n=`M0 -58L45 -5 0 54 -45 -5Z`;return[O(`metal`,`ad3705 ffa711 fffabd ffe256 ff9b00 d84d03 ffac0f ffec67 a33803`,1,.3)+O(`gem`,`d6ffff 4efff8 06a1df 1744ad 271876`,.2,1)+k(`ruby`,`fff7cf ff5879 f20c48 940327 540422`),P(`rotate(-6 577 130)`,F(j(`M385 124Q589 84 775 146L774 184Q568 135 387 180Z`,`#34080d`),.6,12)+M(e,`#8a3006`,11)+M(e,`edge`,8)+j(e,`metal`)+j(`M338 -26L398 100 364 108ZM573 -105L635 77 664 33ZM816 -43L737 102 786 107Z`,`#a84808`,.48)+M(`M325 -42L370 104M343 -30L432 48Q468 68 496 25L574 -105`,`#fff7b8`,7,.92)+M(`M753 16L815 -39L795 53`,`#fffbb1`,5,.78)+j(`M364 102Q579 40 789 102L780 174Q577 113 375 174Z`,`gold`)+M(t,`#882405`,27)+M(t,`edge`,22)+P(`translate(0 -6)`,M(t,`#fff1a2`,5,.95))+[[323,-51,27],[575,-113,30],[821,-51,27]].map(([e,t,n])=>N(e,t+2,n+2,n+2,`#ad4615`)+N(e,t,n,n,`bead`)+N(e-9,t-9,8,6,`#fffee7`)).join(``)+[[409,124,13],[470,111,21],[518,104,10],[637,104,10],[685,111,21],[746,124,13]].map(([e,t,n])=>N(e,t+2,n+4,n+4,`#ad4d0b`)+N(e,t,n+3,n+3,`edge`)+N(e,t,n-2,n-2,n===21?`ruby`:`bead`)).join(``)+P(`translate(576 59)`,F(j(n,`#751406`),.68,9)+M(n,`#b44e06`,21)+M(n,`edge`,16)+j(n,`gem`)+j(`M-45 -5L0 -58 -16 -4 0 54Z`,`#c4ffff`,.61)+j(`M45 -5L0 -58 18 -5 0 54Z`,`#2816be`,.54)+j(`M-45 -5L0 10 45 -5 0 54Z`,`#002084`,.44)+j(`M-33 -12L-16 -7 0 -53Z`,`#ffffeb`,.79))+L(404,84,1.08)+L(596,18,.83)+L(324,-62,.94))]}var re={round:{shape:`M-103 0A103 103 0 1 0 103 0A103 103 0 1 0 -103 0Z`,color:`ffc085 93552d 462014 2b1515 96522d 461c12`,edge:`#331511`,tint:`95dded f1f5ff e7a16c`,opacity:.15,rim:21,bridge:`M547 378Q580 352 613 378`,arm:`M235 330Q258 350 341 374`},star:{shape:`M-13 -108Q0 -132 13 -108L44 -50 107 -41Q135 -37 114 -15L68 24 79 78Q84 108 58 94L0 67 -58 94Q-84 108 -79 78L-68 24 -114 -15Q-135 -37 -107 -41L-44 -50Z`,color:`fff09d ffb0ca ff508c f5217f ff79ce b52484`,edge:`#a21459`,tint:`6e48d7 ea62e4 ffb1a7`,opacity:.27,rim:21,bridge:`M558 366Q580 350 602 366`,arm:`M235 325Q269 348 331 361`},sunny:{shape:`M-113 -59Q-116 -76 -99 -80C-42 -95 52 -90 100 -66Q115 -58 110 -30C101 30 88 72 43 83Q-4 93 -56 79Q-96 64 -105 14Z`,color:`97b2d0 3f5570 111a2f 161e32 374769 171424`,edge:`#0c0f20`,tint:`090e25 14203a 2a3f62 404978 996985`,opacity:.965,rim:24,bridge:`M548 343Q580 330 612 343`,arm:`M233 315Q283 322 339 337`}};function ie(e){let{shape:t,color:n,edge:r,tint:i,opacity:a,rim:o,bridge:s,arm:c}=re[e],l=e===`sunny`,u=e===`star`,d=(e,t)=>P(`translate(${e} 392) scale(${t?-1:1} 1)`,`<g clip-path="url(#lens)">`+P(`scale(${t?-1:1} 1)`,j(`M-114 -110H98Q-12 -41 -120 2Z`,`#b0ebff`,l?.15:.21)+j(`M-43 -104H-15L-103 18H-130ZM-4 -106H8L-89 29H-101Z`,`#fff`,l?.23:.29)+j(`M-87 76Q-22 9 115 -5L108 114H-71Z`,`#c0a3ff`,l?.1:.04))+`</g>`),f=e=>P(`translate(445 392)`,e)+P(`translate(715 392) scale(-1 1)`,e),p=M(c,r,30)+M(c,`frame`,24)+P(`translate(0 -7)`,M(c,`#ffffff`,3.5,.45)),m=M(t,r,o+5),h=e===`round`?`edge`:`frame`;return[O(`frame`,n,.07,1)+O(`tint`,i,.16,1)+`<clipPath id="lens">${j(t,`#fff`)}</clipPath>`,F(f(m)+M(s,`#1b0c16`,22),.54,13)+p+P(`translate(1160 0) scale(-1 1)`,p)+M(s,r,24)+M(s,h,18)+P(`translate(0 -5)`,M(s,`#fff8de`,3,.77))+f(j(t,`tint`,a))+d(445,!1)+d(715,!0)+f(P(`translate(0 5)`,m)+m+M(t,`frame`,o)+P(`translate(0 -5)`,M(t,`#fff4e3`,3.2,u?.51:.25))+P(`translate(0 5)`,M(t,r,2.5,.34))+(u?L(-45,-52,.83)+L(66,88,.48):l?N(-104,-56,10,6,`edge`)+M(`M-84 -80Q-20 -91 23 -85`,`#f5ffff`,3.5,.7):N(-101,-19,10,15,`edge`)+N(-102,-21,6,6,`bead`)+M(`M-90 -58Q-69 -90 -37 -99`,`#fff6d8`,3,.61)))]}var ae={cap:te,bucket:R,crown:ne};function oe(e){let t=Object.hasOwn(ae,e)?ae[e]():Object.hasOwn(re,e)?ie(e):null;if(!t)return``;let[n,r]=t;return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -150 1254 850" width="1254" height="850" stroke-linejoin="round" stroke-linecap="round"><defs>${ee}${n}</defs>${r}</svg>`}var se={banana:[`#fffda4`,`#ffdf27`,`#ffae0e`,`#eb7a0c`],apple:[`#ffad67`,`#ff5443`,`#f1203c`,`#bd1339`],leaf:[`#e5ff76`,`#9be234`,`#4eb93c`,`#218545`],rind:[`#adf44c`,`#73d833`,`#3ec148`,`#088653`],melon:[`#ffa689`,`#ff6762`,`#ff394a`,`#f7224c`],berry:[`#ffad7c`,`#ff5351`,`#fd243d`,`#c5153f`],mango:[`#fff782`,`#ffdb28`,`#ff9921`,`#f44222`],crust:[`#fff19a`,`#ffc151`,`#f59724`,`#cc5616`],crumb:[`#fffde1`,`#ffedb2`,`#ffda84`,`#eba146`],cheese:[`#fff783`,`#ffda40`,`#ffad19`,`#fa7817`],salami:[`#ff8566`,`#f64d2a`,`#e2311b`,`#b51e19`],cream:[`#fff`,`#fff5e4`,`#ffdfc1`,`#eca783`],sorbet:[`#fff1ed`,`#ffacca`,`#ff699e`,`#dd4584`]};function ce(e){return se[e]?`url(#${e})`:e}function z(e,t,n,r=2.7){return`<path d="${e}" fill="${ce(t)}"${n?` stroke="${n}" stroke-width="${r}"`:``}/>`}function B(e,t,n,r,i,a=0){return`<ellipse cx="${e}" cy="${t}" rx="${n}" ry="${r}" fill="${ce(i)}" transform="rotate(${a} ${e} ${t})"/>`}var V=(e,t,n)=>z(e,`none`,t,n),le=(e,t)=>`<g transform="rotate(${e} 50 50)">${t}</g>`,ue=`#246832`,de=`#944419`,fe=`#a81b35`,pe={banana:z(`M9 54Q11 50 17 54C35 64 58 48 64 29Q66 23 61 15Q60 12 64 10L70 8Q74 7 75 11L78 22C97 39 86 71 60 83Q34 95 13 68Q5 64 9 54Z`,`banana`,de)+z(`M76 22C86 52 54 87 20 71C48 97 101 57 76 22Z`,`#ffbe10`)+V(`M17 62Q32 74 55 59Q71 48 74 29`,`#f4a312`,2.5)+V(`M25 61Q48 64 62 44`,`#fffba3`,4.6)+V(`M68 20L66 14`,`#fffba3`,3)+z(`M61 13Q63 10 72 8L74 12Q67 12 63 16Z`,`#805129`,`#743914`,1.7)+z(`M10 53Q14 52 17 56L13 65Q5 62 10 53Z`,`#764223`,`#643419`,1.8)+B(65,69,2,1.5,`#bf6017`,-25)+B(70,64,1.3,1.6,`#bf6017`),apple:z(`M49 32C65 17 90 29 89 54C88 71 75 96 57 89Q50 86 44 90C28 96 12 73 11 54C9 31 29 20 49 32Z`,`apple`,fe)+z(`M24 76Q36 88 47 83Q53 80 61 83Q70 85 80 73Q69 91 57 87Q51 84 43 87Q33 91 24 76Z`,`#f63442`)+V(`M38 35Q49 41 60 34`,`#ad2631`,3.6)+z(`M47 37Q49 21 39 14Q37 11 41 9Q45 7 48 11Q56 21 52 37Z`,`#b76a24`,`#703516`,2.4)+z(`M52 25Q53 5 82 9Q77 31 52 25Z`,`leaf`,ue)+V(`M54 24Q63 17 73 14`,`#528d26`,2)+B(28,42,8.6,4.9,`#fff2cc`,-44)+B(21,53,2.8,3,`#ffd3bb`)+V(`M76 65Q74 71 70 74`,`#ff6463`,2.8),watermelon:le(-9,z(`M7 53L46 13Q50 9 54 13L93 53Q96 56 94 61C78 101 23 101 6 61Q4 56 7 53Z`,`rind`,ue)+z(`M12 66L19 70L24 79Q17 75 12 66ZM32 76L39 78L42 88L36 86ZM57 78L64 77L61 87L55 88ZM80 70L88 65Q85 72 75 78Z`,`#158846`)+z(`M7 55L47 13Q50 10 53 13L93 55C78 91 22 91 7 55Z`,`#eaff9b`)+z(`M10 52L46 13Q50 9 54 13L90 52C74 82 26 82 10 52Z`,`melon`,`#d12d35`,1.8)+V(`M23 45L46 21`,`#ffceac`,3.8)+B(19,50,2,2,`#ffcfb3`)+[[34,50,32],[50,57,0],[66,50,-32],[51,36,0]].map(([e,t,n])=>B(e,t,3.2,5.8,`#472135`,n)+B(e-.6,t-1.8,1,1.5,`#ae7370`,n)).join(``)),strawberry:le(12,z(`M48 23C23 18 8 36 18 58Q29 83 46 91C57 97 76 73 83 55C92 33 72 17 48 23Z`,`berry`,fe)+z(`M48 22Q45 13 49 8Q51 5 55 7L57 10Q52 14 53 21Q65 11 75 16L65 22Q77 23 82 34Q72 30 61 31L65 42Q54 41 49 31Q43 41 32 40L37 30L18 33Q22 23 35 22L26 15Q36 12 48 22Z`,`leaf`,ue,2.5)+V(`M29 27L40 25M50 26L58 35M56 23L65 19`,`#dbff80`,2.3)+[[24,49,-20],[38,48,0],[53,45,0],[70,48,15],[32,62,-22],[47,59,0],[63,61,17],[43,74,-12],[55,76,13]].map(([e,t,n])=>B(e,t,2.6,4,`#ca1735`,n)+B(e,t+.9,1.8,2.9,`#ffe686`,n)).join(``)+B(27,39,5.8,3.3,`#fff4d5`,-32)+B(32,44,1.9,2,`#ffd5b8`)),mango:z(`M61 23Q61 14 54 10Q52 8 56 6Q65 8 67 22Z`,`#b16a27`,`#73371b`,2.2)+z(`M63 20C87 23 95 50 77 72C65 87 40 97 17 85Q10 81 17 73Q24 64 26 49C27 32 42 16 63 20Z`,`mango`,`#b94714`)+z(`M59 86Q77 75 83 56Q71 80 38 85Q49 88 59 86Z`,`#ffad19`)+z(`M63 19Q35 -3 9 27Q31 42 63 19Z`,`leaf`,ue)+V(`M58 19Q36 18 19 27`,`#4b922c`,2.3)+V(`M35 16Q24 18 18 24`,`#e6ff8d`,2.4)+B(42,39,9.8,5.2,`#fffbc3`,-47)+B(34,51,2.6,3.2,`#fff4ae`)+B(70,52,1.9,1.8,`#e4661e`)+B(76,47,1.2,1.4,`#e4661e`)+B(67,59,1.2,1.3,`#e4661e`),bread:le(-9,z(`M17 30Q20 10 54 11C89 10 101 32 84 47L84 78Q84 89 66 89L25 86Z`,`crust`,de)+z(`M76 39L84 46L84 78Q84 87 72 87Z`,`#c65d17`)+z(`M17 47Q3 39 11 25C20 8 62 7 76 23Q89 38 74 48L74 80Q74 89 65 89L24 89Q15 89 15 80Z`,`crust`,de)+z(`M23 44Q9 36 20 26Q39 12 63 24Q82 35 67 44L67 78Q67 82 62 82H27Q22 82 22 77Z`,`crumb`,`#d47721`,2.2)+V(`M21 34Q27 24 42 24`,`#fffde5`,4.6)+[[31,42,3],[39,36,1.8],[52,47,3.1],[58,38,2],[32,67,2.3],[38,72,1.8],[58,69,3]].map(([e,t,n])=>B(e,t+1,n,n,`#fff1b6`)+B(e,t,n,n-.3,`#efb95f`)).join(``)+V(`M30 17Q42 14 54 17`,`#ffe889`,2.8)),pizza:le(15,z(`M14 32Q47 11 85 31L56 89Q50 100 44 89Z`,`crust`,de)+z(`M14 32Q51 8 86 31L74 52L70 54L70 64Q68 72 63 67L62 63L54 80Q50 88 46 80L33 58L32 65Q29 71 24 65V51Z`,`cheese`,`#be5014`,2.4)+z(`M13 37Q5 35 10 23C20 5 73 4 89 23Q94 30 87 36Q84 39 79 35Q51 21 19 36Q16 38 13 37Z`,`crust`,de)+V(`M17 25Q26 16 49 16`,`#fff29c`,4.6)+B(60,16.5,4.2,1.9,`#ffeca2`,5)+[[35,41,9],[62,39,8.5],[50,62,9]].map(([e,t,n])=>B(e,t+1,n+1.5,n+1,`#ed7d19`)+B(e,t,n+1,n,`#ad3513`)+B(e,t-.6,n-.6,n-1.2,`salami`)+B(e-2.5,t-3,1.9,1.4,`#ffb282`,-27)+B(e+3,t,1.4,1.2,`#ff9353`)).join(``)+z(`M42 53Q36 45 47 44Q50 50 42 53ZM58 51Q67 47 65 56Q58 57 58 51Z`,`leaf`,ue,1.5)+V(`M28 55V62M45 57L48 56`,`#fff49d`,2.8)),icecream:le(7,z(`M25 49H75L54 92Q50 98 46 92Z`,`crust`,de)+V(`M32 61L52 90M46 59L59 77M59 59L63 67M68 61L48 90M54 59L41 77M41 59L37 67`,`#c86920`,2.5)+V(`M33 60L52 87M47 59L58 74M66 61L49 85M53 59L42 74`,`#ffdb73`,1.6)+z(`M25 46Q20 55 26 58Q32 63 37 57Q45 66 55 59Q64 66 69 58Q77 61 79 53Q80 45 72 41Z`,`cream`,`#a74b30`,2.5)+z(`M24 36C27 8 73 9 77 36Q88 48 78 52Q72 54 67 49Q63 49 63 57Q62 64 55 61Q52 60 52 53Q48 48 44 50Q38 56 31 50C20 56 11 44 24 36Z`,`sorbet`,`#ac2a51`)+z(`M40 18Q49 13 63 20Q76 27 68 31Q64 34 59 29L58 37Q55 43 50 38Q48 33 46 31L39 34Q35 35 32 31Q29 25 40 18Z`,`#9b442c`,`#6d2d22`,2)+V(`M56 17Q55 9 64 5`,`#70431d`,2.8)+B(51,16,10,9,fe)+B(51,16,8.4,7.5,`apple`)+B(48,13.5,3.2,1.8,`#fff3cd`,-25)+V(`M31 36L28 41M70 36L74 41`,`#fff1ce`,3.8)+V(`M37 39L40 42M61 42L64 40`,`#079b91`,3.3)+V(`M48 43L45 45M65 33L63 35`,`#fff036`,3.3))},me=0;function he(e){if(!Object.hasOwn(pe,e))return``;let t=`food-${++me}-`,n=new Map,r=pe[e].replace(/url\(#(\w+)\)/g,(e,r)=>{let i=t+r;if(!n.has(r)){let e=se[r].map((e,t)=>`<stop offset="${[0,39,73,100][t]}%" stop-color="${e}"/>`).join(``);n.set(r,`<radialGradient id="${i}" cx="29%" cy="22%" r="82%">${e}</radialGradient>`)}return`url(#${i})`});return`<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 100 100" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><defs>${[...n.values()].join(``)}</defs>${r}</svg>`}var ge={gold:[`#fff57c`,`#ffd52c`,`#ff9714`],honey:[`#ffcd32`,`#ff9820`,`#ed6513`],leaf:[`#d9ff67`,`#83da37`,`#2caa4a`],rose:[`#ffb5dc`,`#ff79bc`,`#f3488c`],red:[`#ff9d86`,`#ff535a`,`#e62954`],grape:[`#d5b3ff`,`#a473ff`,`#7548d0`],blue:[`#b7f9ff`,`#63d8ff`,`#2789ef`],bubble:[`#ffffff`,`#b1f5ff`,`#63ccff`],snow:[`#ffffff`,`#f5fbff`,`#b7dfff`],steel:[`#e5f9ff`,`#a3cfef`,`#6792ce`],teal:[`#9efbc9`,`#37dfb6`,`#0dab97`],wood:[`#ffd387`,`#ed9244`,`#c35928`],lens:[`#7954ca`,`#323a98`,`#152459`]},_e=e=>ge[e]?`url(#${e})`:e,ve=(e,t,n=2.8)=>`fill="${_e(e)}"${t?` stroke="${t}" stroke-width="${n}"`:``}`,H=(e,...t)=>`<path d="${e}" ${ve(...t)}/>`,U=(e,t,n)=>H(e,`none`,t,n),W=(e,t,n,...r)=>`<circle cx="${e}" cy="${t}" r="${n}" ${ve(...r)}/>`,G=(e,t,n,r,i,...a)=>`<rect x="${e}" y="${t}" width="${n}" height="${r}" rx="${i}" ${ve(...a)}/>`,ye=(e,t,n=0,r=0)=>`<g transform="translate(${n} ${r}) rotate(${e} 32 32)">${t}</g>`,be=(e,t,n,r=`#fff`)=>`<path transform="translate(${e} ${t}) scale(${n})" fill="${r}" d="M0 -1 Q.12 -.13 1 0 Q.12 .13 0 1 Q-.12 .13 -1 0 Q-.12 -.13 0 -1Z"/>`,xe=(e,t,n)=>W(e,t,n,`bubble`,`#2975b4`,2.1)+W(e-n*.28,t-n*.36,n*.31,`#fff`),Se=`#8b451c`,Ce=`#492863`,K=`#21416b`,we=`#a12745`,Te={food:H(`M43 18C34 23 23 18 22 6 34 3 42 6 43 18Z`,`leaf`,`#356732`,2.6)+U(`M30 11Q39 13 43 19`,`#459635`,2.5)+H(`M6 36Q7 33 11 35C24 42 43 30 42 19L39 14Q38 11 42 10L46 9Q49 9 49 13L50 18C66 38 49 61 27 57Q12 55 6 42Z`,`gold`,Se)+H(`M7.8 39C16 51 44 54 55 30 57 51 24 69 7.8 39`,`#ff9d14`)+U(`M15 42C32 48 49 33 48 22`,`#fff9a0`,3)+U(`M23 50Q38 54 49 41`,`#e17b1a`,2)+H(`M5.8 34.3Q10 31.7 11.8 36L8.6 42Q4.3 42 5.8 34.3M39 14L49 11Q49 7 41 10Z`,`#713c21`)+W(17,50,1.4,`#b85e22`)+W(21,53,.95,`#b85e22`),wash:xe(22,19,7.5)+xe(39,13,9.5)+xe(54,21,4.8)+ye(-13,G(6,23,50,31,12,`rose`,`#942951`)+H(`M8 38Q11 45 21 45H41Q53 45 54 34V41Q54 52 43 52H18Q8 52 8 41Z`,`#e94287`)+G(10,25.5,42,17,8.5,`#ffb1d5`)+U(`M15 33Q16 29 22 29H32`,`#fff1f6`,3.5)+U(`M30 38H39Q44 38 45 34`,`#f67fb9`,2.6))+xe(11,25,5)+xe(51,47.5,8.5)+xe(40,55,5)+be(29,38,5),play:ye(-9,H(`M6 31Q10 10 23 15L28 17H36L41 15Q54 10 58 31L61 45C63 57 52 60 45 52L39 45H25L19 52C12 60 1 57 3 45Z`,`#7146bf`,Ce)+H(`M4.6 41Q8.6 15 18 15.5Q21 15 27 18H37Q43 14.8 47 15.6Q56 17 59.5 41Q60 53 50 49L40 40H24L14 49Q4 53 4.6 41`,`grape`)+U(`M10.5 30Q13 17 21 19.5M29 21H36`,`#ead5ff`,2.8)+U(`M10 51Q14 52 22 43M54 51Q50 52 42 43`,`#542f95`,2.4)+H(`M16 24H22V29H27V35H22V40H16V35H11V29H16Z`,`#453280`,`#372155`,2)+U(`M14 31H18V26`,`#9682d5`,1.8)+W(50,30,4.4,`red`,Ce,2)+W(48.8,28.8,1.3,`#fff8e8`)+W(40,35,4.4,`gold`,Ce,2)+W(38.8,33.8,1.3,`#fffde0`)+W(41.5,24,3,`teal`,Ce,1.8),-2.5,-4),shirt:ye(8,H(`M23 7Q32 11 41 7L51 11 61 24Q63 27 59 30L52 34Q50 35 47 32L48 52Q48 56 44 56Q32 59 20 56Q16 56 16 52L17 32Q14 35 12 34L5 30Q1 27 3 24L13 11Z`,`red`,we)+H(`M17 22L21 39Q22 47 29 48Q41 51 46 47L46 54Q32 57 18 54Z`,`#e4254b`)+H(`M21.5 8Q32 12 42.5 8C41 21 23 21 21.5 8`,`#ffebe0`,we,2.3)+H(`M25 9Q32 11 39 9Q33 19 25 9`,`#bd344b`)+U(`M9 28L16 18M18 15L19 14`,`#ffcead`,3.2)+U(`M6 23L15 29M49 29L58 23M20 52Q32 54 44 52`,`#ffb695`,2.5)+H(`M32 23L35 29 42 30 37 35 38 42 32 39 26 42 27 35 22 30 29 29Z`,`gold`,`#b84036`,1.8),-.75,0),sleep:H(`M32 6Q36 6 33 10C19 27 35 46 54 39Q60 36 58 42C48 66 12 65 6 39 2 21 15 6 32 6Z`,`gold`,Se)+H(`M7 36C14 54 37 60 55 42 43 66 11 60 7 36`,`#ff9316`)+U(`M11 31Q12 17 25 12`,`#fffacc`,3.5)+U(`M15.5 36Q19 41 24.5 36M17 37L15 40`,Se,2.6)+U(`M25 45Q28.5 48 32 45`,Se,2.4)+H(`M46 6L49 13 57 14 51 20 52.5 28 45.5 24 38 28 39.5 20 34 14 42 13Z`,`gold`,Se,2.3)+be(56,32,5,`#ffae17`)+be(45,16,4),mic:G(28.5,43,7,15,3,`steel`,K,3)+G(18,54,28,6.6,3.3,`snow`,K,3)+U(`M11.5 29V31A20.5 20.5 0 0 0 52.5 31V29`,K,10)+U(`M11.5 29V31A20.5 20.5 0 0 0 52.5 31V29`,`#ecfcff`,4.4)+G(18.5,3.5,27,39,13.5,`snow`,K,3.2)+H(`M20.5 30Q34 42 43.5 24V29A11.5 11.5 0 0 1 20.5 30`,`#94caec`)+U(`M20 17H26M20 24H26M38 17H44M38 24H44`,K,2.7)+U(`M24 12Q27 7 33 7`,`#fff`,3)+W(32,33,2.7,`#298dcb`),heart:H(`M32 57C18 49 4 37 4 24 4 8 22 2 32 16 42 2 60 8 60 24 60 37 46 49 32 57Z`,`red`,`#8c2542`,3.1)+H(`M6 26C14 45 43 49 58 24 58 37 39 51 32 55 16 45 7 35 6 26`,`#dd2353`)+U(`M10.5 24Q11.5 16 19.5 15M39.5 17Q43 14 47 15`,`#ffdfce`,4)+W(11.8,30,1.9,`#ffb998`),bolt:ye(5,H(`M28 5Q30 3 34 3H48Q54 3 50 9L38 24H51Q57 24 53 29L23 59Q18 63 20 56L26 37H12Q6 37 10 31Z`,`gold`,Se,3)+H(`M51 27L22 57 30 35H12L34 31 27 46Z`,`#ff961b`)+U(`M17 29L31 9H41`,`#fff8ba`,3.8)),coin:W(32,32,28,`honey`,Se,3)+W(32,30,25.5,`gold`)+W(32,31,20,`gold`,`#de7d17`,2.6)+U(`M10.5 25A23 23 0 0 1 24 9M29 8L32 8`,`#fffbc5`,3.4)+U(`M17 43Q29 57 45 45`,`#ffed73`,2.2)+H(`M32 15L36.7 25 48 26.5 39.7 34.5 42 46 32 40.5 22 46 24.3 34.5 16 26.5 27.3 25Z`,`honey`,`#bc6017`,1.9)+U(`M22 28L28 27 32 20`,`#fff0a2`,2.2)+be(52,14,6),star:H(`M27.4 7.9Q32 -1.3 36.6 7.9L43 20 56.3 22Q66 23.5 59 30.8L49 40.5 51.3 54Q52.6 63 44 58.8L32 52.5 20 58.8Q11.4 63 12.7 54L15 40.5 5 30.8Q-2 23.5 7.7 22L21 20Z`,`gold`,Se,2.8)+H(`M4 26L18 36 15 56 32 47 49 56 46 36 60 26 47.5 40 49.5 55Q50 60 45 57L32 50.5 19 57Q14 60 14.5 55L16.5 40Z`,`#ff9517`)+U(`M9 25.5L23 23 30 10`,`#fffac2`,3.4)+U(`M43 23L51 24.5`,`#fff297`,2.5),gift:H(`M32 21C14 25 4 9 15 5Q24 1 32 17Q40 1 49 5C60 9 50 25 32 21Z`,`gold`,Se,2.5)+H(`M28 17Q14 6 17 13Q18 16 28 17M36 17Q50 6 47 13Q46 16 36 17`,`#df6c17`)+W(32,17.5,6,`gold`,Se,2.4)+G(9,23,46,36,6,`red`,we)+H(`M10.5 30H53.5V37H10.5Z`,`#cb2350`)+G(26,29,12,29.5,1.5,`gold`,`#ab4325`,2.2)+G(5,19,54,14,4,`red`,we)+G(25,19,14,14,1.5,`gold`,`#ab4325`,2.2)+U(`M10 25Q10 23 13 23H20M15 40V48M29 23H35`,`#ffe5b8`,2.8)+U(`M31 38V52`,`#ffec78`,2.4)+be(47,45,5,`#ffb594`),quest:ye(8,G(10,8,44,51,7,`wood`,Se)+G(15,13,34,40,3.8,`#fff7dc`,`#c46b2f`,1.9)+H(`M22 17Q19 17 19 14V11Q19 8 25 8Q26 2.5 32 2.5Q38 2.5 39 8Q45 8 45 11V14Q45 17 42 17Z`,`steel`,K,2.4)+W(32,8.5,2.1,`#3f6286`)+U(`M24 13H36`,`#e2faff`,2.2)+U(`M20 26L23 29 28 22M20 35L23 38 28 31`,`#1ca172`,3.5)+U(`M33 26H43M33 35H43M33 45H40`,`#dc9f6e`,3)+W(23.5,45.5,2.8,`#ff9c3b`)),camera:ye(-6,G(10,12,11,9,3,`red`,K,2.5)+H(`M23 20L26 12Q27 9 30 9H41Q44 9 45 12L48 20Z`,`steel`,K)+G(4,17,56,37,8,`blue`,K)+H(`M5.5 38Q13 47 33 47T58.5 38V46Q58.5 52.5 52 52.5H12Q5.5 52.5 5.5 46Z`,`#3b8de0`)+U(`M9 27Q9 22 14 22H22`,`#ecfcff`,3)+W(33,36,16,`snow`,K,2.6)+W(33,36,11.5,`lens`,K,2)+W(33,36,5.5,`#15224e`)+W(29.5,31.5,3.5,`#c3faff`)+W(37.5,40.5,2,`#70b2ff`)+W(52.5,24.5,3.1,`#fff597`,K,1.8)),shop:H(`M13 17H51L58 52Q59 58 52 58H12Q5 58 6 52Z`,`honey`,Se)+H(`M48 19H50L56.5 52Q57 56.5 52 56.5H46Z`,`#df5526`)+U(`M13 40L16 22H21`,`#ffed9d`,3.4)+W(21.5,24,4,`#b34f1c`)+W(42.5,24,4,`#b34f1c`)+U(`M21.5 24V15A10.5 10.5 0 0 1 42.5 15V24`,Se,7)+U(`M21.5 24V15A10.5 10.5 0 0 1 42.5 15V24`,`#fff1b3`,2.6)+H(`M32 27L36 35 45 36 38.5 42 40 51 32 47 24 51 25.5 42 19 36 28 35Z`,`#fff3c2`,`#cf5816`,2.1),settings:H(`M28 4H36Q38 4 39 11L43 13Q49 9 51 11L55 16Q57 18 52 23L54 27Q61 28 61 30V36Q61 38 54 39L52 43Q56 49 54 51L49 55Q47 57 42 52L38 54Q37 61 35 61H29Q27 61 26 54L22 52Q17 57 15 55L10 51Q8 49 12 43L10 39Q3 38 3 36V30Q3 28 10 27L12 23Q7 18 9 16L13 11Q15 9 21 13L25 11Q26 4 28 4Z`,`steel`,K,2.7)+W(32,32,17.7,`#84b5df`)+W(32,31,16.3,`snow`)+W(32,32,11.7,`#42669d`,K,2.5)+W(32,34.5,8.3,`#638bc0`)+U(`M15 22Q17 18 20 17M29 9H34M24 20Q27 17 32 17`,`#fff`,2.9),toilet:G(40,8,17,32,5,`snow`,K)+G(38,6,21,7,3,`steel`,K,2.5)+U(`M45 19H49`,`#3974a9`,2.8)+H(`M9 31Q9 45 24 48L21 54Q19 59 25 59H49Q54 59 52 54L49 40Q57 38 57 30Z`,`snow`,K)+H(`M16 40Q31 47 43 38Q41 46 34 48L32 55H23L26 47Q20 45 16 40`,`#8ac7ed`)+G(5,24,44,11,5.5,`snow`,K)+U(`M12 29H39`,`#51b1e4`,3.5)+be(24,13,8,`#38b8ec`)+be(13,18,4,`#38b8ec`),brush:ye(41,G(27,2,8,43,4,`teal`,K)+G(24,32,14,32,7,`teal`,K)+U(`M29 39V54`,`#d4fff7`,3.2)+H(`M31 3V23H19Q15 22 17 18Q14 16 17 13Q14 10 17 8Q14 5 19 3Z`,`snow`,K,2.5)+U(`M17 8H24M17 13H22M17 18H24`,`#6eaad0`,1.8)+H(`M16 22Q9 21 11 15Q5 12 13 7Q13 3 18 2L18 21Z`,`blue`,`#23639d`,2.2)+xe(46,20,5)+xe(42,8,3.5),-1,4)},Ee=0;function De(e){if(!Object.hasOwn(Te,e))return``;let t=`sof-icon-${++Ee}-`,n=new Map,r=Te[e].replace(/url\(#(\w+)\)/g,(e,r)=>{let i=t+r;if(!n.has(r)){let[e,t,a]=ge[r];n.set(r,`<linearGradient id="${i}" x1=".3" y1="0" x2=".5" y2="1">
        <stop stop-color="${e}"/><stop offset=".48" stop-color="${t}"/><stop offset="1" stop-color="${a}"/>
      </linearGradient>`)}return`url(#${i})`});return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round"><defs>${[...n.values()].join(``)}</defs>${r}</svg>`}function Oe(e,t,n=!1){let r=t.split(` `).map((e,t,n)=>`<stop offset="${t/(n.length-1)}" stop-color="#${e}"/>`).join(``);return`<linearGradient id="sp-${e}" x2="${+!n}" y2="${+!!n}">${r}</linearGradient>`}var ke=`8c431d ed9c44 ffd988 f3ac4d e09034 c06b24 763718`,Ae=`
  ${Oe(`post`,ke)}
  ${Oe(`rail`,ke,!0)}
  ${Oe(`rope`,`9e461d ffe49b ffd17a d87c2a 8a3d16`,!0)}
  ${Oe(`brass`,`fff6ae ffb84b b0591b fdc363`,!0)}
  ${Oe(`teal`,`006664 28b7a5 48cec0 34b6ae 178d91 066d75 064b63`,!0)}
  ${Oe(`edge`,`085153 007473 05807d 00635f 005158`)}
  ${Oe(`paper`,`ffffff f9ffff ddf4fe aed9eb`,!0)}
  ${Oe(`roll`,`aad7e4 e3fbff ffffff`,!0)}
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
  <filter id="sp-soft" y="-30%" height="170%"><feGaussianBlur stdDeviation="4"/></filter>`;function je(e,t){return`<g transform="${e}">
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
  </g>`}function Me(e,t,n){return`<g transform="translate(${e} ${t})">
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
  </g>`}var Ne=`<g transform="translate(320 168) rotate(-4)">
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
</g>`;function Pe(){return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" width="100%" height="100%" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <defs>${Ae}</defs>
    ${je(`matrix(.706 .04 0 .96 21 19)`,.19)}
    ${je(`matrix(.706 -.04 0 .96 444 29)`,.39)}
    ${je(`translate(196 29)`,.07)}
    ${Me(21,6,323)}${Me(619,6,323)}
    ${Me(196,8,344)}${Me(444,8,344)}
    ${Ne}
  </svg>`}var Fe=1600,Ie=1720,Le=225,Re=350,ze=Math.PI,Be=Math.sin,Ve={asleep:[41,0,688,516],laugh:[753,0,698,516],smile:[41,530,688,515],gasp:[753,530,698,515]},He={arm:[75,65,492,512],tail:[660,40,528,550],leg:[105,657,401,538],body:[680,676,495,523]},Ue=[`sun`,`mint`,`berry`,`sky`,`stripe`,`pajamas`],We={pet:1.3,poke:.7,punch:1.35,jump:.96,eat:1.7,wash:2.3,wake:1.5,dance:4.5,toilet:2,brush:2.2,dress:1.1,wave:1.9,reward:1.45},Ge=e=>`data:image/svg+xml;charset=utf-8,`+encodeURIComponent(e);function Ke(e){let t=new Image;return t.src=e,t}var qe=e=>{let t=Ue.indexOf(e);return[168+t%2*655,5+Math.floor(t/2)*362,456,341]};function Je(e){if(Ue.includes(e)){let[t,n,r,i]=qe(e);return`<svg viewBox="0 0 ${r} ${i}" aria-hidden="true"><image href="./shirts.webp" x="-${t}" y="-${n}" width="1448" height="1086"/></svg>`}return`<svg viewBox="${[`round`,`star`,`sunny`].includes(e)?`190 200 780 400`:`130 -160 890 520`}" aria-hidden="true"><image href="${Ge(oe(e))}" x="0" y="-150" width="1254" height="850"/></svg>`}function Ye(e,t,{onAction:n,reducedMotion:r}){let i=e.getContext(`2d`),a=Object.fromEntries([`softron`,`faces`,`shirts`,`parts`].map(e=>[e,Ke(`./`+e+`.webp`)])),o={};function s(e){if(!o[e]){let t=e.startsWith(`food-`)?he(e.slice(5)):e===`toilet`?Pe():[`brush`,`wash`].includes(e)?De(e):oe(e);t.includes(`xmlns=`)||(t=t.replace(`<svg`,`<svg xmlns="http://www.w3.org/2000/svg"`)),o[e]=Ke(Ge(t))}let t=o[e];return t.complete&&t.naturalWidth?t:null}let c=0,l=``,u=``,d=-1/0,f=2.4,p=`idle`,m=0,h=!1,g=!1,_=0,v=0,y=!1,b=performance.now();function x(e,t){c=performance.now(),l=e,e===`eat`&&(u=t),e===`eat`?s(`food-`+t):[`brush`,`wash`,`toilet`].includes(e)&&s(e)}function S(e,t,n,r){i.save(),i.translate(e,t),i.rotate(n),i.translate(-e,-t),r(),i.restore()}function C(e,t,n,r,a){i.save(),i.translate(e,t),i.scale(n,r);let o=i.createRadialGradient(0,0,0,0,0,1);o.addColorStop(0,`rgba(40,17,8,${a})`),o.addColorStop(1,`rgba(28,16,5,0)`),i.fillStyle=o,i.fillRect(-1,-1,2,2),i.restore()}function w(e,t){e===`happy`?(i.save(),i.clip(new Path2D(`M0 0 H1100 V577 L864 584 L666 655 Q589 674 461 658 L0 603 Z`)),i.drawImage(a.softron,0,0),i.restore()):i.drawImage(a.faces,...Ve[e],79,-7,979,683);for(let e of[t.glasses,t.hat]){let t=e&&s(e);t&&i.drawImage(t,0,-150,1254,850)}}function T(n){let o=(n-b)/1e3,d=(n-c)/1e3,h=r(),g=d<We[l]?l:``,x=g?Math.max(0,d/We[g]):0,T=Be(x*ze),E=Be(x*4*ze)*T,D=t.sleeping,O=g===`dance`,k=g===`jump`,A=g===`pet`,j=g===`punch`||g===`poke`,M=Be(o*(D?1.7:2.6)),N=O?Be(x*ze*12)*T:0,P=k?880*x*(1-x):g===`reward`||g===`wake`?100*T**2:0,F=h?.12:1,I=(P+Math.abs(N)*55)*F,L=(N*63+E*(g===`punch`?42:10))*F,ee=(M*6+(g===`eat`?-16*Math.abs(E):0))*F,te=D?{shirt:`pajamas`}:t.outfit;o>f+.135&&(f=o+2.6+Math.random()*3);let R=o>f?`laugh`:`happy`;(p===`recording`||p===`requesting`)&&(R=`smile`),p===`playing`&&(R=m<.14?`smile`:m>.48?`happy`:`gasp`),g===`eat`&&(R=x<.4?`gasp`:x<.82?Math.floor(x*11)%2?`asleep`:`smile`:`laugh`),(A||O&&N>.2||g===`wash`||g===`reward`||k&&x<.7)&&(R=`laugh`),j&&(R=g===`punch`&&x>.6?`asleep`:`gasp`),g===`toilet`&&(R=`smile`),y&&(R=`gasp`),D&&(R=`asleep`),v+=(_-v)*.08;let ne=.024*Be(o*1.44)+v*.055+N*.2;A&&(ne+=T*-.17+E*.09),j&&(ne+=Be(x*19)*(1-x)*.25),(p===`recording`||g===`wave`)&&(ne-=.12),p===`playing`&&(ne+=.07*Be(o*8)),D&&(ne=.145+.018*M);let re=D?112:g===`toilet`?93*T:0;i.setTransform(e.width/Fe,0,0,e.height/Ie,0,0),i.clearRect(0,0,Fe,Ie),i.translate(Le,Re),C(617,1226,500,88,.52-I/800);for(let e of[-1,1])C(575+e*144,1231,165,38,.72*Math.max(0,1-I/60));i.translate(L,-I),S(700,949,(Be(o*2.06)*(D?.012:.083)+(A?.17*E:N*.08))*F,()=>i.drawImage(a.parts,...He.tail,649,593+re*.6,507,470));for(let e of[-1,1])i.save(),e===1&&(i.translate(1150,0),i.scale(-1,1)),S(478,962,(k?.38*T:Math.max(0,e*N)*.5)*F+re*.001,()=>i.drawImage(a.parts,...He.leg,297,889,271,363)),i.restore();i.translate(0,-ee+re),i.drawImage(a.parts,...He.body,401,642,347,365);for(let e of[-1,1]){i.save(),e===1&&(i.translate(1150,0),i.scale(-1,1));let t=-.235+.048*Be(o*2.6+e);(k||g===`reward`||A)&&(t+=T*(A?.62:1.53)),O&&(t+=T*(1.02+e*.78*Be(x*ze*12))),g===`wave`&&e===-1&&(t+=T*1.65+E*.3),(g===`eat`||g===`brush`)&&(t-=T*.53),g===`wash`&&(t+=.47*E+.45*T),D&&(t=-.2),S(414,744,t*(h?.5:1),()=>i.drawImage(a.parts,...He.arm,158,674,318,344)),i.restore()}if(te.shirt&&i.drawImage(a.shirts,...qe(te.shirt),334,616,482,361),C(573,647,216,80,.55),i.translate(0,-ee*.85+(D?43:0)+(p===`playing`?-m*19:0)),S(575,617,ne*F,()=>w(R,te)),g===`toilet`){let e=s(`toilet`);e&&(i.globalAlpha=Math.min(1,T*5),i.drawImage(e,15,646-re,1120,630),i.globalAlpha=1)}if(g===`eat`||g===`brush`||g===`wash`){let e=s(g===`eat`?`food-`+u:g),t=g===`eat`?212*Math.min(1,x*7,Math.max(0,1.87-x*2.9)):222*Math.min(1,T*3),n=g===`brush`?626+Be(x*40)*92:g===`wash`?584+239*Be(x*12):575,r=g===`brush`?554:g===`wash`?290+80*Be(x*24):545+368*Math.max(0,1-x*2.5);e&&t>0&&i.drawImage(e,n-t/2,r-t/2,t,t)}}function E(e){requestAnimationFrame(E),!g||h||e-d<(r()&&p===`idle`?84:27)||(d=e,T(e))}function D(){let t=Math.min(1600,Math.max(480,Math.ceil(e.clientWidth*Math.max(devicePixelRatio,1.4))));e.width=t,e.height=Math.round(t*Ie/Fe),g&&T(performance.now())}new ResizeObserver(D).observe(e),Promise.all(Object.values(a).map(e=>e.decode())).then(()=>{g=!0,D(),e.previousElementSibling.hidden=!0,e.classList.add(`ready`),requestAnimationFrame(E)}).catch(()=>e.classList.add(`fallback`));let O,k=-1e3;function A(t){let n=e.getBoundingClientRect();return{x:(t.clientX-n.left)/n.width*Fe-Le,y:(t.clientY-n.top)/n.height*Ie-Re}}return e.onpointerdown=t=>{if(!t.isPrimary||t.button!==0)return;let{x:n,y:r}=A(t);n<45||n>1200||r<-60||r>1280||(O={x:n,y:r,last:A(t),distance:0,time:t.timeStamp},e.setPointerCapture(t.pointerId))},e.onpointermove=e=>{if(!e.isPrimary)return;let n=A(e);_=Math.max(-1,Math.min(1,(n.x-575)/440)),O&&(O.distance+=Math.hypot(n.x-O.last.x,n.y-O.last.y),O.last=n,O.distance>320&&!t.sleeping&&p===`idle`&&x(`pet`))},e.onpointerleave=()=>{_=0},e.onpointercancel=()=>{O=null},e.onpointerup=e=>{if(!O||!e.isPrimary)return;let{x:t,y:r,distance:i,time:a}=O;O=null;let o=e.timeStamp,s=A(e).x-t,c=A(e).y-r,l=`poke`;c<-270&&-c>Math.abs(s)&&-c>i*.65?l=`jump`:i>90||o-a>450?l=`pet`:o-k<320?l=`punch`:r>1030?l=`jump`:t>910&&r>650?l=`dance`:r<295&&(l=`pet`),k=l===`poke`||l===`pet`&&i<=90?o:-1e3,n(l)},e.onkeydown=e=>{(e.key===`Enter`||e.key===` `)&&(e.preventDefault(),n(`pet`))},{animate:x,anticipate(e){y=e},setVoice(e){p=e,l=``},level(e){m=e},pause(e){h=e}}}var Xe=[[`hunger`,`Kenyang`,`food`,`#ffb323`,`food`],[`fun`,`Senang`,`heart`,`#ff5580`,`play`],[`hygiene`,`Bersih`,`wash`,`#2bbcff`,`care`],[`energy`,`Energi`,`bolt`,`#83db38`,`sleep`]],Ze=e=>`<i class="art">${De(e)}</i>`,Qe=e=>e.toLocaleString(`id-ID`),$e=e=>`<span class="price">${Ze(`coin`)} ${Qe(e)}</span>`,et=([e,t,n=e])=>`<button class="act ${e}" data-action="${e}"><span class="orb">${Ze(n)}</span><b>${t}</b></button>`;function tt(e,t){e.innerHTML=`
    <div class="top">
      <button class="profile" data-action="profile" aria-label="Profil dan cara bermain">
        <span class="level">${Ze(`star`)}<b></b></span>
        <span class="name">Softron</span><span class="xp"><i></i><b></b></span>
      </button>
      <div class="stats">
        ${Xe.map(([e,t,n,r,i])=>`<button data-action="${i}" data-meter="${e}" style="--ring:${r}">${Ze(n)}</button>`).join(``)}
      </div>
      <div class="top-right">
        <button data-action="bank" class="bank">${Ze(`coin`)}<span></span><i class="plus" aria-hidden="true">+</i></button>
        <button data-action="settings" aria-label="Pengaturan" class="gear">${Ze(`settings`)}</button>
      </div>
    </div>
    <nav class="side left" aria-label="Hadiah dan misi">
      ${[[`daily`,`Hadiah`,`gift`],[`quest`,`Misi`]].map(et).join(``)}
    </nav>
    <nav class="side right" aria-label="Kamera dan istirahat">
      ${[[`photo`,`Foto`,`camera`],[`sleep`,`Tidur`]].map(et).join(``)}
    </nav>
    <nav class="dock" aria-label="Aktivitas">
      ${[[`food`,`Makan`],[`play`,`Main`],[`talk`,`Bicara`,`mic`],[`care`,`Rawat`,`wash`],[`wardrobe`,`Baju`,`shirt`]].map(et).join(``)}
    </nav>
    <div id="voice" hidden><span></span><div class="waves">${`<i></i>`.repeat(7)}</div><button data-action="cancel" aria-label="Batalkan rekaman">×</button></div>
    <div class="sleeping-text" aria-hidden="true"><span>z</span><span>z</span><span>Z</span></div>
  `;let n=t=>e.querySelector(t);return()=>{n(`.level b`).textContent=t.level,n(`.xp i`).style.width=t.xp/t.nextXp*100+`%`,n(`.xp b`).textContent=`${t.xp} / ${t.nextXp} XP`,n(`.bank span`).textContent=Qe(t.coins),n(`.bank`).setAttribute(`aria-label`,`${t.coins} koin. Dapatkan koin`);for(let[e,r]of Xe){let i=n(`[data-meter="${e}"]`);i.style.setProperty(`--value`,t[e]+`%`),i.title=`${r} ${t[e]}%`,i.classList.toggle(`low`,t[e]<25),i.setAttribute(`aria-label`,i.title)}n(`.daily`).classList.toggle(`alert`,t.dailyReady),n(`.quest`).classList.toggle(`alert`,t.quests.some(e=>!e.claimed&&e.progress>=e.goal)),n(`.sleep b`).textContent=t.sleeping?`Bangun`:`Tidur`,document.body.classList.toggle(`night`,t.sleeping)}}var nt={food:`Pilih makanan`,wardrobe:`Lemari Softron`,daily:`Hadiah harian`,quest:`Misi harian`,settings:`Pengaturan`,profile:`Tentang Softron`,care:`Rawat Softron`,bank:`Dapatkan koin`,help:`Cara bermain`,photo:`Foto Softron`,confirm:`Mulai dari awal?`},rt={shirt:`Kaus`,hat:`Topi`,glasses:`Kacamata`},it=e=>`<p class="tip">${e}</p>`,q=(e,t,n=`primary`)=>`<button data-action="${e}" class="${n}">${t}</button>`;function at(n,r,i,a,o){let s=[`food`,`wardrobe`,`bank`].includes(n)?$e(r.coins):``;return`<header><h2 id="panel-name">${nt[n]}</h2>${s}<button data-action="close" class="close" aria-label="Tutup">×</button></header><section>${(()=>{switch(n){case`food`:return`<p class="feed-hint">Ketuk makanan atau seret ke mulut Softron.</p>
        <div class="choices food-list">${e.map(e=>`<button class="tile" data-eat="${e.id}" title="+${e.value} kenyang"><i>${he(e.id)}</i>${e.label}
          ${e.price?$e(e.price):`<span class="free">Gratis</span>`}</button>`).join(``)}</div>`;case`wardrobe`:return`<div class="tabs">${Object.entries(rt).map(([e,t])=>`<button data-slot="${e}" aria-pressed="${e===a}">${t}</button>`).join(``)}</div>
          <div class="choices outfits">
          ${t.filter(e=>e.slot===a).map(e=>{let t=r.owned.includes(e.id),n=e.id===r.outfit[a];return`<button class="tile" data-wear="${e.id}" aria-pressed="${o?o.id===e.id:n}">
              <i>${Je(e.id)}</i>${e.label}
              ${t?`<span class="free">${n?`Dipakai`:`Pakai`}</span>`:$e(e.price)}
              </button>`}).join(``)}
          <button class="tile remove" data-wear="none-${a}" aria-pressed="${!o&&!r.outfit[a]}"><i>×</i>Lepas</button></div>
          ${o?`<aside class="purchase">${q(`undo`,`Batal`,`secondary`)}${q(`buy`,`Beli & pakai ${$e(o.price)}`)}</aside>`:``}`;case`care`:return`<div class="choices">${[[`wash`,`Mandi`,`wash`],[`brush`,`Sikat gigi`,`brush`],[`toilet`,`Toilet`,`toilet`],[`dance`,`Joget`,`heart`]].map(([e,t,n])=>`<button data-action="${e}" class="tile">${Ze(n)}${t}</button>`).join(``)}</div>`;case`daily`:return`<div class="present">${Ze(`gift`)}</div>
          <h3>Hari ke-${r.streak+Number(r.dailyReady)}</h3>
          <div class="days">${Array.from({length:7},(e,t)=>`<div class="${r.streak>t?`claimed`:r.streak===t&&r.dailyReady?`now`:``}">${r.streak>t?`✓`:De(`coin`)}<b>${30+t*5}</b></div>`).join(``)}</div>
          ${r.dailyReady?q(`claimDaily`,`Ambil ${r.dailyReward} koin`):it(`Hadiahmu sudah diambil. Sampai besok!`)}`;case`quest`:return`<div class="mission-list">${r.quests.map(e=>`<div>${Ze({eat:`food`,pet:`heart`,game:`play`}[e.id])}
            <div><strong>${e.title}</strong><small>${e.progress} / ${e.goal}  ·  ${e.reward} koin + 10 XP</small></div>
            ${e.claimed?`<span class="done">✓</span>`:e.progress===e.goal?`<button class="primary" data-claim="${e.id}">Ambil</button>`:q({eat:`food`,pet:`petHelp`,game:`play`}[e.id],`Mulai`,`secondary`)}</div>`).join(``)}</div>${it(`Misi berganti setiap tengah malam.`)}`;case`bank`:return`${it(`Main dan selesaikan misi untuk mengumpulkan koin. Setiap naik level, kamu dapat 50 koin lagi!`)}
          <div class="links">${q(`daily`,`Hadiah harian`)+q(`quest`,`Misi harian`)+q(`play`,`Main`)}</div>`;case`settings`:return`<div class="settings-list">${[[`sound`,`Efek suara`],[`music`,`Musik latar`],[`reduced`,`Kurangi gerakan`]].map(([e,t])=>`<button data-switch="${e}" role="switch" aria-checked="${i[e]}">${t}<i></i></button>`).join(``)}</div>
          <div class="links">${q(`help`,`Cara bermain`,`secondary`)+q(`confirm`,`Ulang progres`,`quiet`)}</div>
          ${it(r.persistent?`Progres disimpan otomatis di perangkat ini.`:`Penyimpanan diblokir. Progres hanya berlaku untuk sesi ini.`)}`;case`profile`:return`<h3>Level ${r.level} · ${r.xp} / ${r.nextXp} XP</h3>
          <div class="details">${Xe.map(([e,t,n,i])=>`<div>${Ze(n)} ${t}<span><i style="width:${r[e]}%;background:${i}"></i></span>${r[e]}%</div>`).join(``)}</div>
          ${q(`help`,`Cara bermain`)}`;case`help`:return`<ul class="instructions">
          <li><b>Elus</b> dengan mengusap kepala Softron. Ketuk perutnya untuk menyapa, atau ketuk dua kali untuk pukulan kartun.</li>
          <li><b>Lompat</b> dengan menggeser ke atas atau mengetuk kakinya. Ketuk ekornya untuk joget.</li>
          <li><b>Bicara</b> dengan mengetuk mikrofon. Setelah hening atau paling lama 7 detik, Softron menirukan suaramu. Rekaman hanya diproses di perangkat ini, lalu dibuang.</li>
          <li><b>Rawat</b> Softron dengan makanan, mandi, sikat gigi, dan tidur. Ketuk bintang untuk melihat kondisinya.</li>
          <li><b>Main</b> untuk mendapat koin dan XP. Pilih Baju untuk mencoba pakaian sebelum membeli.</li>
          </ul>${q(`close`,`Ayo main!`)}`;case`confirm`:return`${it(`Level, koin, pakaian, misi dan rekor permainan di perangkat ini akan terhapus. Progres yang dihapus tidak bisa dipulihkan.`)}
          <div class="links">${q(`settings`,`Batal`)+q(`reset`,`Hapus progres`,`danger`)}</div>`;case`photo`:return`<canvas id="picture" width="1080" height="1080"></canvas>${q(`savePhoto`,`Simpan foto`)}`}})()}</section>`}function ot(e,t,n,r){let i,a,o=!1,s=()=>{a?.remove(),i=a=null,n.anticipate(!1)};e.addEventListener(`pointerdown`,e=>{let t=e.target.closest(`[data-eat]`);t&&e.isPrimary&&e.button===0&&(o=!1,i={id:t.dataset.eat,x:e.clientX,y:e.clientY},t.setPointerCapture(e.pointerId))}),e.addEventListener(`pointermove`,r=>{if(i&&r.isPrimary){if(!a){let o=r.clientX-i.x,s=r.clientY-i.y;if(Math.hypot(o,s)<12||s>-8&&t.getBoundingClientRect().width>window.innerWidth*.7)return;a=document.createElement(`div`),a.className=`drag-snack`,a.innerHTML=he(i.id),e.appendChild(a),n.anticipate(!0)}a.style.left=r.clientX+`px`,a.style.top=r.clientY+`px`}}),e.addEventListener(`pointerup`,e=>{if(i&&e.isPrimary){if(a){o=!0;let n=t.getBoundingClientRect();Math.hypot(e.clientX-(n.left+n.width*.5),e.clientY-(n.top+n.height*.51))<n.width*.21&&r(i.id)}s()}}),e.addEventListener(`click`,e=>{o&&e.target.closest(`[data-eat]`)&&e.detail&&e.stopPropagation(),o=!1}),e.addEventListener(`pointercancel`,s),e.addEventListener(`close`,s)}function st(e=`happy`,t=84){let n=e===`cheer`?`753 0`:e===`oops`?`753 530`:`41 530`;return`<svg width="${t}" height="${t*.74}" viewBox="${n} 693 516" aria-hidden="true">
    <image width="1494" height="1052" href="./faces.webp" />
  </svg>`}function ct(e){return`<svg class="sf-arc-card-art" viewBox="0 ${{"tangkap-pisang":2,"lompat-rimba":469,"memori-buah":937}[e]} 1122 461" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <image width="1122" height="1402" href="./arcade.webp" />
  </svg>`}var lt=[{id:`pisang`,label:`Pisang`,bg:`#FFF3C4`,svg:`<svg viewBox="0 0 64 64" aria-hidden="true">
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
    </svg>`}];function J(e){switch(e){case`home`:return`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 11.5 L12 4.5 L20 11.5 V19.5 C20 20.1 19.6 20.5 19 20.5 H14.5 V15 H9.5 V20.5 H5 C4.4 20.5 4 20.1 4 19.5 Z" fill="currentColor"/></svg>`;case`sound-on`:return`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 9.5 H8 L13.5 5 V19 L8 14.5 H4 Z" fill="currentColor"/><path d="M16.5 8.5 C18.2 10.2 18.2 13.8 16.5 15.5 M19 6 C22 9 22 15 19 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`;case`sound-off`:return`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 9.5 H8 L13.5 5 V19 L8 14.5 H4 Z" fill="currentColor"/><path d="M16.5 9.5 L21 14 M21 9.5 L16.5 14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`;case`pause`:return`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="6" y="5" width="4.5" height="14" rx="1.8" fill="currentColor"/><rect x="13.5" y="5" width="4.5" height="14" rx="1.8" fill="currentColor"/></svg>`;case`play`:return`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M7 5.5 L19 12 L7 18.5 Z" fill="currentColor"/></svg>`;case`back`:return`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M15 5 L8 12 L15 19" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;case`coin`:return`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="#F7BA2A" stroke="#482b20" stroke-width="2"/><circle cx="12" cy="12" r="5.8" fill="#FFE074"/><path d="M12 8.5 V15.5 M9.8 10.5 H14.2" stroke="#B67210" stroke-width="2" stroke-linecap="round"/></svg>`;case`star`:return`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><polygon points="12,2.5 14.9,8.4 21.4,9.3 16.7,13.9 17.8,20.4 12,17.3 6.2,20.4 7.3,13.9 2.6,9.3 9.1,8.4" fill="#F7BA2A" stroke="#482b20" stroke-width="1.8" stroke-linejoin="round"/></svg>`;case`star-empty`:return`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><polygon points="12,2.5 14.9,8.4 21.4,9.3 16.7,13.9 17.8,20.4 12,17.3 6.2,20.4 7.3,13.9 2.6,9.3 9.1,8.4" fill="#E8D8BF" stroke="#A68B73" stroke-width="1.8" stroke-linejoin="round"/></svg>`;case`heart`:return`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 20.5 C12 20.5 4 14.9 4 9.3 C4 6.5 6.2 4.5 8.8 4.5 C10.4 4.5 11.5 5.3 12 6.4 C12.5 5.3 13.6 4.5 15.2 4.5 C17.8 4.5 20 6.5 20 9.3 C20 14.9 12 20.5 12 20.5 Z" fill="#FF5D6C" stroke="#482b20" stroke-width="1.8" stroke-linejoin="round"/></svg>`;case`heart-empty`:return`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 20.5 C12 20.5 4 14.9 4 9.3 C4 6.5 6.2 4.5 8.8 4.5 C10.4 4.5 11.5 5.3 12 6.4 C12.5 5.3 13.6 4.5 15.2 4.5 C17.8 4.5 20 6.5 20 9.3 C20 14.9 12 20.5 12 20.5 Z" fill="#E9D8C2" stroke="#A68B73" stroke-width="1.8" stroke-linejoin="round"/></svg>`;case`trophy`:return`<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M7 4 H17 V10 C17 13.3 14.8 15.5 12 15.5 C9.2 15.5 7 13.3 7 10 Z" fill="#F7BA2A" stroke="#482b20" stroke-width="1.8"/><path d="M7 6 H4.5 C4.5 9.5 5.8 11 7.5 11 M17 6 H19.5 C19.5 9.5 18.2 11 16.5 11" fill="none" stroke="#482b20" stroke-width="1.8" stroke-linecap="round"/><path d="M12 15.5 V19 M8.5 19.5 H15.5" stroke="#482b20" stroke-width="2" stroke-linecap="round"/></svg>`;case`xp`:return`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><polygon points="13,2.5 5.5,13 11.5,13 10.5,21.5 18.5,11 12.5,11" fill="#16B5A3" stroke="#482b20" stroke-width="1.8" stroke-linejoin="round"/></svg>`;default:return``}}function ut(e,{x:t,y:n,scale:r=1,tilt:i=0,mood:a=`happy`,withBasket:o=!1,runPhase:s=0,airborne:c=!1,facing:l=1,blink:u=!1,scaleX:d=1,scaleY:f=1}){e.save(),e.translate(t,n),e.rotate(i),e.scale(l*r*d,r*f),e.save();let p=Math.sin(s*2)*.22;e.rotate(p),e.strokeStyle=`#8C5332`,e.lineWidth=6,e.lineCap=`round`,e.beginPath(),e.moveTo(-16,12),e.bezierCurveTo(-34,10,-36,-12,-24,-14),e.stroke(),e.restore();let m=c?.5:Math.sin(s)*.6;e.fillStyle=`#8C5332`,e.strokeStyle=`#482b20`,e.lineWidth=2.4,e.save(),e.translate(-8,22),e.rotate(-m),e.beginPath(),e.ellipse(0,6,6.5,9,0,0,Math.PI*2),e.fill(),e.stroke(),e.restore(),e.save(),e.translate(8,22),e.rotate(m),e.beginPath(),e.ellipse(0,6,6.5,9,0,0,Math.PI*2),e.fill(),e.stroke(),e.restore(),e.fillStyle=`#9B5E3A`,e.beginPath(),e.ellipse(0,12,18,16,0,0,Math.PI*2),e.fill(),e.stroke(),e.fillStyle=`#FFE6C7`,e.beginPath(),e.ellipse(2,14,10.5,9.5,0,0,Math.PI*2),e.fill(),e.fillStyle=`#16B5A3`,e.beginPath(),e.moveTo(-16,2),e.quadraticCurveTo(0,11,16,2),e.lineTo(12,12),e.quadraticCurveTo(0,18,-12,12),e.closePath(),e.fill(),e.stroke(),e.fillStyle=`#F7BA2A`,e.beginPath(),e.arc(0,11,3.6,0,Math.PI*2),e.fill();for(let t of[-22,22])e.fillStyle=`#9B5E3A`,e.beginPath(),e.arc(t,-16,9,0,Math.PI*2),e.fill(),e.stroke(),e.fillStyle=`#FBD3A8`,e.beginPath(),e.arc(t,-16,5,0,Math.PI*2),e.fill();if(e.fillStyle=`#9B5E3A`,e.beginPath(),e.arc(0,-15,22,0,Math.PI*2),e.fill(),e.stroke(),e.fillStyle=`#9B5E3A`,e.beginPath(),e.moveTo(-4,-36),e.quadraticCurveTo(-2,-46,5,-39),e.quadraticCurveTo(10,-44,10,-35),e.fill(),e.stroke(),e.fillStyle=`#35C47C`,e.beginPath(),e.ellipse(13,-36,7,4,-.45,0,Math.PI*2),e.fill(),e.stroke(),e.fillStyle=`#FFE6C7`,e.beginPath(),e.arc(-6,-16,10,0,Math.PI*2),e.arc(6,-16,10,0,Math.PI*2),e.ellipse(0,-9,15,11,0,0,Math.PI*2),e.fill(),e.fillStyle=`rgba(255, 148, 130, 0.65)`,e.beginPath(),e.ellipse(-11,-9,4,2.4,0,0,Math.PI*2),e.ellipse(11,-9,4,2.4,0,0,Math.PI*2),e.fill(),e.strokeStyle=`#482b20`,e.fillStyle=`#482b20`,e.lineWidth=2.6,a===`hurt`)for(let t of[-7,7])e.beginPath(),e.moveTo(t-3.5,-19),e.lineTo(t+3.5,-13),e.moveTo(t+3.5,-19),e.lineTo(t-3.5,-13),e.stroke();else if(u)for(let t of[-7,7])e.beginPath(),e.moveTo(t-4,-16),e.quadraticCurveTo(t,-13,t+4,-16),e.stroke();else for(let t of[-7,7])e.beginPath(),e.arc(t,-16,4.1,0,Math.PI*2),e.fill(),e.fillStyle=`#ffffff`,e.beginPath(),e.arc(t-1.3,-17.5,1.5,0,Math.PI*2),e.fill(),e.fillStyle=`#482b20`;e.fillStyle=`#6B3C26`,e.beginPath(),e.ellipse(0,-11,2.6,1.7,0,0,Math.PI*2),e.fill(),a===`hurt`?(e.beginPath(),e.arc(0,-5,3.6,0,Math.PI*2),e.fill()):a===`excited`?(e.fillStyle=`#E65A5A`,e.beginPath(),e.arc(0,-6.5,5.5,0,Math.PI),e.closePath(),e.fill(),e.stroke()):(e.beginPath(),e.moveTo(-6,-6.5),e.quadraticCurveTo(0,-1,6,-6.5),e.stroke()),o&&(e.save(),e.translate(0,14),e.fillStyle=`#E49D43`,e.strokeStyle=`#482b20`,e.lineWidth=2.6,e.beginPath(),e.moveTo(-34,-8),e.lineTo(34,-8),e.lineTo(25,16),e.lineTo(-25,16),e.closePath(),e.fill(),e.stroke(),e.fillStyle=`#F5BA5B`,e.beginPath(),typeof e.roundRect==`function`?e.roundRect(-37,-13,74,9,4.5):e.rect(-37,-13,74,9),e.fill(),e.stroke(),e.strokeStyle=`#B66F1D`,e.lineWidth=1.8,e.beginPath(),e.moveTo(-29,3),e.lineTo(29,3),e.moveTo(-14,-4),e.lineTo(-11,15),e.moveTo(0,-4),e.lineTo(0,15),e.moveTo(14,-4),e.lineTo(11,15),e.stroke(),e.fillStyle=`#9B5E3A`,e.strokeStyle=`#482b20`,e.lineWidth=2.2,e.beginPath(),e.arc(-28,-9,6,0,Math.PI*2),e.arc(28,-9,6,0,Math.PI*2),e.fill(),e.stroke(),e.restore()),e.restore()}function dt(e,t,n,r=18,i=!1,a=0){e.save(),e.translate(t,n),e.rotate(a);let o=r/18;e.scale(o,o),i&&(e.shadowColor=`rgba(255, 209, 60, 0.85)`,e.shadowBlur=12),e.fillStyle=i?`#FFE45E`:`#FFD13B`,e.strokeStyle=`#482b20`,e.lineWidth=2.5,e.beginPath(),e.moveTo(-14,8),e.bezierCurveTo(-10,-14,12,-18,17,-6),e.bezierCurveTo(8,-5,1,3,-1,14),e.bezierCurveTo(-8,16,-15,14,-14,8),e.closePath(),e.fill(),e.stroke(),e.shadowBlur=0,e.strokeStyle=i?`#FFFFFF`:`#FFF4B5`,e.lineWidth=2.4,e.lineCap=`round`,e.beginPath(),e.moveTo(-7,5),e.quadraticCurveTo(-2,-6,9,-8),e.stroke(),e.strokeStyle=`#6E4427`,e.lineWidth=3,e.beginPath(),e.moveTo(15,-8),e.lineTo(19,-11),e.stroke(),e.restore()}var ft=[523.25,587.33,659.25,783.99,880,1046.5,1174.66,1318.51];function pt(e=!0){let t=!!e,n=null,r=!1,i=new Set;function a(){if(r||!t||typeof window>`u`)return null;let e=window.AudioContext||window.webkitAudioContext;if(!e)return null;if(!n)try{n=new e}catch{return null}return n.state===`suspended`&&n.resume().catch(()=>{}),n}function o({freq:e=520,endFreq:t=null,duration:n=.12,type:r=`triangle`,gain:o=.14,delay:s=0,attack:c=.008}){let l=a();if(l)try{let a=l.currentTime+s,u=l.createOscillator(),d=l.createGain();u.type=r,u.frequency.setValueAtTime(Math.max(40,e),a),t!==null&&u.frequency.exponentialRampToValueAtTime(Math.max(40,t),a+n),d.gain.setValueAtTime(1e-4,a),d.gain.linearRampToValueAtTime(o,a+c),d.gain.exponentialRampToValueAtTime(1e-4,a+n),u.connect(d),d.connect(l.destination),i.add(u),u.onended=()=>{i.delete(u);try{u.disconnect(),d.disconnect()}catch{}},u.start(a),u.stop(a+n+.02)}catch{}}return{isEnabled(){return t},setEnabled(e){t=!!e},toggle(){return t=!t,t&&this.playClick(),t},unlock(){a()},playClick(){o({freq:540,endFreq:680,duration:.075,type:`triangle`,gain:.1})},playStart(){o({freq:440,duration:.09,type:`triangle`,gain:.12,delay:0}),o({freq:587.33,duration:.09,type:`triangle`,gain:.13,delay:.07}),o({freq:880,duration:.16,type:`sine`,gain:.14,delay:.14})},playCatch(e=1){let t=ft[Math.min(ft.length-1,Math.max(0,e-1))];o({freq:t,endFreq:t*1.12,duration:.11,type:`triangle`,gain:.14}),o({freq:t*2,duration:.07,type:`sine`,gain:.05,delay:.02})},playBonus(){o({freq:659.25,duration:.1,type:`triangle`,gain:.13,delay:0}),o({freq:880,duration:.11,type:`triangle`,gain:.14,delay:.06}),o({freq:1174.66,duration:.18,type:`sine`,gain:.15,delay:.12})},playHeal(){o({freq:523.25,duration:.11,type:`sine`,gain:.13,delay:0}),o({freq:659.25,duration:.12,type:`sine`,gain:.14,delay:.08}),o({freq:1046.5,duration:.2,type:`sine`,gain:.13,delay:.16})},playJump(e=!1){e?(o({freq:430,endFreq:860,duration:.15,type:`sine`,gain:.13}),o({freq:660,endFreq:1040,duration:.1,type:`triangle`,gain:.07,delay:.03})):o({freq:290,endFreq:610,duration:.13,type:`triangle`,gain:.13})},playHurt(){o({freq:240,endFreq:110,duration:.18,type:`sawtooth`,gain:.1}),o({freq:170,endFreq:88,duration:.2,type:`triangle`,gain:.12,delay:.04})},playFlip(){o({freq:380,endFreq:590,duration:.07,type:`sine`,gain:.1})},playMatch(e=1){let t=Math.min(ft.length-2,Math.max(0,e-1)),n=ft[t],r=ft[t+1];o({freq:n,duration:.12,type:`triangle`,gain:.14,delay:0}),o({freq:r,duration:.18,type:`sine`,gain:.15,delay:.07})},playMismatch(){o({freq:280,endFreq:220,duration:.11,type:`triangle`,gain:.1,delay:0}),o({freq:220,endFreq:175,duration:.14,type:`triangle`,gain:.1,delay:.09})},playVictory(){let e=[523.25,659.25,783.99,1046.5];e.forEach((t,n)=>{o({freq:t,duration:n===e.length-1?.34:.12,type:n===e.length-1?`sine`:`triangle`,gain:.14,delay:n*.085})})},playGameOver(){let e=[440,392,329.63,261.63];e.forEach((t,n)=>{o({freq:t,duration:n===e.length-1?.28:.12,type:`triangle`,gain:.11,delay:n*.09})})},destroy(){r=!0;for(let e of i)try{e.stop(),e.disconnect()}catch{}if(i.clear(),n){try{n.close()}catch{}n=null}}}}var mt=60,ht=3;function gt({container:e,audio:t,onHudUpdate:n,onRoundEnd:r}){let i=document.createElement(`canvas`);i.className=`sf-arc-canvas`,i.setAttribute(`aria-label`,`Arena permainan Tangkap Pisang`);let a=document.createElement(`div`);a.className=`sf-arc-hint-chip`,a.textContent=`Geser layar / mouse atau tekan ◀ ▶ untuk bergerak`,e.innerHTML=``,e.appendChild(i),e.appendChild(a);let o=i.getContext(`2d`),s=800,c=480,l=1,u=null,d=0,f=!1,p=`ready`,m=!1,h=0,g=ht,_=mt,v=0,y=0,b=0,x=.5,S=0,C=0,w=!1,T={x:400,vx:0,targetX:null,tilt:0,runPhase:0,mood:`happy`,moodTimer:0,scaleX:1,scaleY:1,blinkTimer:2.4,isBlinking:!1},E={left:!1,right:!1},D=!1,O=[],k=[],A=[];function j(){if(f)return;let t=e.getBoundingClientRect();s=Math.max(300,Math.floor(t.width||800)),c=Math.max(260,Math.floor(t.height||480)),l=Math.min(2,window.devicePixelRatio||1),i.width=Math.floor(s*l),i.height=Math.floor(c*l),o.setTransform(l,0,0,l,0,0),T.x=N(T.x,48,s-48),p!==`playing`&&ie()}let M=null;typeof ResizeObserver<`u`&&(M=new ResizeObserver(j),M.observe(e)),window.addEventListener(`resize`,j);function N(e,t,n){return Math.max(t,Math.min(n,e))}function P(){n({score:h,hearts:g,maxHearts:ht,timeLeft:Math.ceil(_),combo:v>=2?v:0,extraLabel:_<=15&&_>0&&p===`playing`?`DEMAM PISANG!`:``})}function F(){h=0,g=ht,_=mt,v=0,y=0,b=0,x=.45,S=0,C=0,w=!1,m=!1,O=[],k=[],A=[],T.x=s*.5,T.vx=0,T.targetX=null,T.tilt=0,T.mood=`happy`,T.moodTimer=0,T.scaleX=1,T.scaleY=1,P()}function I(e,t,n,r=`#482b20`){A.push({x:e,y:t,text:n,color:r,life:.9,maxLife:.9})}function L(e,t,n,r=10){for(let i=0;i<r;i++){let a=Math.PI*2*i/r+Math.random()*.5,o=70+Math.random()*140;k.push({x:e,y:t,vx:Math.cos(a)*o,vy:Math.sin(a)*o-40,r:3.5+Math.random()*4,color:n,life:.45+Math.random()*.25,maxLife:.7})}}function ee(){let e=_<=15,t=1-_/mt,n=Math.min(54,s*.1),r=n+Math.random()*Math.max(40,s-n*2),i=Math.random(),a=`banana`;a=g<ht&&i<.055?`heart`:i<(e?.22:.1)?`golden`:i<(e?.4:.28)?`mango`:i<(e?.64:.55)?`banana`:i<.82?`coconut`:`spiky`;let o=c*(.35+t*.24+(e?.08:0)),l=(Math.random()-.3)*c*.14;O.push({kind:a,x:r,y:-26,vy:Math.max(150,o+l),swayAmp:a===`spiky`||a===`golden`?28+Math.random()*24:10,swayFreq:2.2+Math.random()*1.8,phase:Math.random()*Math.PI*2,baseX:r,rot:(Math.random()-.5)*.6,vrot:(Math.random()-.5)*2.6,r:a===`golden`?20:a===`coconut`?19:18})}function te(e){if(m||f)return;m=!0,p=`ended`,oe(),P();let n=h>=420?3:h>=220?2:+(h>=80),i=e===`time`&&h>=80;i?t.playVictory():t.playGameOver();let a=e===`hearts`?`Softron menangkap ${b} buah sebelum 3 hati habis (kombo tertinggi x${Math.max(1,y)}).`:`Waktu habis! Softron menangkap ${b} buah dengan kombo tertinggi x${Math.max(1,y)}!`;r({score:h,stars:n,summary:a,won:i})}function R(e){if(S+=e,_=Math.max(0,_-e),_<=15&&!w&&_>0&&(w=!0,t.playBonus(),I(s*.5,c*.34,`DEMAM PISANG!`,`#CF8710`)),_<=0){te(`time`);return}T.blinkTimer-=e,T.blinkTimer<=0&&(T.isBlinking=!T.isBlinking,T.blinkTimer=T.isBlinking?.12:2.2+Math.random()*2.2),T.moodTimer>0&&(T.moodTimer-=e,T.moodTimer<=0&&(T.mood=`happy`)),C>0&&(C=Math.max(0,C-e)),T.scaleX+=(1-T.scaleX)*Math.min(1,e*12),T.scaleY+=(1-T.scaleY)*Math.min(1,e*12);let n=Math.max(460,s*.85),r=+!!E.right-!!E.left;if(r!==0)T.targetX=null,T.vx+=(r*n-T.vx)*Math.min(1,e*15),T.x+=T.vx*e;else if(T.targetX!==null){let t=T.targetX-T.x,r=N(t*14,-n*1.4,n*1.4);T.vx+=(r-T.vx)*Math.min(1,e*18),T.x+=T.vx*e,Math.abs(t)<2&&!D&&(T.targetX=null)}else T.vx*=Math.max(0,1-e*14),T.x+=T.vx*e;T.x=N(T.x,46,s-46),T.tilt=N(T.vx/1400,-.22,.22),T.runPhase+=(Math.abs(T.vx)*.032+2.2)*e;let i=_<=15,a=1-_/mt;if(x-=e,x<=0){ee();let e=i?.36:.72-a*.24;x=Math.max(.28,e+(Math.random()-.5)*.18)}let o=c-66,l=o+12;for(let n=O.length-1;n>=0;n--){let r=O[n];r.y+=r.vy*e,r.phase+=r.swayFreq*e,r.x=N(r.baseX+Math.sin(r.phase)*r.swayAmp,24,s-24),r.rot+=r.vrot*e;let i=r.x-T.x,a=r.y-l;if(Math.abs(i)<46+r.r*.45&&Math.abs(a)<30+r.r*.45){if(O.splice(n,1),r.kind===`coconut`||r.kind===`spiky`){if(g=Math.max(0,g-1),v=0,T.mood=`hurt`,T.moodTimer=.6,T.scaleX=1.18,T.scaleY=.82,C=.28,t.playHurt(),L(r.x,l,`#FF6F59`,12),I(T.x,o-46,`Aduh! -1 Hati`,`#D94A36`),P(),g<=0){te(`hearts`);return}}else if(r.kind===`heart`)b+=1,g<ht?(g+=1,I(T.x,o-46,`+1 Hati!`,`#E6496C`)):(h+=25,I(T.x,o-46,`+25 Bonus!`,`#E6496C`)),T.mood=`excited`,T.moodTimer=.45,T.scaleX=.88,T.scaleY=1.14,t.playHeal(),L(r.x,l,`#FF758F`,12),P();else{b+=1,v+=1,v>y&&(y=v);let e=Math.min(4,1+Math.floor((v-1)/4)),n=(r.kind===`golden`?35:r.kind===`mango`?20:10)*e;if(h+=n,T.mood=`excited`,T.moodTimer=.35,T.scaleX=1.14,T.scaleY=.88,r.kind===`golden`)t.playBonus(),L(r.x,l,`#FFD43B`,15),I(T.x,o-48,`PISANG EMAS +${n}!`,`#C97B0C`);else{t.playCatch(v),L(r.x,l,r.kind===`mango`?`#FF9F33`:`#FFE066`,9);let i=e>1?`+${n} (x${e})`:`+${n}`;I(T.x,o-42,i,`#0D8D7F`)}P()}}else r.y>c+34&&((r.kind===`banana`||r.kind===`golden`)&&v>=2&&(v=0,P()),O.splice(n,1))}for(let t=k.length-1;t>=0;t--){let n=k[t];n.x+=n.vx*e,n.y+=n.vy*e,n.vy+=320*e,n.life-=e,n.life<=0&&k.splice(t,1)}for(let t=A.length-1;t>=0;t--){let n=A[t];n.y-=48*e,n.life-=e,n.life<=0&&A.splice(t,1)}P()}function ne(e){if(e.kind===`banana`||e.kind===`golden`)dt(o,e.x,e.y,e.r,e.kind===`golden`,e.rot);else{if(o.save(),o.translate(e.x,e.y),o.rotate(e.rot),e.kind===`mango`)o.fillStyle=`#FF9B30`,o.strokeStyle=`#482b20`,o.lineWidth=2.4,o.beginPath(),o.ellipse(0,2,13,16,.25,0,Math.PI*2),o.fill(),o.stroke(),o.fillStyle=`#FFE07A`,o.beginPath(),o.ellipse(-4,-3,3.5,6,.2,0,Math.PI*2),o.fill(),o.fillStyle=`#35C47C`,o.beginPath(),o.ellipse(5,-14,7,3.8,-.4,0,Math.PI*2),o.fill(),o.stroke();else if(e.kind===`heart`)o.fillStyle=`#FF5D73`,o.strokeStyle=`#482b20`,o.lineWidth=2.4,o.beginPath(),o.moveTo(0,14),o.bezierCurveTo(-18,2,-16,-14,-6,-14),o.bezierCurveTo(-1,-14,0,-9,0,-7),o.bezierCurveTo(0,-9,1,-14,6,-14),o.bezierCurveTo(16,-14,18,2,0,14),o.closePath(),o.fill(),o.stroke(),o.fillStyle=`#FFF`,o.beginPath(),o.arc(-6,-7,3,0,Math.PI*2),o.fill();else if(e.kind===`coconut`)o.fillStyle=`#7C4B2C`,o.strokeStyle=`#482b20`,o.lineWidth=2.6,o.beginPath(),o.arc(0,0,17,0,Math.PI*2),o.fill(),o.stroke(),o.fillStyle=`#482b20`,o.beginPath(),o.arc(-5,-4,2.4,0,Math.PI*2),o.arc(5,-4,2.4,0,Math.PI*2),o.arc(0,4,2.6,0,Math.PI*2),o.fill();else if(e.kind===`spiky`){o.fillStyle=`#7E9E34`,o.strokeStyle=`#482b20`,o.lineWidth=2.3,o.beginPath();for(let e=0;e<20;e++){let t=e%2==0?19:12,n=Math.PI*e/10,r=Math.cos(n)*t,i=Math.sin(n)*t;e===0?o.moveTo(r,i):o.lineTo(r,i)}o.closePath(),o.fill(),o.stroke(),o.fillStyle=`#FF6F59`,o.beginPath(),o.arc(-4,-1,2.4,0,Math.PI*2),o.arc(4,-1,2.4,0,Math.PI*2),o.fill()}o.restore()}}function re(){let e=_<=15&&p===`playing`,t=o.createLinearGradient(0,0,0,c);e?(t.addColorStop(0,`#FFE37A`),t.addColorStop(.55,`#B4F5E4`),t.addColorStop(1,`#F9DF9F`)):(t.addColorStop(0,`#6CE0F7`),t.addColorStop(.6,`#C4F7EA`),t.addColorStop(1,`#F9E3A9`)),o.fillStyle=t,o.fillRect(0,0,s,c);let n=s-78;o.save(),o.translate(n,64),o.fillStyle=`rgba(255, 224, 102, 0.32)`,o.beginPath(),o.arc(0,0,44+Math.sin(S*2.5)*4,0,Math.PI*2),o.fill(),o.fillStyle=`#FFE066`,o.beginPath(),o.arc(0,0,26,0,Math.PI*2),o.fill(),o.restore(),o.fillStyle=`rgba(255, 255, 255, 0.78)`;for(let e=0;e<3;e++){let t=(S*(14+e*6)+e*290)%(s+180)-90,n=54+e*38;o.beginPath(),o.arc(t,n,19,0,Math.PI*2),o.arc(t+18,n-6,22,0,Math.PI*2),o.arc(t+38,n,17,0,Math.PI*2),o.fill()}let r=c-102;o.fillStyle=`#2EC4B6`,o.fillRect(0,r,s,42),o.fillStyle=`rgba(255, 255, 255, 0.35)`;for(let e=0;e<6;e++){let t=(e*170+S*18)%(s+120)-60;o.beginPath(),o.ellipse(t,r+14+e%2*10,28,3,0,0,Math.PI*2),o.fill()}o.fillStyle=`#F6D78E`,o.beginPath(),o.moveTo(0,c-70),o.quadraticCurveTo(s*.5,c-88,s,c-68),o.lineTo(s,c),o.lineTo(0,c),o.closePath(),o.fill(),o.fillStyle=`#5AC469`,o.beginPath(),o.moveTo(0,c-38),o.quadraticCurveTo(s*.3,c-48,s*.65,c-38),o.quadraticCurveTo(s*.85,c-32,s,c-42),o.lineTo(s,c),o.lineTo(0,c),o.closePath(),o.fill();let i=Math.sin(S*2)*6;o.fillStyle=`#2FB373`,o.beginPath(),o.moveTo(0,0),o.quadraticCurveTo(55,8+i,102,42+i),o.quadraticCurveTo(45,36+i*.5,0,56),o.closePath(),o.fill(),o.beginPath(),o.moveTo(s,0),o.quadraticCurveTo(s-55,10-i,s-102,44-i),o.quadraticCurveTo(s-45,38-i*.5,s,58),o.closePath(),o.fill()}function ie(){if(o.save(),C>0){let e=C*22;o.translate((Math.random()-.5)*e,(Math.random()-.5)*e)}re();let e=c-66;o.fillStyle=`rgba(72, 43, 32, 0.18)`,o.beginPath(),o.ellipse(T.x,e+33,34,9,0,0,Math.PI*2),o.fill();for(let e of O)ne(e);ut(o,{x:T.x,y:e,scale:Math.min(1.06,Math.max(.84,s/640)),tilt:T.tilt,mood:T.mood,withBasket:!0,runPhase:T.runPhase,blink:T.isBlinking,scaleX:T.scaleX,scaleY:T.scaleY});for(let e of k)o.globalAlpha=N(e.life/e.maxLife,0,1),o.fillStyle=e.color,o.beginPath(),o.arc(e.x,e.y,e.r,0,Math.PI*2),o.fill();o.globalAlpha=1,o.textAlign=`center`,o.font=`800 18px 'Baloo 2', system-ui, sans-serif`;for(let e of A)o.globalAlpha=N(e.life/e.maxLife,0,1),o.lineWidth=4,o.strokeStyle=`#FFF9EE`,o.strokeText(e.text,e.x,e.y),o.fillStyle=e.color,o.fillText(e.text,e.x,e.y);o.globalAlpha=1,o.restore()}function ae(e){if(f||p!==`playing`)return;d||=e;let t=Math.min(.05,Math.max(0,(e-d)/1e3));d=e,R(t),p===`playing`&&(ie(),u=requestAnimationFrame(ae))}function oe(){u!==null&&(cancelAnimationFrame(u),u=null),d=0}function se(e){if(p!==`playing`)return;let t=i.getBoundingClientRect();T.targetX=N(e.clientX-t.left,44,s-44)}function ce(e){t.unlock(),D=!0,se(e)}function z(e){(D||e.pointerType===`mouse`)&&se(e)}function B(){D=!1}function V(e){e.code===`ArrowLeft`||e.code===`KeyA`?E.left=!0:(e.code===`ArrowRight`||e.code===`KeyD`)&&(E.right=!0)}function le(e){e.code===`ArrowLeft`||e.code===`KeyA`?E.left=!1:(e.code===`ArrowRight`||e.code===`KeyD`)&&(E.right=!1)}return i.addEventListener(`pointerdown`,ce),i.addEventListener(`pointermove`,z),window.addEventListener(`pointerup`,B),window.addEventListener(`pointercancel`,B),window.addEventListener(`keydown`,V),window.addEventListener(`keyup`,le),j(),F(),ie(),{start(){f||(t.unlock(),t.playStart(),F(),p=`playing`,d=0,u=requestAnimationFrame(ae))},pause(){p===`playing`&&(p=`paused`,oe())},resume(){p===`paused`&&!f&&(p=`playing`,d=0,u=requestAnimationFrame(ae))},restart(){this.start()},isPlaying(){return p===`playing`},destroy(){f=!0,oe(),M&&M.disconnect(),window.removeEventListener(`resize`,j),i.removeEventListener(`pointerdown`,ce),i.removeEventListener(`pointermove`,z),window.removeEventListener(`pointerup`,B),window.removeEventListener(`pointercancel`,B),window.removeEventListener(`keydown`,V),window.removeEventListener(`keyup`,le),e.innerHTML=``}}}var _t={challenge:{id:`challenge`,label:`Tantangan 4×4`,pairs:8,cols:4,duration:75},relax:{id:`relax`,label:`Santai 4×3`,pairs:6,cols:4,duration:60}};function vt(e){let t=e.slice();for(let e=t.length-1;e>0;e--){let n=Math.floor(Math.random()*(e+1));[t[e],t[n]]=[t[n],t[e]]}return t}function yt({container:e,audio:t,onHudUpdate:n,onRoundEnd:r}){let i=_t.challenge,a=`ready`,o=!1,s=!1,c=[],l=[],u=!1,d=0,f=0,p=0,m=0,h=0,g=i.duration,_=0,v=null,y=new Set;function b(e,t){let n=setTimeout(()=>{y.delete(n),o||e()},t);return y.add(n),n}function x(){v!==null&&(clearInterval(v),v=null);for(let e of y)clearTimeout(e);y.clear()}let S=document.createElement(`div`);S.className=`sf-arc-memory-wrap`;let C=document.createElement(`div`);C.className=`sf-arc-mode-row`;let w=document.createElement(`div`);w.className=`sf-arc-memory-banner`,w.textContent=`Siap mengingat buah tropis?`;let T=document.createElement(`div`);T.className=`sf-arc-memory-grid cols-4`,T.setAttribute(`role`,`grid`),T.setAttribute(`aria-label`,`Papan kartu Memori Buah`),S.appendChild(C),S.appendChild(w),S.appendChild(T),e.innerHTML=``,e.appendChild(S);function E(){C.innerHTML=``;for(let e of Object.values(_t)){let n=document.createElement(`button`);n.type=`button`,n.className=`sf-arc-mode-chip${e.id===i.id?` is-active`:``}`,n.textContent=e.label,n.addEventListener(`click`,()=>{o||(t.unlock(),t.playClick(),i=e,E(),a===`playing`||a===`peeking`?P():(O(),D()))}),C.appendChild(n)}}function D(){n({score:d,hearts:null,maxHearts:0,timeLeft:Math.ceil(g),combo:f>=2?f:0,extraLabel:`Langkah: ${m} · ${h}/${i.pairs}`})}function O(){let e=vt(lt).slice(0,i.pairs);c=vt([...e,...e]).map((e,t)=>({index:t,fruitId:e.id,label:e.label,bg:e.bg,svg:e.svg,flipped:!1,matched:!1,mismatch:!1,el:null})),l=[],u=!1,d=0,f=0,p=0,m=0,h=0,g=i.duration,_=0,s=!1,k()}function k(){T.innerHTML=``,T.className=`sf-arc-memory-grid cols-${i.cols}`,c.forEach((e,t)=>{let n=document.createElement(`button`);n.type=`button`,n.className=`sf-arc-card-tile`,n.dataset.index=String(t),n.setAttribute(`aria-label`,`Kartu ${t+1}, tertutup`),n.innerHTML=`
        <span class="sf-arc-tile-inner">
          <span class="sf-arc-tile-face sf-arc-tile-back">
            <span class="sf-arc-tile-back-emblem">${J(`star`)}</span>
          </span>
          <span class="sf-arc-tile-face sf-arc-tile-front" style="background:${e.bg}">
            ${e.svg}
            <span class="sf-arc-tile-label">${e.label}</span>
          </span>
        </span>
      `,n.addEventListener(`click`,()=>N(t)),e.el=n,T.appendChild(n)}),A()}function A(){c.forEach((e,t)=>{if(!e.el)return;e.el.classList.toggle(`is-flipped`,e.flipped),e.el.classList.toggle(`is-matched`,e.matched),e.el.classList.toggle(`is-mismatch`,e.mismatch),e.el.classList.toggle(`is-focused`,t===_&&a===`playing`),e.el.disabled=e.matched;let n=e.matched?`${e.label}, sudah cocok`:e.flipped?`${e.label}, terbuka`:`tertutup`;e.el.setAttribute(`aria-label`,`Kartu ${t+1}, ${n}`)})}function j(){v!==null&&clearInterval(v),v=setInterval(()=>{o||a!==`playing`||(g=Math.max(0,g-1),D(),g<=0&&M(!1))},1e3)}function M(e){if(s||o)return;if(s=!0,a=`ended`,x(),e){let e=Math.floor(g)*6,n=Math.max(0,(i.pairs*3-m)*12);d+=e+n,t.playVictory()}else t.playGameOver();D();let n=0;e?n=g>=Math.floor(i.duration*.35)?3:2:h>=Math.ceil(i.pairs/2)&&(n=1);let c=e?`Semua ${i.pairs} pasang buah cocok dalam ${m} langkah (sisa ${Math.ceil(g)} dtk, kombo maks x${Math.max(1,p)})!`:`Waktu habis! Berhasil mencocokkan ${h} dari ${i.pairs} pasang buah.`;r({score:d,stars:n,summary:c,won:e})}function N(e){if(o||a!==`playing`||u)return;let n=c[e];if(!n||n.flipped||n.matched||(t.unlock(),_=e,n.flipped=!0,l.push(e),t.playFlip(),A(),l.length<2))return;m+=1;let[r,s]=l,g=c[r],v=c[s];if(g.fruitId===v.fruitId){g.matched=!0,v.matched=!0,l=[],h+=1,f+=1,f>p&&(p=f);let e=80+(f-1)*35;d+=e,t.playMatch(f),w.textContent=f>=2?`Hebat! Kombo x${f} · +${e} poin!`:`Cocok! ${g.label} · +${e} poin`,A(),D(),h>=i.pairs&&(u=!0,M(!0))}else f=0,u=!0,g.mismatch=!0,v.mismatch=!0,w.textContent=`Belum cocok — ingat posisinya ya!`,t.playMismatch(),A(),D(),b(()=>{g.flipped=!1,v.flipped=!1,g.mismatch=!1,v.mismatch=!1,l=[],u=!1,a===`playing`&&(w.textContent=`Temukan pasangan buah yang sama!`),A()},650)}function P(){o||(x(),t.unlock(),t.playStart(),O(),a=`peeking`,u=!0,c.forEach(e=>{e.flipped=!0}),w.textContent=`Intip sekilas! Ingat posisi buahnya...`,A(),D(),b(()=>{a===`peeking`&&(c.forEach(e=>{e.flipped=!1}),u=!1,a=`playing`,w.textContent=`Ayo cari pasangan buah tropis!`,A(),j())},1500))}function F(e){if(a!==`playing`)return;let t=c.length;if(!t)return;let n=i.cols;e.code===`ArrowRight`||e.code===`KeyD`?(e.preventDefault(),_=(_+1)%t,A()):e.code===`ArrowLeft`||e.code===`KeyA`?(e.preventDefault(),_=(_-1+t)%t,A()):e.code===`ArrowDown`||e.code===`KeyS`?(e.preventDefault(),_=(_+n)%t,A()):e.code===`ArrowUp`||e.code===`KeyW`?(e.preventDefault(),_=(_-n+t)%t,A()):(e.code===`Space`||e.code===`Enter`)&&(e.preventDefault(),N(_))}return window.addEventListener(`keydown`,F),E(),O(),D(),{start(){P()},pause(){(a===`playing`||a===`peeking`)&&(a=`paused`,x())},resume(){if(a===`paused`&&!o){if(c.every(e=>e.flipped&&!e.matched))c.forEach(e=>{e.flipped=!1});else if(l.length===2){for(let e of l)c[e]&&!c[e].matched&&(c[e].flipped=!1,c[e].mismatch=!1);l=[]}u=!1,a=`playing`,w.textContent=`Ayo lanjutkan pencarian buah!`,A(),j()}},restart(){P()},isPlaying(){return a===`playing`||a===`peeking`},destroy(){o=!0,x(),window.removeEventListener(`keydown`,F),e.innerHTML=``}}}var bt=3;function xt({container:e,audio:t,onHudUpdate:n,onRoundEnd:r}){let i=document.createElement(`canvas`);i.className=`sf-arc-canvas`,i.setAttribute(`aria-label`,`Arena permainan Lompat Rimba`);let a=document.createElement(`div`);a.className=`sf-arc-touch-bar`,a.innerHTML=`
    <button type="button" class="sf-arc-touch-pad" data-act="drop" aria-label="Turun cepat">⬇ Turun</button>
    <button type="button" class="sf-arc-touch-pad" data-act="jump" aria-label="Lompat">⬆ Lompat!</button>
  `;let o=document.createElement(`div`);o.className=`sf-arc-hint-chip`,o.textContent=`Ketuk / Spasi untuk lompat (2x lompat ganda) · ⬇ turun cepat`,e.innerHTML=``,e.appendChild(i),e.appendChild(o),e.appendChild(a);let s=i.getContext(`2d`),c=a.querySelector(`[data-act="jump"]`),l=a.querySelector(`[data-act="drop"]`),u=800,d=460,f=365,p=1,m=null,h=0,g=!1,_=`ready`,v=!1,y=0,b=0,x=0,S=bt,C=0,w=310,T=0,E=0,D=1.1,O=0,k={x:130,y:0,vy:0,jumpsLeft:2,coyoteTimer:0,jumpBuffer:0,invulnTimer:0,spinAngle:0,runPhase:0,scaleX:1,scaleY:1,mood:`happy`,moodTimer:0,blinkTimer:2.2,isBlinking:!1},A=[],j=[],M=[],N=[];function P(e,t,n){return Math.max(t,Math.min(n,e))}function F(){if(g)return;let t=e.getBoundingClientRect();u=Math.max(300,Math.floor(t.width||800)),d=Math.max(260,Math.floor(t.height||460)),f=Math.floor(d*.78),k.x=P(Math.floor(u*.19),72,165),p=Math.min(2,window.devicePixelRatio||1),i.width=Math.floor(u*p),i.height=Math.floor(d*p),s.setTransform(p,0,0,p,0,0),_!==`playing`&&B()}let I=null;typeof ResizeObserver<`u`&&(I=new ResizeObserver(F),I.observe(e)),window.addEventListener(`resize`,F);function L(){n({score:y,hearts:S,maxHearts:bt,timeLeft:null,combo:0,extraLabel:`🍌 ${C}`})}function ee(){y=0,b=0,x=0,S=bt,C=0,w=310,T=0,E=0,D=1.05,O=0,v=!1,A=[],j=[],M=[],N=[],k.y=0,k.vy=0,k.jumpsLeft=2,k.coyoteTimer=.09,k.jumpBuffer=0,k.invulnTimer=0,k.spinAngle=0,k.scaleX=1,k.scaleY=1,k.mood=`happy`,k.moodTimer=0,L()}function te(e,t,n,r=`#0D8D7F`){N.push({x:e,y:t,text:n,color:r,life:.85,maxLife:.85})}function R(e,t,n=`#FFF6DF`,r=7){for(let i=0;i<r;i++)M.push({x:e+(Math.random()-.5)*14,y:t+(Math.random()-.5)*8,vx:-40-Math.random()*110,vy:-30-Math.random()*90,r:3+Math.random()*4.5,color:n,life:.35+Math.random()*.25,maxLife:.6})}function ne(){_===`playing`&&(t.unlock(),k.jumpBuffer=.12)}function re(){return k.y>=-2||k.coyoteTimer>0?(k.vy=-590,k.jumpsLeft=1,k.coyoteTimer=0,k.jumpBuffer=0,k.scaleX=.82,k.scaleY=1.22,t.playJump(!1),R(k.x,f+12,`#FFF3D4`,8),!0):k.jumpsLeft>0&&(k.vy=-530,k.jumpsLeft=0,k.jumpBuffer=0,k.spinAngle=Math.PI*2,k.scaleX=.85,k.scaleY=1.18,t.playJump(!0),R(k.x,f+k.y+12,`#47D7C5`,10),!0)}function ie(){_===`playing`&&k.y<-10&&(k.vy=Math.max(k.vy,680))}function ae(){let e=Math.min(1,T/9e3),t=Math.random(),n=`log`;t<.36?n=`log`:t<.62?n=`crab`:t<.84?n=`totem`:T>650&&(n=`toucan`);let r=u+60,i;if(i=n===`log`?{kind:n,x:r,y:f-22,w:38,h:42,passed:!1,phase:0}:n===`totem`?{kind:n,x:r,y:f-38,w:34,h:74,passed:!1,phase:0}:n===`crab`?{kind:n,x:r,y:f-16,w:40,h:30,passed:!1,phase:Math.random()*6}:{kind:n,x:r,y:f-96,w:46,h:28,passed:!1,phase:Math.random()*6},A.push(i),Math.random()<.8){let e=Math.random()<.18;if(n===`toucan`)for(let t=-1;t<=1;t++)j.push({x:r+t*34,y:f-24,r:14,golden:e&&t===0,bob:t*.7});else{let t=n===`totem`?128:96;for(let n=-1;n<=1;n++)j.push({x:r+n*38,y:f-t+Math.abs(n)*26,r:14,golden:e&&n===0,bob:n*.8})}}let a=1.25-e*.42;D=Math.max(.76,a+Math.random()*.58)}function oe(){if(v||g)return;v=!0,_=`ended`,le(),L();let e=y>=520?3:y>=260?2:+(y>=100),n=e>=1;e>=2?t.playVictory():t.playGameOver();let i=`Softron berlari sejauh ${Math.floor(T/14)}m dan mengumpulkan ${C} pisang hutan!`;r({score:y,stars:e,summary:i,won:n})}function se(e){E+=e,w=Math.min(540,310+E*5.2),T+=w*e,b=Math.floor(T/18),y=b+x,O>0&&(O=Math.max(0,O-e)),k.invulnTimer>0&&(k.invulnTimer=Math.max(0,k.invulnTimer-e)),k.moodTimer>0&&(k.moodTimer-=e,k.moodTimer<=0&&(k.mood=`happy`)),k.blinkTimer-=e,k.blinkTimer<=0&&(k.isBlinking=!k.isBlinking,k.blinkTimer=k.isBlinking?.12:2.1+Math.random()*2.2),k.scaleX+=(1-k.scaleX)*Math.min(1,e*11),k.scaleY+=(1-k.scaleY)*Math.min(1,e*11),k.spinAngle>0&&(k.spinAngle=Math.max(0,k.spinAngle-e*16));let n=k.y<-1;n?k.coyoteTimer=Math.max(0,k.coyoteTimer-e):(k.coyoteTimer=.095,k.jumpsLeft=2,k.runPhase+=w*.045*e),k.jumpBuffer>0&&(k.jumpBuffer=Math.max(0,k.jumpBuffer-e),re()),k.vy+=1580*e,k.y+=k.vy*e,k.y>=0&&(n&&k.vy>220&&(k.scaleX=1.22,k.scaleY=.8,R(k.x,f+12,`#F4D896`,6)),k.y=0,k.vy=0,k.jumpsLeft=2),D-=e,D<=0&&ae();let r=f+k.y-18;for(let n=A.length-1;n>=0;n--){let i=A[n];i.phase+=e*7;let a=i.kind===`crab`?45:i.kind===`toucan`?75:0;i.x-=(w+a)*e;let o=i.kind===`toucan`?i.y+Math.sin(i.phase)*8:i.y;if(k.invulnTimer<=0){let e=Math.abs(k.x-i.x)<16+i.w*.42,n=Math.abs(r-o)<22+i.h*.42;if(e&&n&&(S=Math.max(0,S-1),k.invulnTimer=1.3,k.mood=`hurt`,k.moodTimer=.7,k.vy=-290,O=.3,t.playHurt(),R(k.x,r,`#FF6F59`,12),te(k.x,r-34,`Aduh! -1 Hati`,`#D94A36`),L(),S<=0)){oe();return}}i.x<-80&&A.splice(n,1)}for(let n=j.length-1;n>=0;n--){let i=j[n];i.x-=w*e,i.bob+=e*5;let a=i.y+Math.sin(i.bob)*4,o=k.x-i.x,s=r-a;if(o*o+s*s<1156){C+=1;let e=i.golden?40:15;x+=e,y=b+x,k.mood=`excited`,k.moodTimer=.32,i.golden?(t.playBonus(),R(i.x,a,`#FFD43B`,12),te(i.x,a-18,`EMAS +${e}!`,`#C97B0C`)):(t.playCatch(Math.min(8,1+C%6)),R(i.x,a,`#FFE066`,7),te(i.x,a-16,`+${e}`,`#0D8D7F`)),j.splice(n,1)}else i.x<-50&&j.splice(n,1)}for(let t=M.length-1;t>=0;t--){let n=M[t];n.x+=n.vx*e,n.y+=n.vy*e,n.vy+=260*e,n.life-=e,n.life<=0&&M.splice(t,1)}for(let t=N.length-1;t>=0;t--){let n=N[t];n.y-=42*e,n.life-=e,n.life<=0&&N.splice(t,1)}L()}function ce(){let e=s.createLinearGradient(0,0,0,f);e.addColorStop(0,`#69D8F5`),e.addColorStop(.65,`#C4F7E6`),e.addColorStop(1,`#FFF1C5`),s.fillStyle=e,s.fillRect(0,0,u,d),s.fillStyle=`rgba(255, 224, 102, 0.32)`,s.beginPath(),s.arc(u-84,62,42,0,Math.PI*2),s.fill(),s.fillStyle=`#FFE066`,s.beginPath(),s.arc(u-84,62,24,0,Math.PI*2),s.fill(),s.fillStyle=`rgba(255, 255, 255, 0.8)`;for(let e=0;e<4;e++){let t=u-((T*.08+e*260)%(u+180)-90),n=48+e%2*34;s.beginPath(),s.arc(t,n,18,0,Math.PI*2),s.arc(t+18,n-6,22,0,Math.PI*2),s.arc(t+38,n,16,0,Math.PI*2),s.fill()}let t=T*.16%340;s.fillStyle=`#47C7B2`;for(let e=-340;e<u+340;e+=340)s.beginPath(),s.arc(e-t+170,f+40,190,Math.PI,0),s.fill();let n=T*.42%240;for(let e=-240;e<u+240;e+=240){let t=e-n+90;s.strokeStyle=`#9D6942`,s.lineWidth=10,s.lineCap=`round`,s.beginPath(),s.moveTo(t,f),s.quadraticCurveTo(t-10,f-58,t+6,f-108),s.stroke(),s.fillStyle=`#33B46F`;for(let e of[-2.4,-1.6,-.6,.25])s.save(),s.translate(t+6,f-108),s.rotate(e),s.beginPath(),s.ellipse(22,0,24,8,0,0,Math.PI*2),s.fill(),s.restore()}s.fillStyle=`#53BE63`,s.fillRect(0,f,u,16),s.fillStyle=`#7CE075`,s.fillRect(0,f,u,6),s.fillStyle=`#E0AE66`,s.fillRect(0,f+14,u,d-f-14);let r=T%68;s.fillStyle=`#C9934C`;for(let e=-68;e<u+68;e+=68)s.beginPath(),s.ellipse(e-r+20,f+34,12,4,0,0,Math.PI*2),s.fill()}function z(e){s.save();let t=e.kind===`toucan`?e.y+Math.sin(e.phase)*8:e.y;if(s.translate(e.x,t),e.kind===`log`)s.fillStyle=`#9B6037`,s.strokeStyle=`#482b20`,s.lineWidth=2.6,s.beginPath(),typeof s.roundRect==`function`?s.roundRect(-e.w/2,-e.h/2,e.w,e.h,10):s.rect(-e.w/2,-e.h/2,e.w,e.h),s.fill(),s.stroke(),s.fillStyle=`#D7A06A`,s.beginPath(),s.ellipse(0,-e.h/2+6,e.w*.42,6,0,0,Math.PI*2),s.fill(),s.stroke(),s.fillStyle=`#49C46D`,s.beginPath(),s.arc(-8,6,6,0,Math.PI*2),s.arc(0,9,5,0,Math.PI*2),s.fill();else if(e.kind===`totem`)s.fillStyle=`#B87E4E`,s.strokeStyle=`#482b20`,s.lineWidth=2.6,s.beginPath(),typeof s.roundRect==`function`?s.roundRect(-e.w/2,-e.h/2,e.w,e.h,9):s.rect(-e.w/2,-e.h/2,e.w,e.h),s.fill(),s.stroke(),s.fillStyle=`#16B5A3`,s.fillRect(-e.w/2+4,-14,e.w-8,10),s.fillStyle=`#FFD15C`,s.beginPath(),s.arc(-6,-22,4,0,Math.PI*2),s.arc(6,-22,4,0,Math.PI*2),s.fill(),s.fillStyle=`#482b20`,s.beginPath(),s.arc(-6,-22,1.8,0,Math.PI*2),s.arc(6,-22,1.8,0,Math.PI*2),s.fill(),s.fillStyle=`#FF6F59`,s.fillRect(-9,8,18,8);else if(e.kind===`crab`){let t=Math.abs(Math.sin(e.phase))*4;s.translate(0,-t),s.fillStyle=`#FF6B57`,s.strokeStyle=`#482b20`,s.lineWidth=2.4,s.beginPath(),s.arc(-18,-6,6,0,Math.PI*2),s.arc(18,-6,6,0,Math.PI*2),s.fill(),s.stroke(),s.beginPath(),s.ellipse(0,2,18,13,0,0,Math.PI*2),s.fill(),s.stroke(),s.fillStyle=`#FFF`,s.beginPath(),s.arc(-6,-10,4.2,0,Math.PI*2),s.arc(6,-10,4.2,0,Math.PI*2),s.fill(),s.stroke(),s.fillStyle=`#482b20`,s.beginPath(),s.arc(-6,-10,2,0,Math.PI*2),s.arc(6,-10,2,0,Math.PI*2),s.fill()}else if(e.kind===`toucan`){let t=Math.sin(e.phase*1.8)*10;s.strokeStyle=`#482b20`,s.lineWidth=2.3,s.fillStyle=`#313742`,s.beginPath(),s.ellipse(4,-6+t*.5,14,7,-.35,0,Math.PI*2),s.fill(),s.stroke(),s.fillStyle=`#3E4654`,s.beginPath(),s.ellipse(2,2,17,11,0,0,Math.PI*2),s.fill(),s.stroke(),s.fillStyle=`#FFD43B`,s.beginPath(),s.ellipse(-7,2,8,8,0,0,Math.PI*2),s.fill(),s.fillStyle=`#FF8C32`,s.beginPath(),s.moveTo(-12,-4),s.quadraticCurveTo(-28,-4,-30,4),s.lineTo(-12,6),s.closePath(),s.fill(),s.stroke(),s.fillStyle=`#482b20`,s.beginPath(),s.arc(-8,-2,2.3,0,Math.PI*2),s.fill()}s.restore()}function B(){if(s.save(),O>0){let e=O*20;s.translate((Math.random()-.5)*e,(Math.random()-.5)*e)}ce();let e=P(1+k.y/220,.35,1);s.fillStyle=`rgba(72, 43, 32, 0.2)`,s.beginPath(),s.ellipse(k.x,f+12,24*e,7*e,0,0,Math.PI*2),s.fill();for(let e of j)dt(s,e.x,e.y+Math.sin(e.bob)*4,e.r,e.golden,Math.sin(e.bob)*.25);for(let e of A)z(e);if(!(k.invulnTimer>0&&Math.floor(k.invulnTimer*14)%2==0)){let e=k.y<-4,t=e?P(k.vy/1900,-.35,.3)+k.spinAngle:.08;ut(s,{x:k.x,y:f+k.y-16,scale:Math.min(.95,Math.max(.76,d/470)),tilt:t,mood:k.mood,withBasket:!1,runPhase:k.runPhase,airborne:e,facing:1,blink:k.isBlinking,scaleX:k.scaleX,scaleY:k.scaleY})}for(let e of M)s.globalAlpha=P(e.life/e.maxLife,0,1),s.fillStyle=e.color,s.beginPath(),s.arc(e.x,e.y,e.r,0,Math.PI*2),s.fill();s.globalAlpha=1,s.textAlign=`center`,s.font=`800 18px 'Baloo 2', system-ui, sans-serif`;for(let e of N)s.globalAlpha=P(e.life/e.maxLife,0,1),s.lineWidth=4,s.strokeStyle=`#FFF9EE`,s.strokeText(e.text,e.x,e.y),s.fillStyle=e.color,s.fillText(e.text,e.x,e.y);s.globalAlpha=1,s.restore()}function V(e){if(g||_!==`playing`)return;h||=e;let t=Math.min(.05,Math.max(0,(e-h)/1e3));h=e,se(t),_===`playing`&&(B(),m=requestAnimationFrame(V))}function le(){m!==null&&(cancelAnimationFrame(m),m=null),h=0}function ue(e){e.preventDefault(),ne()}function de(e){e.preventDefault(),e.stopPropagation(),ne()}function fe(e){e.preventDefault(),e.stopPropagation(),ie()}function pe(e){_===`playing`&&(e.code===`Space`||e.code===`ArrowUp`||e.code===`KeyW`?(e.preventDefault(),e.repeat||ne()):(e.code===`ArrowDown`||e.code===`KeyS`)&&(e.preventDefault(),ie()))}return i.addEventListener(`pointerdown`,ue),c.addEventListener(`pointerdown`,de),l.addEventListener(`pointerdown`,fe),window.addEventListener(`keydown`,pe),F(),ee(),B(),{start(){g||(t.unlock(),t.playStart(),ee(),_=`playing`,h=0,m=requestAnimationFrame(V))},pause(){_===`playing`&&(_=`paused`,le())},resume(){_===`paused`&&!g&&(_=`playing`,h=0,m=requestAnimationFrame(V))},restart(){this.start()},isPlaying(){return _===`playing`},destroy(){g=!0,le(),I&&I.disconnect(),window.removeEventListener(`resize`,F),i.removeEventListener(`pointerdown`,ue),c.removeEventListener(`pointerdown`,de),l.removeEventListener(`pointerdown`,fe),window.removeEventListener(`keydown`,pe),e.innerHTML=``}}}var St=`softron_arcade_records_v1`,Ct={BANANA:`tangkap-pisang`,JUNGLE:`lompat-rimba`,MEMORY:`memori-buah`},wt=[{id:Ct.BANANA,name:`Tangkap Pisang`,subtitle:`Tangkap pisang matang & hindari kelapa jatuh!`,tag:`Refleks Cepat`,accent:`honey`,rules:[`Geser Softron dengan jari, mouse, atau tombol panah kiri/kanan.`,`Tangkap pisang & buah tropis untuk rangkai kombo tinggi.`,`Hindari kelapa keras & buah berduri — kamu punya 3 hati & 60 detik!`]},{id:Ct.JUNGLE,name:`Lompat Rimba`,subtitle:`Lari menyusuri pulau tropis & lompati rintangan!`,tag:`Aksi Lari`,accent:`teal`,rules:[`Ketuk layar, klik, atau tekan Spasi / Panah Atas untuk melompat.`,`Tekan sekali lagi di udara untuk lompat ganda, Panah Bawah untuk turun cepat.`,`Kumpulkan pisang & hindari kayu, karang, kepiting, serta burung hutan!`]},{id:Ct.MEMORY,name:`Memori Buah`,subtitle:`Cocokkan pasangan kartu buah pulau dengan cepat!`,tag:`Asah Ingatan`,accent:`coral`,rules:[`Ingat posisi buah saat intip singkat di awal ronde.`,`Buka dua kartu yang sama — pasangan beruntun memberi bonus kombo!`,`Klik, ketuk, atau pakai tombol panah + Spasi sebelum waktu habis.`]}];function Tt(){return{[Ct.BANANA]:{bestScore:0,plays:0,bestStars:0},[Ct.JUNGLE]:{bestScore:0,plays:0,bestStars:0},[Ct.MEMORY]:{bestScore:0,plays:0,bestStars:0}}}function Et(){let e=Tt();try{if(typeof window>`u`||!window.localStorage)return e;let t=window.localStorage.getItem(St);if(!t)return e;let n=JSON.parse(t);if(!n||typeof n!=`object`)return e;for(let t of Object.values(Ct)){let r=n[t];r&&typeof r==`object`&&(e[t]={bestScore:Number.isFinite(r.bestScore)&&r.bestScore>0?Math.floor(r.bestScore):0,plays:Number.isFinite(r.plays)&&r.plays>0?Math.floor(r.plays):0,bestStars:Number.isFinite(r.bestStars)&&r.bestStars>0?Math.min(3,Math.floor(r.bestStars)):0})}return e}catch{return e}}function Dt(e,t,n=0){let r=Math.max(0,Math.floor(Number(t)||0)),i=Math.max(0,Math.min(3,Math.floor(Number(n)||0))),a=Et(),o=a[e]||{bestScore:0,plays:0,bestStars:0},s=r>0&&r>o.bestScore;a[e]={bestScore:Math.max(o.bestScore,r),plays:o.plays+1,bestStars:Math.max(o.bestStars,i)};try{typeof window<`u`&&window.localStorage&&window.localStorage.setItem(St,JSON.stringify(a))}catch{}return{records:a,record:a[e],isNewRecord:s}}function Ot(e,t,n=0){let r=Math.max(0,Math.floor(Number(t)||0));if(r<=0)return{coins:0,xp:0,score:0};let i=0,a=0;e===Ct.BANANA?(i=Math.min(1,.14+r/520),a=Math.min(1,.18+r/480)):e===Ct.JUNGLE?(i=Math.min(1,.14+r/680),a=Math.min(1,.18+r/620)):e===Ct.MEMORY?(i=Math.min(1,.16+r/950),a=Math.min(1,.2+r/880)):(i=Math.min(1,.15+r/600),a=Math.min(1,.2+r/550));let o=n>=3?.12:n===2?.05:0;return{coins:kt(Math.round((i+o)*30),1,30),xp:kt(Math.round((a+o)*15),1,15),score:r}}function kt(e,t,n){let r=Math.floor(Number(e)||0);return Math.max(t,Math.min(n,r))}var At=`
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
`;function jt(e,t={}){if(!e||typeof e.appendChild!=`function`)return()=>{};let{onExit:n,onReward:r,soundEnabled:i=!0}=t||{},a=pt(i!==!1),o=!1,s=`hub`,c=null,l=`none`,u=null;e.classList.add(`sf-arc-host`),e.innerHTML=``;let d=document.createElement(`style`);d.setAttribute(`data-sf-arc-style`,`true`),d.textContent=At;let f=document.createElement(`div`);f.className=`sf-arc-root`,f.setAttribute(`role`,`region`),f.setAttribute(`aria-label`,`Taman Bermain Softron`);let p=document.createElement(`div`);p.className=`sf-arc-shell`,f.appendChild(p),e.appendChild(d),e.appendChild(f);function m(e){let t=`<span class="sf-arc-stars" aria-hidden="true">`;for(let n=1;n<=3;n++)t+=J(n<=e?`star`:`star-empty`);return t+=`</span>`}function h(e,t){let n=`<span class="sf-arc-hearts" aria-label="${e} dari ${t} hati">`;for(let r=1;r<=t;r++)n+=J(r<=e?`heart`:`heart-empty`);return n+=`</span>`}function g(){let e=a.isEnabled();return`${J(e?`sound-on`:`sound-off`)}<span>${e?`Suara`:`Bisu`}</span>`}function _(){if(c){try{c.destroy()}catch{}c=null}l=`none`}function v(){o||(a.playClick(),_(),typeof n==`function`&&n())}function y(){if(o)return;_(),s=`hub`;let e=Et(),t=Object.values(e).reduce((e,t)=>e+(t.plays||0),0),n=Object.values(e).reduce((e,t)=>e+(t.bestStars||0),0),r=wt.map(t=>{let n=e[t.id]||{bestScore:0,plays:0,bestStars:0},r=t.accent===`teal`?`sf-arc-btn-teal`:t.accent===`coral`?`sf-arc-btn-coral`:`sf-arc-btn-primary`;return`
        <article class="sf-arc-card">
          <div class="sf-arc-card-art-wrap">
            ${ct(t.id)}
            <span class="sf-arc-card-tag">${t.tag}</span>
          </div>
          <div class="sf-arc-card-body">
            <div class="sf-arc-card-head">
              <h2 class="sf-arc-card-title">${t.name}</h2>
              ${m(n.bestStars)}
            </div>
            <p class="sf-arc-card-desc">${t.subtitle}</p>
            <div class="sf-arc-card-record">
              <span>${J(`trophy`)} Rekor: <strong>${n.bestScore}</strong></span>
              <span>Main: ${n.plays}x</span>
            </div>
            <button type="button" class="sf-arc-btn ${r} sf-arc-card-cta" data-launch="${t.id}">
              ${J(`play`)} Mainkan!
            </button>
          </div>
        </article>
      `}).join(``);p.innerHTML=`
      <div class="sf-arc-hub">
        <div class="sf-arc-hub-inner">
          <header class="sf-arc-topbar">
            <div class="sf-arc-brand">
              <button type="button" class="sf-arc-mascot-btn" data-act="boop" aria-label="Sapa Softron">
                ${st(`happy`,58)}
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
                ${J(`home`)} Kembali ke Rumah
              </button>
            </div>
          </header>

          <div class="sf-arc-stats-strip">
            <div class="sf-arc-pill-group">
              <span class="sf-arc-pill sf-arc-pill-honey">${J(`star`)} ${n} / 9 Bintang Pulau</span>
              <span class="sf-arc-pill sf-arc-pill-teal">${J(`trophy`)} ${t} Ronde Selesai</span>
            </div>
            <span>Hadiah per ronde: maks 30 koin & 15 XP</span>
          </div>

          <section class="sf-arc-grid" aria-label="Daftar permainan mini">
            ${r}
          </section>
        </div>
      </div>
    `;let i=p.querySelector(`[data-act="sound"]`),c=p.querySelector(`[data-act="exit"]`),l=p.querySelector(`[data-act="boop"]`);i.addEventListener(`click`,()=>{let e=a.toggle();i.setAttribute(`aria-pressed`,String(e)),i.innerHTML=g()}),c.addEventListener(`click`,v),l.addEventListener(`click`,()=>{a.unlock(),a.playBonus(),l.classList.remove(`is-boing`),l.offsetWidth,l.classList.add(`is-boing`),l.innerHTML=st(`cheer`,58),u&&clearTimeout(u),u=setTimeout(()=>{!o&&s===`hub`&&l.isConnected&&(l.innerHTML=st(`happy`,58))},650)}),p.querySelectorAll(`[data-launch]`).forEach(e=>{e.addEventListener(`click`,()=>{a.unlock(),a.playClick(),b(e.getAttribute(`data-launch`))})})}function b(e){if(o)return;let t=wt.find(t=>t.id===e);if(!t)return;_(),s=`game`,p.innerHTML=`
      <div class="sf-arc-stage">
        <header class="sf-arc-hud">
          <div class="sf-arc-hud-left">
            <button type="button" class="sf-arc-btn sf-arc-btn-sm sf-arc-btn-icon" data-act="back-hub" aria-label="Kembali ke pilih permainan">
              ${J(`back`)}
            </button>
            <span class="sf-arc-hud-game">${t.name}</span>
          </div>
          <div class="sf-arc-hud-center" data-hud-metrics></div>
          <div class="sf-arc-hud-right">
            <button type="button" class="sf-arc-btn sf-arc-btn-sm sf-arc-btn-icon" data-act="sound" aria-label="Atur suara" aria-pressed="${a.isEnabled()}">
              ${J(a.isEnabled()?`sound-on`:`sound-off`)}
            </button>
            <button type="button" class="sf-arc-btn sf-arc-btn-primary sf-arc-btn-sm" data-act="pause" aria-label="Jeda permainan">
              ${J(`pause`)} <span>Jeda</span>
            </button>
          </div>
        </header>
        <main class="sf-arc-playwrap">
          <div data-game-mount style="width:100%;height:100%;position:relative;"></div>
          <div data-overlay-slot></div>
        </main>
      </div>
    `;let n=p.querySelector(`[data-hud-metrics]`),i=p.querySelector(`[data-game-mount]`),u=p.querySelector(`[data-overlay-slot]`),d=p.querySelector(`[data-act="back-hub"]`),f=p.querySelector(`[data-act="sound"]`),g=p.querySelector(`[data-act="pause"]`);function b({score:e=0,hearts:t=null,maxHearts:r=0,timeLeft:i=null,combo:a=0,extraLabel:s=``}){if(o||!n.isConnected)return;let c=[];c.push(`<span class="sf-arc-metric sf-arc-metric-score">Skor: ${Math.floor(e)}</span>`),t!==null&&r>0&&c.push(`<span class="sf-arc-metric">${h(t,r)}</span>`),i!=null&&c.push(`<span class="sf-arc-metric">⏱ ${Math.max(0,Math.ceil(i))}d</span>`),a>=2&&c.push(`<span class="sf-arc-metric sf-arc-metric-combo is-pop">Kombo x${a}</span>`),s&&c.push(`<span class="sf-arc-metric">${s}</span>`),n.innerHTML=c.join(``)}function x(){l=`none`,u.innerHTML=``}function S(){l=`ready`;let e=Et()[t.id]||{bestScore:0},n=t.rules.map(e=>`<li>${e}</li>`).join(``);u.innerHTML=`
        <div class="sf-arc-overlay">
          <div class="sf-arc-modal" role="dialog" aria-modal="true" aria-label="Aturan ${t.name}">
            ${st(`happy`,76)}
            <h2 class="sf-arc-modal-title">${t.name}</h2>
            <p class="sf-arc-modal-sub">Rekor terbaikmu: <strong>${e.bestScore}</strong></p>
            <ol class="sf-arc-rules-list">${n}</ol>
            <div class="sf-arc-modal-actions">
              <button type="button" class="sf-arc-btn sf-arc-btn-primary" data-ov="start">
                ${J(`play`)} Mulai Main!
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
            ${st(`happy`,72)}
            <h2 class="sf-arc-modal-title">Permainan Dijeda</h2>
            <p class="sf-arc-modal-sub">Istirahat sebentar di pulau tropis bersama Softron.</p>
            <div class="sf-arc-modal-actions">
              <button type="button" class="sf-arc-btn sf-arc-btn-primary" data-ov="resume">
                ${J(`play`)} Lanjutkan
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
      `,u.querySelector(`[data-ov="resume"]`).addEventListener(`click`,()=>{a.playClick(),x(),c?.resume()}),u.querySelector(`[data-ov="restart"]`).addEventListener(`click`,()=>{x(),c?.restart()}),u.querySelector(`[data-ov="hub"]`).addEventListener(`click`,()=>{a.playClick(),y()}),u.querySelector(`[data-ov="exit"]`).addEventListener(`click`,v))}function w({score:e,stars:n=0,summary:i=``,won:d=!1}){if(o||s!==`game`)return;let f=Math.max(0,Math.floor(Number(e)||0)),{record:p,isNewRecord:h}=Dt(t.id,f,n),g=Ot(t.id,f,n),_={coins:kt(g.coins,0,30),xp:kt(g.xp,0,15),game:String(t.name),score:f};if(typeof r==`function`)try{r(_)}catch{}l=`result`;let b=n>=2||d?`cheer`:f>0?`happy`:`oops`,S=n>=3?`Luar Biasa!`:d||n>=1?`Ronde Selesai!`:`Ayo Coba Lagi!`;u.innerHTML=`
        <div class="sf-arc-overlay">
          <div class="sf-arc-modal" role="dialog" aria-modal="true" aria-label="Hasil permainan ${t.name}">
            ${st(b,82)}
            <h2 class="sf-arc-modal-title">${S}</h2>
            ${m(n)}
            <div class="sf-arc-result-score">${f}</div>
            ${h?`<span class="sf-arc-record-badge">${J(`trophy`)} REKOR BARU!</span>`:`<span class="sf-arc-modal-sub">Rekor terbaik: ${p.bestScore}</span>`}
            <p class="sf-arc-modal-sub">${i}</p>
            <div class="sf-arc-reward-box" aria-label="Hadiah ronde">
              <div class="sf-arc-reward-item coins">${J(`coin`)} +${_.coins} Koin</div>
              <div class="sf-arc-reward-item xp">${J(`xp`)} +${_.xp} XP</div>
            </div>
            <div class="sf-arc-modal-actions">
              <button type="button" class="sf-arc-btn sf-arc-btn-primary" data-ov="replay">
                ${J(`play`)} Main Lagi
              </button>
              <div class="sf-arc-modal-row">
                <button type="button" class="sf-arc-btn sf-arc-btn-sm" data-ov="hub">Pilih Permainan</button>
                <button type="button" class="sf-arc-btn sf-arc-btn-sm" data-ov="exit">Ke Rumah</button>
              </div>
            </div>
          </div>
        </div>
      `,u.querySelector(`[data-ov="replay"]`).addEventListener(`click`,()=>{x(),c?.restart()}),u.querySelector(`[data-ov="hub"]`).addEventListener(`click`,()=>{a.playClick(),y()}),u.querySelector(`[data-ov="exit"]`).addEventListener(`click`,v)}c=(t.id===Ct.BANANA?gt:t.id===Ct.JUNGLE?xt:yt)({container:i,audio:a,onHudUpdate:b,onRoundEnd:w}),d.addEventListener(`click`,()=>{a.playClick(),y()}),f.addEventListener(`click`,()=>{let e=a.toggle();f.setAttribute(`aria-pressed`,String(e)),f.innerHTML=J(e?`sound-on`:`sound-off`)}),g.addEventListener(`click`,()=>{a.playClick(),l===`paused`?(x(),c?.resume()):l===`none`&&C()}),c._showPause=C,c._resumeFromKey=()=>{x(),c?.resume()},c._startFromKey=()=>{x(),c?.start()},S()}function x(e){if(!o){if(e.code===`Escape`)e.preventDefault(),s===`hub`?v():l===`none`?c?._showPause?.():l===`paused`?(a.playClick(),c?._resumeFromKey?.()):l===`ready`&&(a.playClick(),y());else if(e.code===`KeyP`&&s===`game`)e.preventDefault(),l===`none`?(a.playClick(),c?._showPause?.()):l===`paused`&&(a.playClick(),c?._resumeFromKey?.());else if((e.code===`Enter`||e.code===`Space`)&&s===`game`){if((e.target&&e.target.tagName?e.target.tagName.toUpperCase():``)===`BUTTON`)return;l===`ready`&&(e.preventDefault(),c?._startFromKey?.())}}}function S(){o||document.hidden&&s===`game`&&l===`none`&&c?.isPlaying?.()&&c._showPause?.()}return window.addEventListener(`keydown`,x),document.addEventListener(`visibilitychange`,S),y(),function(){o||(o=!0,u&&=(clearTimeout(u),null),_(),window.removeEventListener(`keydown`,x),document.removeEventListener(`visibilitychange`,S),a.destroy(),f.parentNode===e&&e.removeChild(f),d.parentNode===e&&e.removeChild(d),e.classList.remove(`sf-arc-host`))}}var Y=e=>document.querySelector(e),Mt=h(),{state:X}=Mt,Z=E(),Q={sound:!0,music:!1,reduced:matchMedia(`(prefers-reduced-motion: reduce)`).matches},Nt=`softron.options.v1`;try{let e=JSON.parse(localStorage.getItem(Nt));for(let t in Q)typeof e?.[t]==`boolean`&&(Q[t]=e[t])}catch{}var Pt=Y(`#home`),$=Y(`#panel`),Ft=Y(`#arcade`),It=tt(Y(`#hud`),X),Lt=``,Rt=`shirt`,zt=null,Bt=`idle`,Vt,Ht=Object.create(X,{outfit:{get:()=>zt?{...X.outfit,[Rt]:zt.id}:X.outfit}}),Ut=Ye(Y(`#pet`),Ht,{onAction:en,reducedMotion:()=>Q.reduced});ot($,Y(`#pet`),Ut,e=>en(`eat`,e));function Wt(){document.body.classList.toggle(`reduced`,Q.reduced),Z.setSound(Q.sound),Z.setMusic(Q.music)}Wt(),It(),document.addEventListener(`pointerdown`,()=>Z.unlock(),{passive:!0}),document.addEventListener(`keydown`,()=>Z.unlock());var Gt;function Kt(e,t=1900){let n=$.open?Y(`#panel .notice`):Y(`#toast`);n.textContent=e,n.hidden=!1,clearTimeout(Gt),Gt=setTimeout(()=>{n.hidden=!0},t)}var qt=Y(`#motes`);for(let e=0;e<20;e++){let e=document.createElement(`i`);e.style.cssText=`left:${Math.random()*96}%;top:${12+Math.random()*63}%;animation-delay:-${Math.random()*11}s;animation-duration:${6+Math.random()*6}s`,qt.append(e)}function Jt(e,t=8){if(!Q.reduced)for(let n=0;n<t;n++){let t=document.createElement(`span`),r=Math.random()>.5?1:-1,i=e===`bubble`;t.className=i?`bubble`:``,i||(t.innerHTML=De(e));let a=Math.random();t.style.cssText=`--dx:${r*(40+a*105)}%;left:${50+r*(4+Math.random()*20)}%;top:${(i?60:40)+Math.random()*13}%;width:${3+Math.random()*4}%;animation-delay:${n*(i?59:48)}ms`,Y(`#particles`).append(t),setTimeout(()=>t.remove(),1400+n*65)}}function Yt(){$.close(),Lt=``,zt=null,$.innerHTML=``,document.body.classList.remove(`tray-open`)}function Xt(e=!0){let t=e&&$.querySelector(`.choices`)?.scrollLeft,n=$.querySelector(`:focus`)?.dataset,r=[`care`,`wardrobe`,`food`].includes(Lt);if($.className=r?`tray ${Lt}`:`card ${Lt}`,$.innerHTML=at(Lt,X,Q,Rt,zt)+`<div class="notice" role="status" hidden></div>`,document.body.classList.toggle(`tray-open`,r),$.open||$.showModal(),t&&($.querySelector(`.choices`).scrollLeft=t),n){let[e]=Object.keys(n);e&&$.querySelector(`[data-${e}="${n[e]}"]`)?.focus({preventScroll:!0})}}function Zt(e){Z.cancelVoice(),Z.play(`open`),Y(`#toast`).hidden=!0,zt=null,Rt=`shirt`,Lt=e,Xt(!1),Lt===`photo`&&Qt()}function Qt(){let e=Y(`#picture`),t=e.getContext(`2d`),n=X.sleeping?Y(`.moonlight`):Y(`.room`),r=e.width,i=Math.min(n.naturalWidth,n.naturalHeight);t.drawImage(n,(n.naturalWidth-i)/2,(n.naturalHeight-i)*.65,i,i,0,0,r,r);let a=Y(`#pet`);a.classList.contains(`ready`)?t.drawImage(a,86,-75,908,976):t.drawImage(Y(`.standby`),203,122,700,700)}function $t(e){return It(),e.ok?(e.levelUp&&(Z.play(`reward`),Jt(`coin`,14)),!0):(Z.play(`error`),Kt(e.message),!1)}function en(e,t){X.sleeping&&(e=`wake`),Z.cancelVoice();let n=Mt.act(e,t);$t(n)&&(Lt&&Yt(),Ut.animate(e,t),Z.play({dance:`laugh`,brush:`wash`,toilet:`wash`}[e]??e),e===`pet`&&Jt(`heart`,6),(e===`punch`||e===`jump`||e===`dance`)&&Jt(`star`),(e===`wash`||e===`brush`)&&Jt(`bubble`,23),e===`eat`&&Jt(`heart`,4),[`eat`,`wash`,`toilet`,`brush`,`punch`,`dance`,`wake`].includes(e)&&!n.levelUp&&Kt(n.message),n.levelUp&&Kt(n.message,2600))}function tn(e){Bt=e,Ut.setVoice(e);let t=Y(`#voice`);if(t.hidden=e===`idle`,Y(`#home`).dataset.voice=e,Y(`.talk b`).textContent={idle:`Bicara`,requesting:`Batal`,recording:`Selesai`,playing:`Berhenti`}[e],Y(`#voice span`).textContent={recording:`Aku dengarkan…`,playing:`Giliranku!`,requesting:`Izinkan mikrofon…`}[e]||``,e===`playing`){let e=Mt.act(`talk`);$t(e)&&e.levelUp&&Kt(e.message,2600)}}function nn(){if(Bt===`recording`)return Z.stopVoice();if(Bt!==`idle`)return Z.cancelVoice();Y(`#toast`).hidden=!0,Z.startVoice({onState:tn,onLevel:e=>{Ut.level(e),Y(`#voice`).style.setProperty(`--volume`,e)},onError:e=>Kt(e,4400)})}function rn(){Yt(),Z.cancelVoice(),Z.setMusic(!1),Pt.inert=!0,Ut.pause(!0),Ft.hidden=!1;let e;Vt=jt(Ft,{soundEnabled:Q.sound,onReward(t){e=Mt.act(`game`,t),It()},onExit(){Vt?.(),Vt=void 0,Pt.inert=!1,Ft.hidden=!0,Ut.pause(!1),Z.setMusic(Q.music),e?.ok&&(Kt(e.message),Ut.animate(`reward`),Jt(`coin`),Z.play(`reward`)),Y(`.dock .play`).focus({preventScroll:!0})}})}function an(e){let n=t.find(t=>t.id===e);n&&!X.owned.includes(e)?(zt=n,Z.play(`tap`)):(zt=null,$t(Mt.equip(e)),Z.play(`dress`),Ut.animate(`dress`)),Xt()}function on(e){if(e!==`talk`&&Z.cancelVoice(),!(X.sleeping&&[`sleep`,`food`,`care`,`play`,`talk`,`wardrobe`,`petHelp`].includes(e)&&(en(`wake`),e===`sleep`)))switch(e){case`play`:rn();break;case`talk`:nn();break;case`cancel`:break;case`sleep`:Lt&&Yt(),en(`sleep`);break;case`wash`:case`brush`:case`toilet`:case`dance`:en(e);break;case`petHelp`:Yt(),Kt(`Usap kepala Softron tiga kali!`);break;case`close`:Z.play(`close`),Yt();break;case`undo`:zt=null,Xt();break;case`buy`:zt&&$t(Mt.buy(zt.id))&&(an(zt.id),Z.play(`buy`),Jt(`star`));break;case`claimDaily`:$t(Mt.daily())&&(Yt(),Z.play(`reward`),Jt(`coin`),Kt(`+${X.dailyReward} koin!`));break;case`reset`:try{localStorage.removeItem(`softron_arcade_records_v1`)}catch{}Mt.reset(),Yt(),It(),Ut.animate(`wave`);break;case`savePhoto`:{let e=document.createElement(`a`);e.download=`Softron-`+new Date().toISOString().slice(0,10)+`.png`,e.href=Y(`#picture`).toDataURL(`image/png`),e.click(),Z.play(`tap`);break}default:Zt(e)}}document.addEventListener(`click`,e=>{if(Vt)return;let t=e.target.closest(`button`);if(!t)return;let n=t.dataset;if(n.action)on(n.action);else if(n.eat)en(`eat`,n.eat);else if(n.slot)Rt=n.slot,zt=null,Z.play(`tap`),Xt(!1);else if(n.wear)an(n.wear);else if(n.claim){let e=Mt.claim(n.claim);$t(e)&&(Xt(),Kt(e.message),Z.play(`reward`))}else if(n.switch){Q[n.switch]=!Q[n.switch];try{localStorage.setItem(Nt,JSON.stringify(Q))}catch{}Wt(),Z.play(`tap`),t.setAttribute(`aria-checked`,Q[n.switch])}}),$.addEventListener(`click`,e=>{if(e.target!==$)return;let t=$.getBoundingClientRect();(e.clientX<t.left||e.clientX>t.right||e.clientY<t.top||e.clientY>t.bottom)&&Yt()}),$.addEventListener(`cancel`,e=>{e.preventDefault(),Yt()}),document.addEventListener(`keydown`,e=>{e.key===`Escape`&&Z.cancelVoice()});function sn(){Mt.tick().changed&&(It(),[`quest`,`daily`,`profile`].includes(Lt)&&Xt())}function cn(){if(X.sleeping||Lt||Vt||Bt!==`idle`||document.hidden||!Y(`#toast`).hidden)return;let e={hunger:`Aku lapar. Ada pisang?`,hygiene:`Aku ingin mandi!`,energy:`Aku mengantuk…`,fun:`Ayo main bersama!`},t=Object.keys(e).sort((e,t)=>X[e]-X[t])[0];X[t]<25&&Kt(e[t],3500)}if(setTimeout(cn,4800),setInterval(cn,9e4),setInterval(sn,1800),document.addEventListener(`visibilitychange`,sn),X.persistent||Kt(`Penyimpanan diblokir. Progres hanya tersimpan selama sesi ini.`,5e3),`serviceWorker`in navigator){let e=()=>navigator.serviceWorker.register(`./sw.js`).catch(()=>{});document.readyState===`complete`?e():window.addEventListener(`load`,e,{once:!0})}