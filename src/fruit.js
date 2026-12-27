// Small, glossy illustrations for the pantry and for feeding Softron.
const palette = {
  banana: ['#fffda4', '#ffdf27', '#ffae0e', '#eb7a0c'],
  apple: ['#ffad67', '#ff5443', '#f1203c', '#bd1339'],
  leaf: ['#e5ff76', '#9be234', '#4eb93c', '#218545'],
  rind: ['#adf44c', '#73d833', '#3ec148', '#088653'],
  melon: ['#ffa689', '#ff6762', '#ff394a', '#f7224c'],
  berry: ['#ffad7c', '#ff5351', '#fd243d', '#c5153f'],
  mango: ['#fff782', '#ffdb28', '#ff9921', '#f44222'],
  crust: ['#fff19a', '#ffc151', '#f59724', '#cc5616'],
  crumb: ['#fffde1', '#ffedb2', '#ffda84', '#eba146'],
  cheese: ['#fff783', '#ffda40', '#ffad19', '#fa7817'],
  salami: ['#ff8566', '#f64d2a', '#e2311b', '#b51e19'],
  cream: ['#fff', '#fff5e4', '#ffdfc1', '#eca783'],
  sorbet: ['#fff1ed', '#ffacca', '#ff699e', '#dd4584'],
}

