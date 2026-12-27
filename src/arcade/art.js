// Use the same expression and scene sheets as the pet in the treehouse.
export function svgSoftronMascot(mood = 'happy', size = 84) {
  const frame = mood === 'cheer' ? '753 0' : mood === 'oops' ? '753 530' : '41 530';
  return `<svg width="${size}" height="${size * .74}" viewBox="${frame} 693 516" aria-hidden="true">
    <image width="1494" height="1052" href="./faces.webp" />
  </svg>`;
}

export function svgGameBanner(gameId) {
  const offset = { 'tangkap-pisang': 2, 'lompat-rimba': 469, 'memori-buah': 937 }[gameId];
  return `<svg class="sf-arc-card-art" viewBox="0 ${offset} 1122 461" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <image width="1122" height="1402" href="./arcade.webp" />
  </svg>`;
}

export const MEMORY_FRUITS = [
  {
    id: 'pisang',
    label: 'Pisang',
    bg: '#FFF3C4',
    svg: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M14 42 C20 18 44 10 52 22 C41 24 33 34 29 48 C21 51 12 49 14 42 Z" fill="#FFD43B" stroke="#482b20" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M48 16 L54 14" stroke="#6E4427" stroke-width="4" stroke-linecap="round"/>
      <path d="M22 39 C26 28 36 22 44 23" fill="none" stroke="#FFF4B5" stroke-width="3" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: 'nanas',
    label: 'Nanas',
    bg: '#FFE8B6',
    svg: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M24 22 L32 8 L40 22 Z" fill="#2FB373" stroke="#482b20" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M18 24 L26 12 L30 24 Z" fill="#4CD482" stroke="#482b20" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M46 24 L38 12 L34 24 Z" fill="#4CD482" stroke="#482b20" stroke-width="2.5" stroke-linejoin="round"/>
      <ellipse cx="32" cy="40" rx="16" ry="18" fill="#F7B728" stroke="#482b20" stroke-width="3.2"/>
      <path d="M22 32 L42 48 M42 32 L22 48" stroke="#D28612" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: 'semangka',
    label: 'Semangka',
    bg: '#DDF9E4',
    svg: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M10 30 A22 22 0 0 0 54 30 Z" fill="#2FB373" stroke="#482b20" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M15 30 A17 17 0 0 0 49 30 Z" fill="#FF6464"/>
      <circle cx="25" cy="36" r="2.2" fill="#482b20"/>
      <circle cx="32" cy="41" r="2.2" fill="#482b20"/>
      <circle cx="39" cy="36" r="2.2" fill="#482b20"/>
    </svg>`,
  },
  {
    id: 'mangga',
    label: 'Mangga',
    bg: '#FFE5CC',
    svg: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M36 14 C48 16 52 34 42 47 C32 58 17 52 16 38 C15 24 25 13 36 14 Z" fill="#FF9F33" stroke="#482b20" stroke-width="3.2"/>
      <path d="M26 24 C32 19 42 22 42 32" fill="none" stroke="#FFD678" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M35 14 C38 8 46 8 48 14 C43 16 39 16 35 14 Z" fill="#35C47C" stroke="#482b20" stroke-width="2.5"/>
    </svg>`,
  },
  {
    id: 'kelapa',
    label: 'Kelapa',
    bg: '#DAF6F4',
    svg: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="36" r="19" fill="#8C5332" stroke="#482b20" stroke-width="3.2"/>
      <ellipse cx="32" cy="32" rx="14" ry="11" fill="#FFF9EE" stroke="#482b20" stroke-width="2.6"/>
      <ellipse cx="32" cy="32" rx="8" ry="5.5" fill="#B5F0EC"/>
      <path d="M37 29 L46 11" stroke="#FF6F59" stroke-width="4" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: 'naga',
    label: 'Buah Naga',
    bg: '#FFE0EE',
    svg: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <ellipse cx="32" cy="36" rx="17" ry="19" fill="#EC4F89" stroke="#482b20" stroke-width="3.2"/>
      <ellipse cx="32" cy="36" rx="11" ry="13" fill="#FFF9F4"/>
      <circle cx="28" cy="31" r="1.7" fill="#482b20"/>
      <circle cx="35" cy="32" r="1.7" fill="#482b20"/>
      <circle cx="31" cy="38" r="1.7" fill="#482b20"/>
      <circle cx="27" cy="42" r="1.7" fill="#482b20"/>
      <circle cx="36" cy="41" r="1.7" fill="#482b20"/>
      <path d="M24 18 L20 11 L30 16 M40 18 L44 11 L34 16" fill="#47C975" stroke="#482b20" stroke-width="2.2" stroke-linejoin="round"/>
    </svg>`,
  },
  {
    id: 'belimbing',
    label: 'Belimbing',
    bg: '#F4F7C5',
    svg: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <polygon points="32,10 38,24 54,25 42,35 46,51 32,42 18,51 22,35 10,25 26,24" fill="#E5DC3F" stroke="#482b20" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="32" cy="33" r="6" fill="#FFF7A8"/>
      <circle cx="30" cy="32" r="1.4" fill="#6E4427"/>
      <circle cx="34" cy="34" r="1.4" fill="#6E4427"/>
    </svg>`,
  },
  {
    id: 'jambu',
    label: 'Jambu',
    bg: '#DFF7D8',
    svg: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="37" r="17" fill="#6ED16B" stroke="#482b20" stroke-width="3.2"/>
      <circle cx="32" cy="37" r="11" fill="#FF92A5"/>
      <circle cx="29" cy="35" r="1.6" fill="#FFF3C4"/>
      <circle cx="35" cy="35" r="1.6" fill="#FFF3C4"/>
      <circle cx="32" cy="40" r="1.6" fill="#FFF3C4"/>
      <path d="M32 20 C35 12 43 12 45 18 C40 20 36 20 32 20 Z" fill="#2FA664" stroke="#482b20" stroke-width="2.4"/>
    </svg>`,
  },
];

export function svgIcon(name) {
  switch (name) {
    case 'home':
      return `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 11.5 L12 4.5 L20 11.5 V19.5 C20 20.1 19.6 20.5 19 20.5 H14.5 V15 H9.5 V20.5 H5 C4.4 20.5 4 20.1 4 19.5 Z" fill="currentColor"/></svg>`;
    case 'sound-on':
      return `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 9.5 H8 L13.5 5 V19 L8 14.5 H4 Z" fill="currentColor"/><path d="M16.5 8.5 C18.2 10.2 18.2 13.8 16.5 15.5 M19 6 C22 9 22 15 19 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`;
    case 'sound-off':
      return `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 9.5 H8 L13.5 5 V19 L8 14.5 H4 Z" fill="currentColor"/><path d="M16.5 9.5 L21 14 M21 9.5 L16.5 14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`;
    case 'pause':
      return `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="6" y="5" width="4.5" height="14" rx="1.8" fill="currentColor"/><rect x="13.5" y="5" width="4.5" height="14" rx="1.8" fill="currentColor"/></svg>`;
    case 'play':
      return `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M7 5.5 L19 12 L7 18.5 Z" fill="currentColor"/></svg>`;
    case 'back':
      return `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M15 5 L8 12 L15 19" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    case 'coin':
      return `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="#F7BA2A" stroke="#482b20" stroke-width="2"/><circle cx="12" cy="12" r="5.8" fill="#FFE074"/><path d="M12 8.5 V15.5 M9.8 10.5 H14.2" stroke="#B67210" stroke-width="2" stroke-linecap="round"/></svg>`;
    case 'star':
      return `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><polygon points="12,2.5 14.9,8.4 21.4,9.3 16.7,13.9 17.8,20.4 12,17.3 6.2,20.4 7.3,13.9 2.6,9.3 9.1,8.4" fill="#F7BA2A" stroke="#482b20" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
    case 'star-empty':
      return `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><polygon points="12,2.5 14.9,8.4 21.4,9.3 16.7,13.9 17.8,20.4 12,17.3 6.2,20.4 7.3,13.9 2.6,9.3 9.1,8.4" fill="#E8D8BF" stroke="#A68B73" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
    case 'heart':
      return `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 20.5 C12 20.5 4 14.9 4 9.3 C4 6.5 6.2 4.5 8.8 4.5 C10.4 4.5 11.5 5.3 12 6.4 C12.5 5.3 13.6 4.5 15.2 4.5 C17.8 4.5 20 6.5 20 9.3 C20 14.9 12 20.5 12 20.5 Z" fill="#FF5D6C" stroke="#482b20" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
    case 'heart-empty':
      return `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 20.5 C12 20.5 4 14.9 4 9.3 C4 6.5 6.2 4.5 8.8 4.5 C10.4 4.5 11.5 5.3 12 6.4 C12.5 5.3 13.6 4.5 15.2 4.5 C17.8 4.5 20 6.5 20 9.3 C20 14.9 12 20.5 12 20.5 Z" fill="#E9D8C2" stroke="#A68B73" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
    case 'trophy':
      return `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M7 4 H17 V10 C17 13.3 14.8 15.5 12 15.5 C9.2 15.5 7 13.3 7 10 Z" fill="#F7BA2A" stroke="#482b20" stroke-width="1.8"/><path d="M7 6 H4.5 C4.5 9.5 5.8 11 7.5 11 M17 6 H19.5 C19.5 9.5 18.2 11 16.5 11" fill="none" stroke="#482b20" stroke-width="1.8" stroke-linecap="round"/><path d="M12 15.5 V19 M8.5 19.5 H15.5" stroke="#482b20" stroke-width="2" stroke-linecap="round"/></svg>`;
    case 'xp':
      return `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><polygon points="13,2.5 5.5,13 11.5,13 10.5,21.5 18.5,11 12.5,11" fill="#16B5A3" stroke="#482b20" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
    default:
      return '';
  }
}

/**
 * Menggambar Softron langsung di atas Canvas 2D dengan pose & ekspresi dinamis.
 */
export function drawSoftronCanvas(ctx, {
  x,
  y,
  scale = 1,
  tilt = 0,
  mood = 'happy', // 'happy' | 'excited' | 'hurt'
  withBasket = false,
  runPhase = 0,
  airborne = false,
  facing = 1,
  blink = false,
  scaleX = 1,
  scaleY = 1,
}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(facing * scale * scaleX, scale * scaleY);

  // Ekor melingkar ceria
  ctx.save();
  const tailWag = Math.sin(runPhase * 2) * 0.22;
  ctx.rotate(tailWag);
  ctx.strokeStyle = '#8C5332';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-16, 12);
  ctx.bezierCurveTo(-34, 10, -36, -12, -24, -14);
  ctx.stroke();
  ctx.restore();

  // Kaki (animasi lari / lompat)
  const legSwing = airborne ? 0.5 : Math.sin(runPhase) * 0.6;
  ctx.fillStyle = '#8C5332';
  ctx.strokeStyle = '#482b20';
  ctx.lineWidth = 2.4;

  // Kaki belakang
  ctx.save();
  ctx.translate(-8, 22);
  ctx.rotate(-legSwing);
  ctx.beginPath();
  ctx.ellipse(0, 6, 6.5, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Kaki depan
  ctx.save();
  ctx.translate(8, 22);
  ctx.rotate(legSwing);
  ctx.beginPath();
  ctx.ellipse(0, 6, 6.5, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Tubuh
  ctx.fillStyle = '#9B5E3A';
  ctx.beginPath();
  ctx.ellipse(0, 12, 18, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Perut krem
  ctx.fillStyle = '#FFE6C7';
  ctx.beginPath();
  ctx.ellipse(2, 14, 10.5, 9.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Bandana hijau toska khas Softron
  ctx.fillStyle = '#16B5A3';
  ctx.beginPath();
  ctx.moveTo(-16, 2);
  ctx.quadraticCurveTo(0, 11, 16, 2);
  ctx.lineTo(12, 12);
  ctx.quadraticCurveTo(0, 18, -12, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bintang madu kecil di bandana
  ctx.fillStyle = '#F7BA2A';
  ctx.beginPath();
  ctx.arc(0, 11, 3.6, 0, Math.PI * 2);
  ctx.fill();

  // Telinga
  for (const ex of [-22, 22]) {
    ctx.fillStyle = '#9B5E3A';
    ctx.beginPath();
    ctx.arc(ex, -16, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FBD3A8';
    ctx.beginPath();
    ctx.arc(ex, -16, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Kepala
  ctx.fillStyle = '#9B5E3A';
  ctx.beginPath();
  ctx.arc(0, -15, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Jambul & daun tropis
  ctx.fillStyle = '#9B5E3A';
  ctx.beginPath();
  ctx.moveTo(-4, -36);
  ctx.quadraticCurveTo(-2, -46, 5, -39);
  ctx.quadraticCurveTo(10, -44, 10, -35);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#35C47C';
  ctx.beginPath();
  ctx.ellipse(13, -36, 7, 4, -0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Masker wajah krem
  ctx.fillStyle = '#FFE6C7';
  ctx.beginPath();
  ctx.arc(-6, -16, 10, 0, Math.PI * 2);
  ctx.arc(6, -16, 10, 0, Math.PI * 2);
  ctx.ellipse(0, -9, 15, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Pipi merona
  ctx.fillStyle = 'rgba(255, 148, 130, 0.65)';
  ctx.beginPath();
  ctx.ellipse(-11, -9, 4, 2.4, 0, 0, Math.PI * 2);
  ctx.ellipse(11, -9, 4, 2.4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Mata
  ctx.strokeStyle = '#482b20';
  ctx.fillStyle = '#482b20';
  ctx.lineWidth = 2.6;
  if (mood === 'hurt') {
    for (const ex of [-7, 7]) {
      ctx.beginPath();
      ctx.moveTo(ex - 3.5, -19);
      ctx.lineTo(ex + 3.5, -13);
      ctx.moveTo(ex + 3.5, -19);
      ctx.lineTo(ex - 3.5, -13);
      ctx.stroke();
    }
  } else if (blink) {
    for (const ex of [-7, 7]) {
      ctx.beginPath();
      ctx.moveTo(ex - 4, -16);
      ctx.quadraticCurveTo(ex, -13, ex + 4, -16);
      ctx.stroke();
    }
  } else {
    for (const ex of [-7, 7]) {
      ctx.beginPath();
      ctx.arc(ex, -16, 4.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - 1.3, -17.5, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#482b20';
    }
  }

  // Hidung & mulut
  ctx.fillStyle = '#6B3C26';
  ctx.beginPath();
  ctx.ellipse(0, -11, 2.6, 1.7, 0, 0, Math.PI * 2);
  ctx.fill();

  if (mood === 'hurt') {
    ctx.beginPath();
    ctx.arc(0, -5, 3.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (mood === 'excited') {
    ctx.fillStyle = '#E65A5A';
    ctx.beginPath();
    ctx.arc(0, -6.5, 5.5, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-6, -6.5);
    ctx.quadraticCurveTo(0, -1, 6, -6.5);
    ctx.stroke();
  }

  // Keranjang anyaman (untuk Tangkap Pisang)
  if (withBasket) {
    ctx.save();
    ctx.translate(0, 14);
    ctx.fillStyle = '#E49D43';
    ctx.strokeStyle = '#482b20';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-34, -8);
    ctx.lineTo(34, -8);
    ctx.lineTo(25, 16);
    ctx.lineTo(-25, 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Bibir keranjang
    ctx.fillStyle = '#F5BA5B';
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(-37, -13, 74, 9, 4.5);
    } else {
      ctx.rect(-37, -13, 74, 9);
    }
    ctx.fill();
    ctx.stroke();

    // Pola anyaman
    ctx.strokeStyle = '#B66F1D';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-29, 3);
    ctx.lineTo(29, 3);
    ctx.moveTo(-14, -4);
    ctx.lineTo(-11, 15);
    ctx.moveTo(0, -4);
    ctx.lineTo(0, 15);
    ctx.moveTo(14, -4);
    ctx.lineTo(11, 15);
    ctx.stroke();

    // Tangan memegang keranjang
    ctx.fillStyle = '#9B5E3A';
    ctx.strokeStyle = '#482b20';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(-28, -9, 6, 0, Math.PI * 2);
    ctx.arc(28, -9, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Menggambar pisang orisinal di Canvas 2D.
 */
export function drawBananaCanvas(ctx, x, y, radius = 18, golden = false, rotation = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  const s = radius / 18;
  ctx.scale(s, s);

  if (golden) {
    ctx.shadowColor = 'rgba(255, 209, 60, 0.85)';
    ctx.shadowBlur = 12;
  }

  ctx.fillStyle = golden ? '#FFE45E' : '#FFD13B';
  ctx.strokeStyle = '#482b20';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-14, 8);
  ctx.bezierCurveTo(-10, -14, 12, -18, 17, -6);
  ctx.bezierCurveTo(8, -5, 1, 3, -1, 14);
  ctx.bezierCurveTo(-8, 16, -15, 14, -14, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Kilau pisang
  ctx.shadowBlur = 0;
  ctx.strokeStyle = golden ? '#FFFFFF' : '#FFF4B5';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-7, 5);
  ctx.quadraticCurveTo(-2, -6, 9, -8);
  ctx.stroke();

  // Ujung tangkai
  ctx.strokeStyle = '#6E4427';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(15, -8);
  ctx.lineTo(19, -11);
  ctx.stroke();

  ctx.restore();
}
