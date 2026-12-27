// The two wings recede from the front panel. Each bamboo post conceals a fold.
function gradient(id, palette, vertical = false) {
  const stops = palette.split(' ').map((c, i, a) =>
    `<stop offset="${i / (a.length - 1)}" stop-color="#${c}"/>`).join('')
  return `<linearGradient id="sp-${id}" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}">${stops}</linearGradient>`
}

const honey = '8c431d ed9c44 ffd988 f3ac4d e09034 c06b24 763718'
const defs = `
  ${gradient('post', honey)}
  ${gradient('rail', honey, true)}
  ${gradient('rope', '9e461d ffe49b ffd17a d87c2a 8a3d16', true)}
  ${gradient('brass', 'fff6ae ffb84b b0591b fdc363', true)}
  ${gradient('teal', '006664 28b7a5 48cec0 34b6ae 178d91 066d75 064b63', true)}
  ${gradient('edge', '085153 007473 05807d 00635f 005158')}
  ${gradient('paper', 'ffffff f9ffff ddf4fe aed9eb', true)}
  ${gradient('roll', 'aad7e4 e3fbff ffffff', true)}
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
  <filter id="sp-soft" y="-30%" height="170%"><feGaussianBlur stdDeviation="4"/></filter>`

function panel(transform, shade) {
  return `<g transform="${transform}">
    <rect width="248" height="290" fill="url(#sp-teal)"/>
    <rect width="248" height="290" fill="url(#sp-leaves)" opacity=".17"/>
    <rect width="248" height="290" fill="url(#sp-weave)" opacity=".1"/>
    <rect width="248" height="290" fill="url(#sp-edge)" opacity="${shade}"/>
    <path d="M10 10H238V282H10Z" fill="none" stroke="#123c32" stroke-width="15" filter="url(#sp-soft)" opacity=".42"/>
    <rect x="20" y="18" width="208" height="256" rx="4" stroke="#fff0b4" stroke-width="2.7" fill="none" stroke-dasharray="6 6" opacity=".76"/>
    ${[0,290].map(y => `<g transform="translate(0 ${y})">
      <rect x="0" y="-10" width="248" height="20" rx="8" fill="url(#sp-rail)" stroke="#813819" stroke-width="2"/>
      <path d="M12 -6Q58 -8 100 -6M110 -6H161M185 -6H235" fill="none" stroke="#fff4ad" stroke-width="2.5" opacity=".74"/>
      <path d="M12 5Q108 1 221 6M80 -9Q84 -3 80 9M194 -9Q197 -3 194 9" stroke="#84410b" fill="none" opacity=".55" stroke-width="2"/>
    </g>`).join('')}
  </g>`
}

function post(x, y, h) {
  return `<g transform="translate(${x} ${y})">
    <rect x="-13" width="26" height="${h}" rx="8" fill="url(#sp-post)" stroke="#6d2f12" stroke-width="2.8"/>
    <path d="M-7 6V${h-10}" stroke="#ffefa4" stroke-width="3" opacity=".55"/>
    <path d="M5 15Q3 92 6 120T6 ${h-6}" fill="none" stroke="#9c4210" stroke-width="1.7" opacity=".42"/>
    <ellipse rx="13" ry="5.5" cy="3" fill="#ffe597" stroke="#ab551c" stroke-width="2"/>
    <ellipse rx="8.3" ry="3" cy="3.5" fill="#a75521"/>
    ${[h * .34, h * .68].map(cy => `<g transform="translate(0 ${cy})">
      <path d="M-13 -2Q-2 3 13 -2" fill="none" stroke="#924618" stroke-width="7"/>
      <path d="M-13 -4Q-2 1 13 -4" fill="none" stroke="#ffd782" stroke-width="3.7"/>
    </g>`).join('')}
    ${[20,h-32].map(cy => `<g transform="translate(0 ${cy}) rotate(-4)">
      ${[-7,0,7].map(offset => `<rect x="-16" width="32" y="${offset-4}" height="8" rx="4" fill="url(#sp-rope)" stroke="#793b16" stroke-width="1.4"/>`).join('')}
      <path d="M-11 -9L9 11" stroke="#994918" stroke-width="7.7"/>
      <path d="M-11 -10L9 10" stroke="#fad280" stroke-width="4.5"/>
    </g>`).join('')}
  </g>`
}

const plaque = `<g transform="translate(320 168) rotate(-4)">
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
</g>`

export function screenArt() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" width="100%" height="100%" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <defs>${defs}</defs>
    ${panel('matrix(.706 .04 0 .96 21 19)', .19)}
    ${panel('matrix(.706 -.04 0 .96 444 29)', .39)}
    ${panel('translate(196 29)', .07)}
    ${post(21, 6, 323)}${post(619, 6, 323)}
    ${post(196, 8, 344)}${post(444, 8, 344)}
    ${plaque}
  </svg>`
}
