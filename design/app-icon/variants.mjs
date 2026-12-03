// Concept 1 parts, shared by every variant.
export const bubble = (fill) => `
  <rect x="207" y="262" width="610" height="430" rx="130" fill="${fill}"/>
  <path d="M318 662 L286 806 L452 686 Z" fill="${fill}" stroke="${fill}" stroke-width="24" stroke-linejoin="round"/>`;
export const bars = (fill, accent) => `
  <rect x="290" y="422" width="42" height="132" rx="21" fill="${fill}"/>
  <rect x="360" y="372" width="42" height="232" rx="21" fill="${fill}"/>
  <rect x="430" y="327" width="42" height="322" rx="21" fill="${accent}"/>
  <rect x="500" y="397" width="42" height="182" rx="21" fill="${fill}"/>
  <rect x="570" y="352" width="42" height="272" rx="21" fill="${fill}"/>
  <rect x="640" y="407" width="42" height="162" rx="21" fill="${fill}"/>
  <rect x="710" y="442" width="42" height="92" rx="21" fill="${fill}"/>`;
const svg = (body, defs = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024"><defs>${defs}</defs>${body}</svg>`;
const grad = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
// Shrink the glyph (bounding box centre 512,534) into Android's safe circle.
const android = (inner) => `<g transform="translate(512 512) scale(0.7) translate(-512 -534)">${inner}</g>`;

export const variants = {
  // iOS (opaque, full square).
  'icon': svg(`<rect width="1024" height="1024" fill="url(#g)"/>${bubble('#FFFFFF')}${bars('#00672D', '#0294E1')}`, grad('g', '#0B7A3B', '#00672D')),
  'ios-icon-dark': svg(`<rect width="1024" height="1024" fill="url(#g)"/>${bubble('#E6F5EC')}${bars('#0B5A2C', '#0A7FC2')}`, grad('g', '#123A24', '#06170D')),
  'ios-icon-tinted': svg(`<rect width="1024" height="1024" fill="#000000"/>${bubble('#E8E8E8')}${bars('#5A5A5A', '#8A8A8A')}`),
  // Android adaptive icon layers.
  'android-icon-background': svg(`<rect width="1024" height="1024" fill="url(#g)"/>`, grad('g', '#0B7A3B', '#00672D')),
  'android-icon-foreground': svg(android(`${bubble('#FFFFFF')}${bars('#00672D', '#0294E1')}`)),
  // Themed (monochrome) icon: the bubble in one colour with the bars cut out.
  'android-icon-monochrome': svg(
    android(`<g mask="url(#cut)">${bubble('#FFFFFF')}</g>`),
    `<mask id="cut" maskUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1024"><rect width="1024" height="1024" fill="#fff"/>${bars('#000', '#000')}</mask>`,
  ),
};
