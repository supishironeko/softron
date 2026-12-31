// Paint the controls at 64 units so the contours stay legible in a small HUD.
const colors = {
  gold: ['#fff57c', '#ffd52c', '#ff9714'],
  honey: ['#ffcd32', '#ff9820', '#ed6513'],
  leaf: ['#d9ff67', '#83da37', '#2caa4a'],
  rose: ['#ffb5dc', '#ff79bc', '#f3488c'],
  red: ['#ff9d86', '#ff535a', '#e62954'],
  grape: ['#d5b3ff', '#a473ff', '#7548d0'],
  blue: ['#b7f9ff', '#63d8ff', '#2789ef'],
  bubble: ['#ffffff', '#b1f5ff', '#63ccff'],
  snow: ['#ffffff', '#f5fbff', '#b7dfff'],
  steel: ['#e5f9ff', '#a3cfef', '#6792ce'],
  teal: ['#9efbc9', '#37dfb6', '#0dab97'],
  wood: ['#ffd387', '#ed9244', '#c35928'],
  lens: ['#7954ca', '#323a98', '#152459'],
}

const fill = color => colors[color] ? `url(#${color})` : color
const paint = (color, edge, width = 2.8) =>
  `fill="${fill(color)}"${edge ? ` stroke="${edge}" stroke-width="${width}"` : ''}`
const path = (d, ...style) => `<path d="${d}" ${paint(...style)}/>`
const line = (d, color, width) => path(d, 'none', color, width)
const dot = (cx, cy, r, ...style) => `<circle cx="${cx}" cy="${cy}" r="${r}" ${paint(...style)}/>`
const box = (x, y, width, height, radius, ...style) =>
  `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" ${paint(...style)}/>`
const tilt = (angle, art, x = 0, y = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${angle} 32 32)">${art}</g>`
const sparkle = (x, y, size, color = '#fff') =>
  `<path transform="translate(${x} ${y}) scale(${size})" fill="${color}" d="M0 -1 Q.12 -.13 1 0 Q.12 .13 0 1 Q-.12 .13 -1 0 Q-.12 -.13 0 -1Z"/>`
const bubble = (x, y, r) =>
  dot(x, y, r, 'bubble', '#2975b4', 2.1) + dot(x - r * .28, y - r * .36, r * .31, '#fff')

