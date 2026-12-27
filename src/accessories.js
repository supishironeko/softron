// Registration is shared with Softron's 1254 px portrait. The extra 150 px above
// the original canvas leaves room for taller hats without moving his eyes.
const stops = palette => palette.split(' ').map((color, i, list) =>
  `<stop offset="${i / (list.length - 1)}" stop-color="#${color}"/>`).join('')
const gradient = (id, palette, x = 0, y = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x}" y2="${y}">${stops(palette)}</linearGradient>`
const radial = (id, palette, cx = .3, cy = .18, r = .8) =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops(palette)}</radialGradient>`
const paint = color => color.startsWith('#') || color === 'none' ? color : `url(#${color})`
const path = (d, color, opacity = 1) =>
  `<path d="${d}" fill="${paint(color)}" opacity="${opacity}"/>`
const line = (d, color, width, opacity = 1, dash = '') =>
  `<path d="${d}" fill="none" stroke="${paint(color)}" stroke-width="${width}" opacity="${opacity}" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`
const oval = (x, y, rx, ry, color, opacity = 1) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${paint(color)}" opacity="${opacity}"/>`
const group = (transform, body) => `<g transform="${transform}">${body}</g>`
const shadow = (shape, opacity = .5, y = 10) =>
  `<g transform="translate(0 ${y})" filter="url(#blur)" opacity="${opacity}">${shape}</g>`
const stitching = (d, color = '#ffefe0') =>
  line(d, '#421318', 4, .34, '7 6') + group('translate(0 -1.5)', line(d, color, 2.1, .7, '7 6'))
const glint = (x, y, scale) => group(`translate(${x} ${y}) scale(${scale})`,
  path('M0 -32 Q1 -1 25 0 Q1 1 0 32 Q-1 1 -25 0 Q-1 -1 0 -32', '#fff'))

const materials = `
  <filter id="blur" x="-30%" y="-70%" width="160%" height="240%">
    <feGaussianBlur stdDeviation="7"/>
  </filter>
  <pattern id="fabric" width="5" height="5" patternUnits="userSpaceOnUse">
    <path d="M0 5L5 0 M-1 1L1 -1 M4 6L6 4" stroke="white" opacity=".65"/>
    <path d="M1 0L5 4 M0 4L1 5" stroke="#260204" opacity=".8"/>
  </pattern>
  ${gradient('gold', 'a84210 ffae13 fff8a9 ffc533 ff9812 ffed81 cc5708', 1, .1)}
  ${gradient('edge', 'ffef7e fff9c7 ffb923 db6107 822702')}
  ${radial('bead', 'fffde6 ffff73 ffb70a eb7200 95320a', .27, .22, .82)}
`

function cap() {
  const dome = 'M256 236C269 23 400 -100 570 -103C762 -107 871 28 881 236Q855 255 807 219Q517 118 300 237Q271 250 256 236Z'
  const bill = 'M271 209C358 116 504 95 659 121C793 144 818 203 769 210C709 220 659 169 485 194C354 212 278 289 234 265C209 251 234 230 271 209Z'
  const patch = 'M522 -51Q529 -68 538 -51L556 -14 601 -7Q614 -4 604 7L572 38 580 79Q581 95 566 88L528 69 489 89Q475 95 478 81L485 37 454 7Q442 -5 458 -8L503 -14Z'
  return [
    radial('red', 'ff9960 ff553a ed2823 c31521 780c24', .22, .25, .78) +
    gradient('brim', 'ff854c ff4c31 f72b1f bb0c20', .3, 1) +
    gradient('binding', 'ff9a62 ff603b c21120 7d091e') +
    gradient('ivory', 'ffffff fffdeb ffecc6 f3ad80', .3, 1),
    group('rotate(-3 568 120)',
      shadow(path('M283 213Q541 101 856 219Q771 251 624 213Q471 182 278 265Z', '#431210'), .46, 7) +
      path(dome, 'red') + path(dome, 'fabric', .15) +
      path('M569 -101Q756 -82 722 179Q795 185 878 236Q844 -98 569 -101', '#630419', .2) +
      line('M265 169C294 5 410 -102 567 -100', '#ffdf91', 6, .8) +
      line('M570 -100C443 -109 351 50 352 172M570 -100C698 -86 740 64 722 152', '#87081f', 5, .5) +
      stitching('M561 -93C438 -90 363 55 362 165M580 -90C688 -72 725 63 711 149', '#ffb79c') +
      line('M567 -88L538 -45M526 70L519 122', '#89111a', 4, .4) +
      path('M541 -94C539 -128 606 -128 606 -94Q571 -102 541 -94', 'red') +
      line('M549 -106Q561 -117 580 -115', '#ffd68d', 3.5, .9) +
      [339, 774].map((x, i) => group(`translate(${x} ${i ? 2 : 15}) rotate(${i ? -28 : 34})`,
        oval(0, 0, 10, 14, '#ff9b72', .65) + oval(0, -2, 10, 13, '#ac1620') + oval(0, -1, 6, 9, '#650a1b'))).join('') +
      shadow(path(patch, '#470214'), .4, 6) +
      line(patch, '#a22014', 12) + line(patch, 'gold', 8) + path(patch, 'ivory') +
      path(patch, 'fabric', .2) + line(patch, '#fff8d4', 4, .9, '2 4') +
      group('translate(0 8)', path(bill, '#790b1b')) +
      line(bill, 'binding', 8) + path(bill, 'brim') + path(bill, 'fabric', .17) +
      line('M241 232C336 154 450 115 578 118', '#ffac68', 5, .87) +
      stitching('M239 249C271 274 369 199 491 182C632 159 714 204 767 197') +
      stitching('M250 239C280 253 368 188 489 171C630 148 715 192 762 185', '#ffae97')
    )
  ]
}

function bucket() {
  const crown = 'M277 156L330 -24C340 -71 449 -99 571 -99C709 -99 800 -78 813 -23L868 160Q589 71 277 156Z'
  const band = 'M280 137L299 70C396 20 728 11 844 69L865 146Q578 77 280 137Z'
  const brim = 'M267 151C333 89 778 74 877 151L939 243Q956 273 919 266C809 246 788 174 573 182C365 183 327 257 218 267Q178 270 203 235Z'
  const seams = 'M219 244C343 224 353 164 575 164C782 160 808 214 919 245'
  const flower = Array.from({ length: 5 }, (_, i) => group(`rotate(${72 * i})`,
    path('M-4 6C-49 -18 -31 -76 0 -58C38 -75 40 -19 -4 6Z', 'petal') +
    line('M-1 -9Q-9 -33 -1 -46', '#fffcc8', 3, .32))).join('')
  return [
    gradient('aqua', '69ffda 36e5c8 1cbfb3 149d9f 016b7e 004465', 1, .14) +
    radial('turquoise', '90ffdf 34e1c9 14b5b1 008595 014a69', .25, .16, .86) +
    gradient('ribbon', 'ffeca0 ffd528 ffac15 ff7724 dc4913', 1, .12) +
    gradient('petal', 'fffab8 ff9e7e fe4b54 cd1744', .14, 1) +
    gradient('palm', 'd3fe54 79c332 208140 086548', .9, .38),
    shadow(path('M255 204Q556 43 901 206Q806 236 724 210Q544 176 401 225Q306 259 255 245Z', '#34111a'), .48, 14) +
    path('M208 257Q280 287 331 234L332 185ZM934 258Q881 286 824 236L839 181Z', '#04546b') +
    path(crown, 'turquoise') + path(crown, 'fabric', .18) +
    line('M326 0Q375 -65 566 -60Q761 -67 817 2M394 -77Q462 -92 539 -90', '#9affde', 5, .64) +
    stitching('M342 -9Q391 -73 566 -70Q749 -75 808 -11M470 -59L454 42M687 -53L702 41', '#bdfff0') +
    line('M329 -13L308 59', '#c7ffe4', 5, .9) +
    path(band, 'ribbon') + path(band, 'fabric', .22) +
    stitching('M303 80C412 28 739 24 841 78') +
    line('M300 93C431 40 724 39 844 91', '#fff1a9', 9) +
    line('M290 111C418 57 724 52 852 108', '#e65c21', 8, .8) +
    line(brim, '#03586b', 9) + path(brim, 'aqua') + path(brim, 'fabric', .23) +
    line('M202 234L270 150C323 113 480 97 569 99', '#bcffdf', 5, .89) +
    line('M209 257C330 243 356 174 575 175C777 169 816 233 929 256', '#77f7de', 4, .58) +
    stitching(seams, '#aaffd6') + group('translate(0 -18)', stitching(seams, '#77ffdd')) +
    group('translate(768 77) rotate(-12)',
      path('M0 0Q52 -117 117 -91Q108 -34 0 0M0 0Q70 -62 133 -7Q73 43 0 0', 'palm') +
      line('M15 -10L100 -78M15 -2L114 -8', '#eeff9b', 3, .62) +
      shadow(oval(0, 0, 57, 51, '#591622'), .48, 12) + flower +
      oval(1, 1, 21, 21, '#af2138', .58) + oval(0, -2, 18, 18, 'bead') + oval(-5, -8, 6, 5, '#fffcca'))
  ]
}

function crown() {
  const points = 'M376 133L321 -51Q393 -9 428 33Q459 58 490 21L574 -115L665 21Q695 58 731 25L821 -52L780 140Q570 69 376 133Z'
  const band = 'M364 102Q579 40 789 102L780 174Q577 113 375 174Z'
  const rim = 'M366 104Q579 36 788 104M374 169Q577 105 780 169'
  const jewel = 'M0 -58L45 -5 0 54 -45 -5Z'
  return [
    gradient('metal', 'ad3705 ffa711 fffabd ffe256 ff9b00 d84d03 ffac0f ffec67 a33803', 1, .3) +
    gradient('gem', 'd6ffff 4efff8 06a1df 1744ad 271876', .2, 1) +
    radial('ruby', 'fff7cf ff5879 f20c48 940327 540422'),
    group('rotate(-6 577 130)',
      shadow(path('M385 124Q589 84 775 146L774 184Q568 135 387 180Z', '#34080d'), .6, 12) +
      line(points, '#8a3006', 11) + line(points, 'edge', 8) + path(points, 'metal') +
      path('M338 -26L398 100 364 108ZM573 -105L635 77 664 33ZM816 -43L737 102 786 107Z', '#a84808', .48) +
      line('M325 -42L370 104M343 -30L432 48Q468 68 496 25L574 -105', '#fff7b8', 7, .92) +
      line('M753 16L815 -39L795 53', '#fffbb1', 5, .78) +
      path(band, 'gold') + line(rim, '#882405', 27) + line(rim, 'edge', 22) +
      group('translate(0 -6)', line(rim, '#fff1a2', 5, .95)) +
      [[323,-51,27],[575,-113,30],[821,-51,27]].map(([x,y,r]) => oval(x,y+2,r+2,r+2,'#ad4615') + oval(x,y,r,r,'bead') + oval(x-9,y-9,8,6,'#fffee7')).join('') +
      [[409,124,13],[470,111,21],[518,104,10],[637,104,10],[685,111,21],[746,124,13]].map(([x,y,r]) =>
        oval(x,y+2,r+4,r+4,'#ad4d0b') + oval(x,y,r+3,r+3,'edge') + oval(x,y,r-2,r-2, r===21?'ruby':'bead')).join('') +
      group('translate(576 59)',
        shadow(path(jewel, '#751406'), .68, 9) +
        line(jewel, '#b44e06', 21) + line(jewel, 'edge', 16) + path(jewel, 'gem') +
        path('M-45 -5L0 -58 -16 -4 0 54Z', '#c4ffff', .61) +
        path('M45 -5L0 -58 18 -5 0 54Z', '#2816be', .54) +
        path('M-45 -5L0 10 45 -5 0 54Z', '#002084', .44) +
        path('M-33 -12L-16 -7 0 -53Z', '#ffffeb', .79)) +
      glint(404, 84, 1.08) + glint(596, 18, .83) + glint(324, -62, .94)
    )
  ]
}

const frames = {
  round: {
    shape: 'M-103 0A103 103 0 1 0 103 0A103 103 0 1 0 -103 0Z',
    color: 'ffc085 93552d 462014 2b1515 96522d 461c12',
    edge: '#331511', tint: '95dded f1f5ff e7a16c', opacity: .15,
    rim: 21, bridge: 'M547 378Q580 352 613 378', arm: 'M235 330Q258 350 341 374',
  },
  star: {
    shape: 'M-13 -108Q0 -132 13 -108L44 -50 107 -41Q135 -37 114 -15L68 24 79 78Q84 108 58 94L0 67 -58 94Q-84 108 -79 78L-68 24 -114 -15Q-135 -37 -107 -41L-44 -50Z',
    color: 'fff09d ffb0ca ff508c f5217f ff79ce b52484',
    edge: '#a21459', tint: '6e48d7 ea62e4 ffb1a7', opacity: .27,
    rim: 21, bridge: 'M558 366Q580 350 602 366', arm: 'M235 325Q269 348 331 361',
  },
  sunny: {
    shape: 'M-113 -59Q-116 -76 -99 -80C-42 -95 52 -90 100 -66Q115 -58 110 -30C101 30 88 72 43 83Q-4 93 -56 79Q-96 64 -105 14Z',
    color: '97b2d0 3f5570 111a2f 161e32 374769 171424',
    edge: '#0c0f20', tint: '090e25 14203a 2a3f62 404978 996985', opacity: .965,
    rim: 24, bridge: 'M548 343Q580 330 612 343', arm: 'M233 315Q283 322 339 337',
  },
}

function glasses(id) {
  const { shape, color, edge, tint, opacity, rim, bridge, arm } = frames[id]
  const sunny = id === 'sunny'
  const star = id === 'star'
  const reflect = (x, right) => group(`translate(${x} 392) scale(${right ? -1 : 1} 1)`,
    `<g clip-path="url(#lens)">` +
      group(`scale(${right ? -1 : 1} 1)`,
        path('M-114 -110H98Q-12 -41 -120 2Z', '#b0ebff', sunny ? .15 : .21) +
        path('M-43 -104H-15L-103 18H-130ZM-4 -106H8L-89 29H-101Z', '#fff', sunny ? .23 : .29) +
        path('M-87 76Q-22 9 115 -5L108 114H-71Z', '#c0a3ff', sunny ? .1 : .04)
      ) +
    '</g>')
  const pair = body => group('translate(445 392)', body) + group('translate(715 392) scale(-1 1)', body)
  const arms = line(arm, edge, 30) + line(arm, 'frame', 24) + group('translate(0 -7)', line(arm, '#ffffff', 3.5, .45))
  const outer = line(shape, edge, rim + 5)
  const metallic = id === 'round' ? 'edge' : 'frame'
  return [
    gradient('frame', color, .07, 1) + gradient('tint', tint, .16, 1) +
    `<clipPath id="lens">${path(shape,'#fff')}</clipPath>`,
    shadow(pair(outer) + line(bridge, '#1b0c16', 22), .54, 13) +
    arms + group('translate(1160 0) scale(-1 1)', arms) +
    line(bridge, edge, 24) + line(bridge, metallic, 18) +
    group('translate(0 -5)', line(bridge, '#fff8de', 3, .77)) +
    pair(path(shape, 'tint', opacity)) + reflect(445, false) + reflect(715, true) +
    pair(group('translate(0 5)', outer) + outer + line(shape, 'frame', rim) +
      group('translate(0 -5)', line(shape, '#fff4e3', 3.2, star ? .51 : .25)) +
      group('translate(0 5)', line(shape, edge, 2.5, .34)) +
      (star ? glint(-45, -52, .83) + glint(66, 88, .48) :
        sunny ? oval(-104,-56,10,6,'edge') + line('M-84 -80Q-20 -91 23 -85', '#f5ffff', 3.5, .7) :
          oval(-101,-19,10,15,'edge') + oval(-102,-21,6,6,'bead') + line('M-90 -58Q-69 -90 -37 -99', '#fff6d8', 3, .61))
    )
  ]
}

const hats = { cap, bucket, crown }
export function accessory(id) {
  const parts = Object.hasOwn(hats, id) ? hats[id]() : Object.hasOwn(frames, id) ? glasses(id) : null
  if (!parts) return ''
  const [defs, body] = parts
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -150 1254 850" width="1254" height="850" stroke-linejoin="round" stroke-linecap="round"><defs>${materials}${defs}</defs>${body}</svg>`
}