function paint(color) {
  return palette[color] ? `url(#${color})` : color
}
function path(d, color, edge, width = 2.7) {
  return `<path d="${d}" fill="${paint(color)}"${edge ? ` stroke="${edge}" stroke-width="${width}"` : ''}/>`
}
function oval(x, y, rx, ry, color, turn = 0) {
  return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${paint(color)}" transform="rotate(${turn} ${x} ${y})"/>`
}
const line = (d, color, width) => path(d, 'none', color, width)
const tilt = (angle, art) => `<g transform="rotate(${angle} 50 50)">${art}</g>`
const green = '#246832'
const brown = '#944419'
const red = '#a81b35'
const art = {
  banana:
    path('M9 54Q11 50 17 54C35 64 58 48 64 29Q66 23 61 15Q60 12 64 10L70 8Q74 7 75 11L78 22C97 39 86 71 60 83Q34 95 13 68Q5 64 9 54Z', 'banana', brown) +
    path('M76 22C86 52 54 87 20 71C48 97 101 57 76 22Z', '#ffbe10') +
    line('M17 62Q32 74 55 59Q71 48 74 29', '#f4a312', 2.5) +
    line('M25 61Q48 64 62 44', '#fffba3', 4.6) +
    line('M68 20L66 14', '#fffba3', 3) +
    path('M61 13Q63 10 72 8L74 12Q67 12 63 16Z', '#805129', '#743914', 1.7) +
    path('M10 53Q14 52 17 56L13 65Q5 62 10 53Z', '#764223', '#643419', 1.8) +
    oval(65, 69, 2, 1.5, '#bf6017', -25) + oval(70, 64, 1.3, 1.6, '#bf6017'),
  apple:
    path('M49 32C65 17 90 29 89 54C88 71 75 96 57 89Q50 86 44 90C28 96 12 73 11 54C9 31 29 20 49 32Z', 'apple', red) +
    path('M24 76Q36 88 47 83Q53 80 61 83Q70 85 80 73Q69 91 57 87Q51 84 43 87Q33 91 24 76Z', '#f63442') +
    line('M38 35Q49 41 60 34', '#ad2631', 3.6) +
    path('M47 37Q49 21 39 14Q37 11 41 9Q45 7 48 11Q56 21 52 37Z', '#b76a24', '#703516', 2.4) +
    path('M52 25Q53 5 82 9Q77 31 52 25Z', 'leaf', green) +
    line('M54 24Q63 17 73 14', '#528d26', 2) +
    oval(28, 42, 8.6, 4.9, '#fff2cc', -44) + oval(21, 53, 2.8, 3, '#ffd3bb') +
    line('M76 65Q74 71 70 74', '#ff6463', 2.8),
  watermelon: tilt(-9,
    path('M7 53L46 13Q50 9 54 13L93 53Q96 56 94 61C78 101 23 101 6 61Q4 56 7 53Z', 'rind', green) +
    path('M12 66L19 70L24 79Q17 75 12 66ZM32 76L39 78L42 88L36 86ZM57 78L64 77L61 87L55 88ZM80 70L88 65Q85 72 75 78Z', '#158846') +
    path('M7 55L47 13Q50 10 53 13L93 55C78 91 22 91 7 55Z', '#eaff9b') +
    path('M10 52L46 13Q50 9 54 13L90 52C74 82 26 82 10 52Z', 'melon', '#d12d35', 1.8) +
    line('M23 45L46 21', '#ffceac', 3.8) + oval(19, 50, 2, 2, '#ffcfb3') +
    [[34, 50, 32], [50, 57, 0], [66, 50, -32], [51, 36, 0]].map(([x, y, a]) =>
      oval(x, y, 3.2, 5.8, '#472135', a) + oval(x - .6, y - 1.8, 1, 1.5, '#ae7370', a)
    ).join('')),
  strawberry: tilt(12,
    path('M48 23C23 18 8 36 18 58Q29 83 46 91C57 97 76 73 83 55C92 33 72 17 48 23Z', 'berry', red) +
    path('M48 22Q45 13 49 8Q51 5 55 7L57 10Q52 14 53 21Q65 11 75 16L65 22Q77 23 82 34Q72 30 61 31L65 42Q54 41 49 31Q43 41 32 40L37 30L18 33Q22 23 35 22L26 15Q36 12 48 22Z', 'leaf', green, 2.5) +
    line('M29 27L40 25M50 26L58 35M56 23L65 19', '#dbff80', 2.3) +
    [[24, 49, -20], [38, 48, 0], [53, 45, 0], [70, 48, 15], [32, 62, -22], [47, 59, 0], [63, 61, 17], [43, 74, -12], [55, 76, 13]].map(([x, y, a]) =>
      oval(x, y, 2.6, 4, '#ca1735', a) + oval(x, y + .9, 1.8, 2.9, '#ffe686', a)
    ).join('') +
    oval(27, 39, 5.8, 3.3, '#fff4d5', -32) + oval(32, 44, 1.9, 2, '#ffd5b8')),
  mango:
    path('M61 23Q61 14 54 10Q52 8 56 6Q65 8 67 22Z', '#b16a27', '#73371b', 2.2) +
    path('M63 20C87 23 95 50 77 72C65 87 40 97 17 85Q10 81 17 73Q24 64 26 49C27 32 42 16 63 20Z', 'mango', '#b94714') +
    path('M59 86Q77 75 83 56Q71 80 38 85Q49 88 59 86Z', '#ffad19') +
    path('M63 19Q35 -3 9 27Q31 42 63 19Z', 'leaf', green) +
    line('M58 19Q36 18 19 27', '#4b922c', 2.3) +
    line('M35 16Q24 18 18 24', '#e6ff8d', 2.4) +
    oval(42, 39, 9.8, 5.2, '#fffbc3', -47) + oval(34, 51, 2.6, 3.2, '#fff4ae') +
    oval(70, 52, 1.9, 1.8, '#e4661e') + oval(76, 47, 1.2, 1.4, '#e4661e') +
    oval(67, 59, 1.2, 1.3, '#e4661e'),
  bread: tilt(-9,
    path('M17 30Q20 10 54 11C89 10 101 32 84 47L84 78Q84 89 66 89L25 86Z', 'crust', brown) +
    path('M76 39L84 46L84 78Q84 87 72 87Z', '#c65d17') +
    path('M17 47Q3 39 11 25C20 8 62 7 76 23Q89 38 74 48L74 80Q74 89 65 89L24 89Q15 89 15 80Z', 'crust', brown) +
    path('M23 44Q9 36 20 26Q39 12 63 24Q82 35 67 44L67 78Q67 82 62 82H27Q22 82 22 77Z', 'crumb', '#d47721', 2.2) +
    line('M21 34Q27 24 42 24', '#fffde5', 4.6) +
    [[31, 42, 3], [39, 36, 1.8], [52, 47, 3.1], [58, 38, 2], [32, 67, 2.3], [38, 72, 1.8], [58, 69, 3]].map(([x,y,r]) =>
      oval(x, y + 1, r, r, '#fff1b6') + oval(x, y, r, r - .3, '#efb95f')
    ).join('') +
    line('M30 17Q42 14 54 17', '#ffe889', 2.8)),
  pizza: tilt(15,
    path('M14 32Q47 11 85 31L56 89Q50 100 44 89Z', 'crust', brown) +
    path('M14 32Q51 8 86 31L74 52L70 54L70 64Q68 72 63 67L62 63L54 80Q50 88 46 80L33 58L32 65Q29 71 24 65V51Z', 'cheese', '#be5014', 2.4) +
    path('M13 37Q5 35 10 23C20 5 73 4 89 23Q94 30 87 36Q84 39 79 35Q51 21 19 36Q16 38 13 37Z', 'crust', brown) +
    line('M17 25Q26 16 49 16', '#fff29c', 4.6) +
    oval(60, 16.5, 4.2, 1.9, '#ffeca2', 5) +
    [[35, 41, 9], [62, 39, 8.5], [50, 62, 9]].map(([x, y, r]) =>
      oval(x, y + 1, r + 1.5, r + 1, '#ed7d19') + oval(x, y, r + 1, r, '#ad3513') +
      oval(x, y - .6, r - .6, r - 1.2, 'salami') +
      oval(x - 2.5, y - 3, 1.9, 1.4, '#ffb282', -27) + oval(x + 3, y, 1.4, 1.2, '#ff9353')
    ).join('') +
    path('M42 53Q36 45 47 44Q50 50 42 53ZM58 51Q67 47 65 56Q58 57 58 51Z', 'leaf', green, 1.5) +
    line('M28 55V62M45 57L48 56', '#fff49d', 2.8)),
  icecream: tilt(7,
    path('M25 49H75L54 92Q50 98 46 92Z', 'crust', brown) +
    line('M32 61L52 90M46 59L59 77M59 59L63 67M68 61L48 90M54 59L41 77M41 59L37 67', '#c86920', 2.5) +
    line('M33 60L52 87M47 59L58 74M66 61L49 85M53 59L42 74', '#ffdb73', 1.6) +
    path('M25 46Q20 55 26 58Q32 63 37 57Q45 66 55 59Q64 66 69 58Q77 61 79 53Q80 45 72 41Z', 'cream', '#a74b30', 2.5) +
    path('M24 36C27 8 73 9 77 36Q88 48 78 52Q72 54 67 49Q63 49 63 57Q62 64 55 61Q52 60 52 53Q48 48 44 50Q38 56 31 50C20 56 11 44 24 36Z', 'sorbet', '#ac2a51') +
    path('M40 18Q49 13 63 20Q76 27 68 31Q64 34 59 29L58 37Q55 43 50 38Q48 33 46 31L39 34Q35 35 32 31Q29 25 40 18Z', '#9b442c', '#6d2d22', 2) +
    line('M56 17Q55 9 64 5', '#70431d', 2.8) +
    oval(51, 16, 10, 9, red) + oval(51, 16, 8.4, 7.5, 'apple') + oval(48, 13.5, 3.2, 1.8, '#fff3cd', -25) +
    line('M31 36L28 41M70 36L74 41', '#fff1ce', 3.8) +
    line('M37 39L40 42M61 42L64 40', '#079b91', 3.3) +
    line('M48 43L45 45M65 33L63 35', '#fff036', 3.3)),
}

let sequence = 0
export function fruit(id) {
  if (!Object.hasOwn(art, id)) return ''
  const prefix = `food-${++sequence}-`
  const gradients = new Map()
  const drawing = art[id].replace(/url\(#(\w+)\)/g, (_, name) => {
    const key = prefix + name
    if (!gradients.has(name)) {
      const stops = palette[name].map((color, i) =>
        `<stop offset="${[0, 39, 73, 100][i]}%" stop-color="${color}"/>`
      ).join('')
      gradients.set(name, `<radialGradient id="${key}" cx="29%" cy="22%" r="82%">${stops}</radialGradient>`)
    }
    return `url(#${key})`
  })
  return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 100 100" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><defs>${[...gradients.values()].join('')}</defs>${drawing}</svg>`
}