const brown = '#8b451c'
const plum = '#492863'
const navy = '#21416b'
const wine = '#a12745'
const starShape = 'M27.4 7.9Q32 -1.3 36.6 7.9L43 20 56.3 22Q66 23.5 59 30.8L49 40.5 51.3 54Q52.6 63 44 58.8L32 52.5 20 58.8Q11.4 63 12.7 54L15 40.5 5 30.8Q-2 23.5 7.7 22L21 20Z'
const art = {
  food:
    path('M43 18C34 23 23 18 22 6 34 3 42 6 43 18Z', 'leaf', '#356732', 2.6) +
    line('M30 11Q39 13 43 19', '#459635', 2.5) +
    path('M6 36Q7 33 11 35C24 42 43 30 42 19L39 14Q38 11 42 10L46 9Q49 9 49 13L50 18C66 38 49 61 27 57Q12 55 6 42Z', 'gold', brown) +
    path('M7.8 39C16 51 44 54 55 30 57 51 24 69 7.8 39', '#ff9d14') +
    line('M15 42C32 48 49 33 48 22', '#fff9a0', 3) +
    line('M23 50Q38 54 49 41', '#e17b1a', 2) +
    path('M5.8 34.3Q10 31.7 11.8 36L8.6 42Q4.3 42 5.8 34.3M39 14L49 11Q49 7 41 10Z', '#713c21') +
    dot(17, 50, 1.4, '#b85e22') + dot(21, 53, .95, '#b85e22'),

  wash:
    bubble(22, 19, 7.5) + bubble(39, 13, 9.5) + bubble(54, 21, 4.8) +
    tilt(-13,
      box(6, 23, 50, 31, 12, 'rose', '#942951') +
      path('M8 38Q11 45 21 45H41Q53 45 54 34V41Q54 52 43 52H18Q8 52 8 41Z', '#e94287') +
      box(10, 25.5, 42, 17, 8.5, '#ffb1d5') +
      line('M15 33Q16 29 22 29H32', '#fff1f6', 3.5) +
      line('M30 38H39Q44 38 45 34', '#f67fb9', 2.6)
    ) +
    bubble(11, 25, 5) + bubble(51, 47.5, 8.5) + bubble(40, 55, 5) + sparkle(29, 38, 5),

  play: tilt(-9,
    path('M6 31Q10 10 23 15L28 17H36L41 15Q54 10 58 31L61 45C63 57 52 60 45 52L39 45H25L19 52C12 60 1 57 3 45Z', '#7146bf', plum) +
    path('M4.6 41Q8.6 15 18 15.5Q21 15 27 18H37Q43 14.8 47 15.6Q56 17 59.5 41Q60 53 50 49L40 40H24L14 49Q4 53 4.6 41', 'grape') +
    line('M10.5 30Q13 17 21 19.5M29 21H36', '#ead5ff', 2.8) +
    line('M10 51Q14 52 22 43M54 51Q50 52 42 43', '#542f95', 2.4) +
    path('M16 24H22V29H27V35H22V40H16V35H11V29H16Z', '#453280', '#372155', 2) +
    line('M14 31H18V26', '#9682d5', 1.8) +
    dot(50, 30, 4.4, 'red', plum, 2) + dot(48.8, 28.8, 1.3, '#fff8e8') +
    dot(40, 35, 4.4, 'gold', plum, 2) + dot(38.8, 33.8, 1.3, '#fffde0') +
    dot(41.5, 24, 3, 'teal', plum, 1.8),
    -2.5, -4
  ),

  shirt: tilt(8,
    path('M23 7Q32 11 41 7L51 11 61 24Q63 27 59 30L52 34Q50 35 47 32L48 52Q48 56 44 56Q32 59 20 56Q16 56 16 52L17 32Q14 35 12 34L5 30Q1 27 3 24L13 11Z', 'red', wine) +
    path('M17 22L21 39Q22 47 29 48Q41 51 46 47L46 54Q32 57 18 54Z', '#e4254b') +
    path('M21.5 8Q32 12 42.5 8C41 21 23 21 21.5 8', '#ffebe0', wine, 2.3) +
    path('M25 9Q32 11 39 9Q33 19 25 9', '#bd344b') +
    line('M9 28L16 18M18 15L19 14', '#ffcead', 3.2) +
    line('M6 23L15 29M49 29L58 23M20 52Q32 54 44 52', '#ffb695', 2.5) +
    path('M32 23L35 29 42 30 37 35 38 42 32 39 26 42 27 35 22 30 29 29Z', 'gold', '#b84036', 1.8),
    -.75, 0
  ),

  sleep:
    path('M32 6Q36 6 33 10C19 27 35 46 54 39Q60 36 58 42C48 66 12 65 6 39 2 21 15 6 32 6Z', 'gold', brown) +
    path('M7 36C14 54 37 60 55 42 43 66 11 60 7 36', '#ff9316') +
    line('M11 31Q12 17 25 12', '#fffacc', 3.5) +
    line('M15.5 36Q19 41 24.5 36M17 37L15 40', brown, 2.6) +
    line('M25 45Q28.5 48 32 45', brown, 2.4) +
    path('M46 6L49 13 57 14 51 20 52.5 28 45.5 24 38 28 39.5 20 34 14 42 13Z', 'gold', brown, 2.3) +
    sparkle(56, 32, 5, '#ffae17') + sparkle(45, 16, 4),

  mic:
    box(28.5, 43, 7, 15, 3, 'steel', navy, 3) +
    box(18, 54, 28, 6.6, 3.3, 'snow', navy, 3) +
    line('M11.5 29V31A20.5 20.5 0 0 0 52.5 31V29', navy, 10) +
    line('M11.5 29V31A20.5 20.5 0 0 0 52.5 31V29', '#ecfcff', 4.4) +
    box(18.5, 3.5, 27, 39, 13.5, 'snow', navy, 3.2) +
    path('M20.5 30Q34 42 43.5 24V29A11.5 11.5 0 0 1 20.5 30', '#94caec') +
    line('M20 17H26M20 24H26M38 17H44M38 24H44', navy, 2.7) +
    line('M24 12Q27 7 33 7', '#fff', 3) + dot(32, 33, 2.7, '#298dcb'),

  heart:
    path('M32 57C18 49 4 37 4 24 4 8 22 2 32 16 42 2 60 8 60 24 60 37 46 49 32 57Z', 'red', '#8c2542', 3.1) +
    path('M6 26C14 45 43 49 58 24 58 37 39 51 32 55 16 45 7 35 6 26', '#dd2353') +
    line('M10.5 24Q11.5 16 19.5 15M39.5 17Q43 14 47 15', '#ffdfce', 4) +
    dot(11.8, 30, 1.9, '#ffb998'),

  bolt: tilt(5,
    path('M28 5Q30 3 34 3H48Q54 3 50 9L38 24H51Q57 24 53 29L23 59Q18 63 20 56L26 37H12Q6 37 10 31Z', 'gold', brown, 3) +
    path('M51 27L22 57 30 35H12L34 31 27 46Z', '#ff961b') +
    line('M17 29L31 9H41', '#fff8ba', 3.8)
  ),

  coin:
    dot(32, 32, 28, 'honey', brown, 3) +
    dot(32, 30, 25.5, 'gold') +
    dot(32, 31, 20, 'gold', '#de7d17', 2.6) +
    line('M10.5 25A23 23 0 0 1 24 9M29 8L32 8', '#fffbc5', 3.4) +
    line('M17 43Q29 57 45 45', '#ffed73', 2.2) +
    path('M32 15L36.7 25 48 26.5 39.7 34.5 42 46 32 40.5 22 46 24.3 34.5 16 26.5 27.3 25Z', 'honey', '#bc6017', 1.9) +
    line('M22 28L28 27 32 20', '#fff0a2', 2.2) + sparkle(52, 14, 6),

  star:
    path(starShape, 'gold', brown, 2.8) +
    path('M4 26L18 36 15 56 32 47 49 56 46 36 60 26 47.5 40 49.5 55Q50 60 45 57L32 50.5 19 57Q14 60 14.5 55L16.5 40Z', '#ff9517') +
    line('M9 25.5L23 23 30 10', '#fffac2', 3.4) +
    line('M43 23L51 24.5', '#fff297', 2.5),

  gift:
    path('M32 21C14 25 4 9 15 5Q24 1 32 17Q40 1 49 5C60 9 50 25 32 21Z', 'gold', brown, 2.5) +
    path('M28 17Q14 6 17 13Q18 16 28 17M36 17Q50 6 47 13Q46 16 36 17', '#df6c17') +
    dot(32, 17.5, 6, 'gold', brown, 2.4) +
    box(9, 23, 46, 36, 6, 'red', wine) +
    path('M10.5 30H53.5V37H10.5Z', '#cb2350') +
    box(26, 29, 12, 29.5, 1.5, 'gold', '#ab4325', 2.2) +
    box(5, 19, 54, 14, 4, 'red', wine) +
    box(25, 19, 14, 14, 1.5, 'gold', '#ab4325', 2.2) +
    line('M10 25Q10 23 13 23H20M15 40V48M29 23H35', '#ffe5b8', 2.8) +
    line('M31 38V52', '#ffec78', 2.4) + sparkle(47, 45, 5, '#ffb594'),

  quest: tilt(8,
    box(10, 8, 44, 51, 7, 'wood', brown) +
    box(15, 13, 34, 40, 3.8, '#fff7dc', '#c46b2f', 1.9) +
    path('M22 17Q19 17 19 14V11Q19 8 25 8Q26 2.5 32 2.5Q38 2.5 39 8Q45 8 45 11V14Q45 17 42 17Z', 'steel', navy, 2.4) +
    dot(32, 8.5, 2.1, '#3f6286') + line('M24 13H36', '#e2faff', 2.2) +
    line('M20 26L23 29 28 22M20 35L23 38 28 31', '#1ca172', 3.5) +
    line('M33 26H43M33 35H43M33 45H40', '#dc9f6e', 3) +
    dot(23.5, 45.5, 2.8, '#ff9c3b')
  ),

  album: tilt(-7,
    box(12, 9, 45, 50, 6, '#fff7dc', '#c46b2f', 2) +
    box(8, 5, 45, 51, 7, 'teal', '#0b5c5c') +
    path('M15 5H18V56H15Q8 56 8 49V12Q8 5 15 5Z', '#0a8478') +
    line('M23 11H46', '#c8ffe9', 2.6) +
    `<g transform="translate(20 17) scale(.44)">${path(starShape, 'gold', brown, 5)}</g>` +
    line('M27 50H42', '#c8ffe9', 2.6) + dot(12.7, 17, 1.8, '#c8ffe9') + dot(12.7, 44, 1.8, '#c8ffe9')
  ),

  camera: tilt(-6,
    box(10, 12, 11, 9, 3, 'red', navy, 2.5) +
    path('M23 20L26 12Q27 9 30 9H41Q44 9 45 12L48 20Z', 'steel', navy) +
    box(4, 17, 56, 37, 8, 'blue', navy) +
    path('M5.5 38Q13 47 33 47T58.5 38V46Q58.5 52.5 52 52.5H12Q5.5 52.5 5.5 46Z', '#3b8de0') +
    line('M9 27Q9 22 14 22H22', '#ecfcff', 3) +
    dot(33, 36, 16, 'snow', navy, 2.6) + dot(33, 36, 11.5, 'lens', navy, 2) +
    dot(33, 36, 5.5, '#15224e') + dot(29.5, 31.5, 3.5, '#c3faff') +
    dot(37.5, 40.5, 2, '#70b2ff') + dot(52.5, 24.5, 3.1, '#fff597', navy, 1.8)
  ),

  shop:
    path('M13 17H51L58 52Q59 58 52 58H12Q5 58 6 52Z', 'honey', brown) +
    path('M48 19H50L56.5 52Q57 56.5 52 56.5H46Z', '#df5526') +
    line('M13 40L16 22H21', '#ffed9d', 3.4) +
    dot(21.5, 24, 4, '#b34f1c') + dot(42.5, 24, 4, '#b34f1c') +
    line('M21.5 24V15A10.5 10.5 0 0 1 42.5 15V24', brown, 7) +
    line('M21.5 24V15A10.5 10.5 0 0 1 42.5 15V24', '#fff1b3', 2.6) +
    path('M32 27L36 35 45 36 38.5 42 40 51 32 47 24 51 25.5 42 19 36 28 35Z', '#fff3c2', '#cf5816', 2.1),

  settings:
    path('M28 4H36Q38 4 39 11L43 13Q49 9 51 11L55 16Q57 18 52 23L54 27Q61 28 61 30V36Q61 38 54 39L52 43Q56 49 54 51L49 55Q47 57 42 52L38 54Q37 61 35 61H29Q27 61 26 54L22 52Q17 57 15 55L10 51Q8 49 12 43L10 39Q3 38 3 36V30Q3 28 10 27L12 23Q7 18 9 16L13 11Q15 9 21 13L25 11Q26 4 28 4Z', 'steel', navy, 2.7) +
    dot(32, 32, 17.7, '#84b5df') + dot(32, 31, 16.3, 'snow') +
    dot(32, 32, 11.7, '#42669d', navy, 2.5) + dot(32, 34.5, 8.3, '#638bc0') +
    line('M15 22Q17 18 20 17M29 9H34M24 20Q27 17 32 17', '#fff', 2.9),

  toilet:
    box(40, 8, 17, 32, 5, 'snow', navy) +
    box(38, 6, 21, 7, 3, 'steel', navy, 2.5) +
    line('M45 19H49', '#3974a9', 2.8) +
    path('M9 31Q9 45 24 48L21 54Q19 59 25 59H49Q54 59 52 54L49 40Q57 38 57 30Z', 'snow', navy) +
    path('M16 40Q31 47 43 38Q41 46 34 48L32 55H23L26 47Q20 45 16 40', '#8ac7ed') +
    box(5, 24, 44, 11, 5.5, 'snow', navy) +
    line('M12 29H39', '#51b1e4', 3.5) + sparkle(24, 13, 8, '#38b8ec') + sparkle(13, 18, 4, '#38b8ec'),

  brush: tilt(41,
    box(27, 2, 8, 43, 4, 'teal', navy) +
    box(24, 32, 14, 32, 7, 'teal', navy) +
    line('M29 39V54', '#d4fff7', 3.2) +
    path('M31 3V23H19Q15 22 17 18Q14 16 17 13Q14 10 17 8Q14 5 19 3Z', 'snow', navy, 2.5) +
    line('M17 8H24M17 13H22M17 18H24', '#6eaad0', 1.8) +
    path('M16 22Q9 21 11 15Q5 12 13 7Q13 3 18 2L18 21Z', 'blue', '#23639d', 2.2) +
    bubble(46, 20, 5) + bubble(42, 8, 3.5),
    -1, 4
  ),
}

let sequence = 0
export function icon(name) {
  if (!Object.hasOwn(art, name)) return ''
  // A second instance must still work after the first button is removed or hidden.
  const prefix = `sof-icon-${++sequence}-`
  const gradients = new Map()
  const body = art[name].replace(/url\(#(\w+)\)/g, (_, key) => {
    const id = prefix + key
    if (!gradients.has(key)) {
      const [top, middle, bottom] = colors[key]
      gradients.set(key, `<linearGradient id="${id}" x1=".3" y1="0" x2=".5" y2="1">
        <stop stop-color="${top}"/><stop offset=".48" stop-color="${middle}"/><stop offset="1" stop-color="${bottom}"/>
      </linearGradient>`)
    }
    return `url(#${id})`
  })
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round"><defs>${[...gradients.values()].join('')}</defs>${body}</svg>`
}
