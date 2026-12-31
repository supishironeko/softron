import { albumContent } from './album.js'
import { voiceStyles } from './audio.js'
import { icon } from './icons.js'
import { foods, clothes, stickerList } from './progress.js'
import { fruit } from './fruit.js'
import { itemArt } from './pet.js'
import { toys } from './toys.js'

export const stats = [
  ['hunger', 'Kenyang', 'food', '#ffb323', 'food'],
  ['fun', 'Senang', 'heart', '#ff5580', 'play'],
  ['hygiene', 'Bersih', 'wash', '#2bbcff', 'care'],
  ['energy', 'Energi', 'bolt', '#83db38', 'sleep'],
]
const draw = name => `<i class="art">${icon(name)}</i>`
const number = value => value.toLocaleString('id-ID')
// Only phones and tablets with a vibration motor get the switch.
const canBuzz = () => 'vibrate' in navigator && matchMedia('(pointer: coarse)').matches
const price = amount => `<span class="price">${draw('coin')} ${number(amount)}</span>`
const actionButton = ([action, label, symbol = action]) =>
  `<button class="act ${action}" data-action="${action}"><span class="orb">${draw(symbol)}</span><b>${label}</b></button>`

export function mountHud(root, state) {
  root.innerHTML = `
    <div class="top">
      <button class="profile" data-action="profile" aria-label="Profil dan cara bermain">
        <span class="level">${draw('star')}<b></b></span>
        <span class="name">Softron</span><span class="xp"><i></i><b></b></span>
      </button>
      <div class="stats">
        ${stats.map(([id, label, symbol, color, cmd]) =>
          `<button data-action="${cmd}" data-meter="${id}" style="--ring:${color}">${draw(symbol)}</button>`).join('')}
      </div>
      <div class="top-right">
        <button data-action="bank" class="bank">${draw('coin')}<span></span><i class="plus" aria-hidden="true">+</i></button>
        <button data-action="settings" aria-label="Pengaturan" class="gear">${draw('settings')}</button>
      </div>
    </div>
    <nav class="side left" aria-label="Hadiah dan misi">
      ${[['daily', 'Hadiah', 'gift'], ['quest', 'Misi'], ['album', 'Album']].map(actionButton).join('')}
    </nav>
    <nav class="side right" aria-label="Kamera dan istirahat">
      ${[['photo', 'Foto', 'camera'], ['sleep', 'Tidur']].map(actionButton).join('')}
    </nav>
    <nav class="dock" aria-label="Aktivitas">
      ${[['food','Makan'], ['play','Main'], ['talk','Bicara','mic'], ['care','Rawat','wash'], ['wardrobe','Baju','shirt']].map(actionButton).join('')}
    </nav>
    <div id="voice" hidden><span></span><div class="waves">${'<i></i>'.repeat(7)}</div><button data-action="cancel" aria-label="Batalkan rekaman">×</button></div>
    <div id="echo" role="group" aria-label="Ulangi dengan suara lain" hidden>${voiceStyles.map(({ id, label }) =>
      `<button data-echo="${id}">${label}</button>`).join('')}</div>
    <div class="sleeping-text" aria-hidden="true"><span>z</span><span>z</span><span>Z</span></div>
  `
  const get = q => root.querySelector(q)
  return () => {
    get('.level b').textContent = state.level
    get('.xp i').style.width = state.xp / state.nextXp * 100 + '%'
    get('.xp b').textContent = `${state.xp} / ${state.nextXp} XP`
    get('.bank span').textContent = number(state.coins)
    get('.bank').setAttribute('aria-label', `${state.coins} koin. Dapatkan koin`)
    for (const [id, label] of stats) {
      const meter = get(`[data-meter="${id}"]`)
      meter.style.setProperty('--value', state[id] + '%')
      meter.title = `${label} ${state[id]}%`
      meter.classList.toggle('low', state[id] < 25)
      meter.setAttribute('aria-label', meter.title)
    }
    get('.daily').classList.toggle('alert', state.dailyReady)
    get('.quest').classList.toggle('alert', state.quests.some(q => !q.claimed && q.progress >= q.goal))
    get('.album').classList.toggle('alert', stickerList(state).some(item => item.done && !item.claimed))
    const sleepBtn = get('.sleep')
    sleepBtn.querySelector('b').textContent = state.sleeping ? 'Bangun' : 'Tidur'
    sleepBtn.classList.toggle('alert', state.sleeping && state.energy === 100)
    sleepBtn.setAttribute('aria-label', state.sleeping
      ? (state.energy === 100 ? 'Bangun, energi sudah penuh' : 'Bangunkan Softron')
      : (state.energy < 25 ? 'Tidur, Softron mengantuk' : 'Tidurkan Softron'))
    document.body.classList.toggle('night', state.sleeping)
  }
}

