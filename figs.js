// Ilustrações esquemáticas próprias do app (SVG). Didáticas, fora de escala.
const C = { skin: '#f2d3bd', skinLine: '#b98b6e', vein: '#2f6db5', art: '#c8373a', bone: '#e9e4d8', boneLine: '#9a917c', ink: '#1d2b33', acc: '#11808f', muscle: '#d98f7e', gel: '#cfe8ee' };
const wrap = (vb, body) => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system,Segoe UI,Roboto,sans-serif" font-size="12">${body}</svg>`;
const label = (x, y, t, anchor = 'start', color = C.ink) => `<text x="${x}" y="${y}" fill="${color}" text-anchor="${anchor}" font-weight="600">${t}</text>`;

export const FIGS = {
  // ---------- IOT ----------
  iotPosicao: wrap('0 0 520 220', `
    <rect x="0" y="170" width="520" height="14" rx="4" fill="#dfe7ea"/>
    <rect x="40" y="150" width="120" height="20" rx="6" fill="#bcd3da"/>${label(100, 200, 'coxim occipital (5–10 cm)', 'middle')}
    <path d="M150 150 C150 110 175 80 215 80 C255 80 280 100 288 120 L300 128 L292 136 L296 146 C290 152 280 154 270 152 L250 150 C235 160 200 162 175 155 Z" fill="${C.skin}" stroke="${C.skinLine}" stroke-width="2"/>
    <circle cx="205" cy="112" r="6" fill="${C.skinLine}"/>${label(198, 100, 'meato', 'end')}
    <path d="M250 152 C270 160 300 168 330 168 L500 168 L500 150 L340 150 C320 148 300 146 285 150" fill="${C.skin}" stroke="${C.skinLine}" stroke-width="2"/>
    <circle cx="330" cy="160" r="5" fill="${C.skinLine}"/>${label(336, 145, 'fúrcula esternal')}
    <line x1="205" y1="112" x2="330" y2="112" stroke="${C.acc}" stroke-width="2.5" stroke-dasharray="7 5"/>
    ${label(268, 106, 'mesma altura', 'middle', C.acc)}
    <path d="M300 128 l40 -30" stroke="${C.ink}" stroke-width="1.5" marker-end="url(#a)"/>${label(344, 96, 'face paralela ao teto')}
    <defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 10 5 0 10z" fill="${C.ink}"/></marker></defs>`),

  iotLaringe: wrap('0 0 540 260', `
    <ellipse cx="210" cy="135" rx="175" ry="115" fill="#7d2f37"/>
    <path d="M120 70 Q210 10 300 70 Q260 62 210 64 Q160 62 120 70 Z" fill="#e48d8f" stroke="#b55" stroke-width="2"/>
    ${label(210, 50, 'epiglote', 'middle', '#fff')}
    <path d="M210 92 L150 200 Q210 222 270 200 Z" fill="#2a0f14"/>
    <path d="M210 92 L158 198" stroke="#f4f1ea" stroke-width="9" stroke-linecap="round"/>
    <path d="M210 92 L262 198" stroke="#f4f1ea" stroke-width="9" stroke-linecap="round"/>
    <path d="M200 92 L120 200" stroke="#f0a9ab" stroke-width="8" stroke-linecap="round" opacity=".8"/>
    <path d="M220 92 L300 200" stroke="#f0a9ab" stroke-width="8" stroke-linecap="round" opacity=".8"/>
    <circle cx="160" cy="214" r="13" fill="#e48d8f"/><circle cx="260" cy="214" r="13" fill="#e48d8f"/>
    <path d="M70 120 Q60 180 120 236" stroke="#5a1f26" stroke-width="10" fill="none"/>
    ${label(210, 170, 'glote', 'middle', '#fff')}
    <line x1="262" y1="160" x2="392" y2="140" stroke="${C.ink}" stroke-width="1.5"/>${label(396, 144, 'prega vocal')}
    <line x1="296" y1="190" x2="392" y2="184" stroke="${C.ink}" stroke-width="1.5"/>${label(396, 188, 'prega vestibular')}
    <line x1="273" y1="222" x2="392" y2="234" stroke="${C.ink}" stroke-width="1.5"/>${label(396, 238, 'aritenoides')}
    
    ${label(14, 22, 'Visão do laringoscópio (Cormack-Lehane 1)', 'start', C.ink)}`),

  // ---------- ACESSO CENTRAL ----------
  cvcSedillot: wrap('0 0 460 300', `
    <path d="M120 0 L120 120 Q120 200 70 300 L400 300 Q350 200 350 120 L350 0 Z" fill="${C.skin}" stroke="${C.skinLine}" stroke-width="2"/>
    <line x1="350" y1="0" x2="350" y2="300" stroke="${C.skinLine}" stroke-dasharray="4 6"/>${label(356, 20, 'linha média')}
    <path d="M80 262 Q220 236 352 252" stroke="${C.boneLine}" stroke-width="12" fill="none" stroke-linecap="round"/>
    <path d="M80 262 Q220 236 352 252" stroke="${C.bone}" stroke-width="8" fill="none" stroke-linecap="round"/>
    ${label(84, 290, 'clavícula D')}
    <path d="M250 20 L300 246" stroke="${C.muscle}" stroke-width="16" stroke-linecap="round"/>
    <path d="M250 20 L200 250" stroke="${C.muscle}" stroke-width="16" stroke-linecap="round"/>
    ${label(318, 140, 'cabeça')}${label(318, 154, 'esternal')}${label(176, 140, 'cabeça', 'end')}${label(176, 154, 'clavicular', 'end')}
    ${label(250, 12, 'ECM direito', 'middle')}
    <path d="M214 236 L290 230 L252 168 Z" fill="${C.acc}" opacity=".3"/>
    <circle cx="252" cy="186" r="6" fill="${C.art}" stroke="#fff" stroke-width="2"/>
    <line x1="252" y1="186" x2="212" y2="290" stroke="${C.ink}" stroke-width="3" stroke-dasharray="6 4"/>
    ${label(222, 294, 'rumo ao mamilo D')}
    <line x1="330" y1="200" x2="262" y2="188" stroke="${C.ink}" stroke-width="1.2"/>${label(334, 196, 'punção no ápice')}${label(334, 210, 'agulha a 30–45°')}
    ${label(10, 40, 'Triângulo de Sedillot')}${label(10, 56, 'pescoço D visto de frente')}`),

  cvcUS: wrap('0 0 420 230', `
    <rect x="10" y="10" width="190" height="200" rx="10" fill="#111"/>
    <rect x="220" y="10" width="190" height="200" rx="10" fill="#111"/>
    <path d="M10 60 Q105 50 200 60" stroke="#666" stroke-width="2" fill="none"/>
    <ellipse cx="80" cy="110" rx="40" ry="28" fill="#0b0b0b" stroke="#aaa" stroke-width="2"/>${label(80, 155, 'VJI', 'middle', '#9fc6ff')}
    <circle cx="150" cy="122" r="20" fill="#0b0b0b" stroke="#ddd" stroke-width="3"/>${label(150, 160, 'ACC', 'middle', '#ff9b9b')}
    ${label(105, 200, 'sem compressão', 'middle', '#ddd')}
    <path d="M220 60 Q315 64 410 60" stroke="#666" stroke-width="2" fill="none"/>
    <path d="M250 108 Q290 116 330 108" stroke="#aaa" stroke-width="3" fill="none"/>${label(290, 142, 'VJI colabada', 'middle', '#9fc6ff')}
    <circle cx="360" cy="122" r="20" fill="#0b0b0b" stroke="#ddd" stroke-width="3"/>${label(360, 160, 'ACC pulsátil', 'middle', '#ff9b9b')}
    ${label(315, 200, 'com compressão leve', 'middle', '#ddd')}
    ${label(18, 30, 'Jugular D, corte transversal', 'start', '#ddd')}`),

  seldinger: wrap('0 0 440 170', [0, 1, 2, 3].map(i => {
    const x = i * 110;
    const vessel = `<rect x="${x + 8}" y="110" width="94" height="22" rx="11" fill="${C.vein}" opacity=".85"/><rect x="${x + 4}" y="80" width="102" height="26" fill="${C.skin}"/>`;
    const parts = [
      `<line x1="${x + 20}" y1="40" x2="${x + 60}" y2="118" stroke="#777" stroke-width="3"/><rect x="${x + 4}" y="22" width="26" height="16" rx="3" fill="#ddd" stroke="#888" transform="rotate(62 ${x + 17} 30)"/>`,
      `<path d="M${x + 22} 44 L${x + 60} 118 Q${x + 75} 124 ${x + 96} 122" stroke="${C.ink}" stroke-width="2" fill="none"/>`,
      `<path d="M${x + 22} 44 L${x + 60} 118 Q${x + 75} 124 ${x + 96} 122" stroke="${C.ink}" stroke-width="2" fill="none"/><line x1="${x + 30}" y1="58" x2="${x + 46}" y2="90" stroke="#e8b04b" stroke-width="8" stroke-linecap="round"/>`,
      `<path d="M${x + 30} 58 L${x + 60} 118 Q${x + 75} 124 ${x + 96} 122" stroke="#f4f4f4" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M${x + 30} 58 L${x + 60} 118 Q${x + 75} 124 ${x + 96} 122" stroke="${C.acc}" stroke-width="3" fill="none"/>`,
    ][i];
    const t = ['1. Agulha', '2. Fio-guia', '3. Dilatador', '4. Cateter'][i];
    return vessel + parts + label(x + 55, 158, t, 'middle');
  }).join('')),
};