const titles = { food: 'Pilih makanan', wardrobe: 'Lemari Softron', daily: 'Hadiah harian', quest: 'Misi harian',
  settings: 'Pengaturan', profile: 'Tentang Softron', care: 'Rawat Softron', bank: 'Dapatkan koin',
  help: 'Cara bermain', photo: 'Foto Softron', confirm: 'Mulai dari awal?', album: 'Album stiker', toybox: 'Mau main apa?' }
const tabs = { fur: 'Bulu', shirt: 'Kaus', hat: 'Topi', glasses: 'Kacamata' }
const tip = text => `<p class="tip">${text}</p>`
const go = (cmd, text, type = 'primary') => `<button data-action="${cmd}" class="${type}">${text}</button>`

export function panelContent(view, state, options, tab, preview) {
  const funds = ['food', 'wardrobe', 'bank'].includes(view) ? price(state.coins) : ''
  const header = `<header><h2 id="panel-name">${titles[view]}</h2>${funds}<button data-action="close" class="close" aria-label="Tutup">×</button></header>`
  const content = () => {
    switch (view) {
      case 'food':
        return `<p class="feed-hint">Ketuk makanan atau seret ke mulut Softron.</p>
        <div class="choices food-list">${foods.map(item =>
          `<button class="tile" data-eat="${item.id}" title="+${item.value} kenyang"><i>${fruit(item.id)}</i>${item.label}
          ${item.price ? price(item.price) : '<span class="free">Gratis</span>'}</button>`).join('')}</div>`
      case 'wardrobe':
        return `<div class="tabs">${Object.entries(tabs).map(([id, label]) =>
          `<button data-slot="${id}" aria-pressed="${id === tab}">${label}</button>`).join('')}</div>
          <div class="choices outfits">
          ${clothes.filter(item => item.slot === tab).map(item => {
            const owned = state.owned.includes(item.id)
            const worn = item.id === state.outfit[tab]
            return `<button class="tile" data-wear="${item.id}" aria-pressed="${!!preview ? preview.id === item.id : worn}">
              <i>${itemArt(item.id)}</i>${item.label}
              ${owned ? `<span class="free">${worn ? 'Dipakai' : 'Pakai'}</span>` : price(item.price)}
              </button>`
          }).join('')}
          ${tab === 'fur' ? '' : `<button class="tile remove" data-wear="none-${tab}" aria-pressed="${!preview && !state.outfit[tab]}"><i>×</i>Lepas</button>`}</div>
          ${preview ? `<aside class="purchase">${go('undo','Batal','secondary')}${go('buy', `Beli & pakai ${price(preview.price)}`)}</aside>` : ''}`
      case 'care':
        return `<p class="care-hint" id="care-hint">Ketuk untuk langsung merawat, atau seret sabun &amp; sikat gigi ke Softron.</p>
        <div class="choices care-list">${[['wash', 'Mandi', 'wash', true], ['brush', 'Sikat gigi', 'brush', true], ['toilet', 'Toilet', 'toilet', false], ['dance', 'Joget', 'heart', false]].map(([action, label, symbol, draggable]) =>
          `<button data-action="${action}"${draggable ? ` data-groom="${action}" aria-describedby="care-hint"` : ''} class="tile">${draw(symbol)}${label}</button>`).join('')}</div>`
      case 'toybox':
        return `<div class="choices toy-list">
          <button data-action="arcade" class="tile arcade"><i>${icon('play')}</i>Taman Bermain<span class="free">6 permainan</span></button>
          ${toys.map(({ id, label }) =>
            `<button data-toy="${id}" class="tile"><i><img src="./toys/${id}.webp" alt="" draggable="false"></i>${label}
            <span class="free">${({ ball: 'Sundul & tendang', balloon: 'Tepuk & letuskan', bongo: 'Tabuh bareng' })[id]}</span></button>`).join('')}</div>`
      case 'album':
        return albumContent(state)
      case 'daily':
        return `<div class="present">${draw('gift')}</div>
          <h3>Hari ke-${state.streak + Number(state.dailyReady)}</h3>
          <div class="days">${Array.from({ length: 7 }, (_, i) =>
            `<div class="${state.streak > i ? 'claimed' : state.streak === i && state.dailyReady ? 'now' : ''}">${state.streak > i ? '✓' : icon('coin')}<b>${30 + i * 5}</b></div>`).join('')}</div>
          ${state.dailyReady ? go('claimDaily', `Ambil ${state.dailyReward} koin`) : tip('Hadiahmu sudah diambil. Sampai besok!')}`
      case 'quest':
        return `<div class="mission-list">${state.quests.map(q => `<div>${draw(q.icon)}
            <div><strong>${q.title}</strong><small>${q.progress} / ${q.goal}  ·  ${q.reward} koin + 10 XP</small></div>
            ${q.claimed ? '<span class="done">✓</span>' : q.progress === q.goal
              ? `<button class="primary" data-claim="${q.id}">Ambil</button>`
              : go(({ game: 'arcade', jump: 'jumpHelp' })[q.id] ?? q.action, 'Mulai', 'secondary')}</div>`).join('')}</div>${tip('Misi berganti setiap tengah malam.')}`
      case 'bank':
        return `${tip('Main dan selesaikan misi untuk mengumpulkan koin. Setiap naik level, kamu dapat 50 koin lagi!')}
          <div class="links">${go('daily','Hadiah harian') + go('quest','Misi harian') + go('play','Main')}</div>`
      case 'settings':
        return `<div class="settings-list">${[['sound','Efek suara'], ['music','Musik latar'], ...canBuzz() ? [['haptics','Getaran']] : [], ['reduced','Kurangi gerakan']].map(([key, text]) =>
          `<button data-switch="${key}" role="switch" aria-checked="${options[key]}">${text}<i></i></button>`).join('')}</div>
          <div class="voice-picker"><b id="voice-label">Suara tiruan</b><div class="tabs" role="group" aria-labelledby="voice-label">${voiceStyles.map(({ id, label }) =>
            `<button data-voice-style="${id}" aria-pressed="${id === options.voiceStyle}">${label}</button>`).join('')}</div></div>
          <div class="links">${go('help','Cara bermain','secondary') + go('confirm','Ulang progres','quiet')}</div>
          ${tip(state.persistent ? 'Progres disimpan otomatis di perangkat ini.' : 'Penyimpanan diblokir. Progres hanya berlaku untuk sesi ini.')}`
      case 'profile':
        return `<h3>Level ${state.level} · ${state.xp} / ${state.nextXp} XP</h3>
          <div class="details">${stats.map(([id,label,symbol,color]) => `<div>${draw(symbol)} ${label}<span><i style="width:${state[id]}%;background:${color}"></i></span>${state[id]}%</div>`).join('')}</div>
          ${go('help','Cara bermain')}`
      case 'help':
        return `<ul class="instructions">
          <li><b>Elus</b> kepala Softron atau tahan sebentar. Ketuk salah satu tangan agar dia melambai dengan tangan itu.</li>
          <li><b>Ketuk dua kali</b> di tempat yang sama untuk pukulan kartun. Kepala, perut, tangan, kaki, dan ekornya punya reaksi berbeda.</li>
          <li><b>Lompat</b> dengan menggeser ke atas atau mengetuk kakinya. Ketuk ekornya untuk joget.</li>
          <li><b>Bicara</b> dengan mengetuk mikrofon. Setelah hening atau paling lama 7 detik, Softron menirukan suaramu. Pilih Tupai, Gorila, Robot, atau Gua untuk mengulanginya dengan suara lain. Rekaman terakhir hanya ada di memori perangkat ini dan hilang saat gim ditutup.</li>
          <li><b>Ganti bulu</b> di menu Baju. Bulu cokelat dan hitam gratis, dan kamu bisa mencoba bulu lain sebelum membeli.</li>
          <li><b>Pindah ruang</b> dengan menggeser latar ke samping. Ada dapur, kamar mandi, dan taman. Langit dan cuacanya ikut berubah.</li>
          <li><b>Main bola, balon, dan bongo</b> lewat tombol Main. Lempar bola ke kepalanya dan hitung sundulannya!</li>
          <li><b>Rawat</b> Softron dengan makanan, mandi, sikat gigi, dan tidur. Ketuk Mandi atau Sikat gigi untuk cepat, atau seret sabun dan sikat gigi langsung ke Softron agar berbusa.</li>
          <li><b>Kumpulkan</b> koin dan XP dari Taman Bermain, misi harian, dan 18 stiker di album.</li>
          </ul>${go('close','Ayo main!')}`
      case 'confirm':
        return `${tip('Level, koin, pakaian, misi dan rekor permainan di perangkat ini akan terhapus. Progres yang dihapus tidak bisa dipulihkan.')}
          <div class="links">${go('settings','Batal') + go('reset','Hapus progres','danger')}</div>`
      case 'photo':
        return `<canvas id="picture" width="1080" height="1080"></canvas>${go('savePhoto', 'Simpan foto')}`
    }
  }
  return header + `<section>${content()}</section>`
}
