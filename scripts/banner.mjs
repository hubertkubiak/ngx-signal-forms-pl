// Generates assets/banner.svg, assets/banner-dark.svg and assets/logo.svg.
// Usage: node scripts/banner.mjs
import { mkdirSync, writeFileSync } from 'node:fs';

const THEMES = {
  light: {
    bg: '#ffffff',
    border: '#d0d7de',
    text: '#1f2328',
    muted: '#656d76',
    red: '#d4213d',
    field: '#f6f8fa',
    ok: '#1a7f37',
  },
  dark: {
    bg: '#0d1117',
    border: '#30363d',
    text: '#e6edf3',
    muted: '#8d96a0',
    red: '#ff5a6e',
    field: '#161b22',
    ok: '#3fb950',
  },
};

// Published example numbers and generated ones, none of a real person.
const EXAMPLES = [
  ['PESEL', '44051401359'],
  ['NIP', '123-456-32-18'],
  ['IBAN', 'PL61 1090 1014 0000 0712 1981 2874'],
];

const FONT =
  "ui-sans-serif, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";
const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

// A form field in the colours of the Polish flag with a check mark, in a 64×64 box.
function mark(id, border) {
  return `<clipPath id="${id}"><rect x="4" y="8" width="56" height="48" rx="12"/></clipPath>
    <g clip-path="url(#${id})">
      <rect x="4" y="8" width="56" height="24" fill="#ffffff"/>
      <rect x="4" y="32" width="56" height="24" fill="#d4213d"/>
    </g>
    <rect x="4" y="8" width="56" height="48" rx="12" fill="none" stroke="${border}" stroke-width="1.5"/>
    <path d="M19 33l9 9 17-20" fill="none" stroke="#ffffff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M19 33l9 9 17-20" fill="none" stroke="#1f2328" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
}

function banner(t) {
  const slots = EXAMPLES.map(
    ([label, value], i) => `
    <g class="slot slot${i + 1}">
      <text x="310" y="291" font-size="24" font-weight="600" fill="${t.muted}">${label}</text>
      <text x="400" y="291" font-size="24" font-family="${MONO}" fill="${t.text}">${value}</text>
    </g>`,
  ).join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 360" width="1200" height="360" role="img" aria-labelledby="title desc">
  <title id="title">ngx-signal-forms-pl</title>
  <desc id="desc">Polish validators for Angular Signal Forms: PESEL, NIP, REGON, IBAN and more.</desc>
  <style>
    .slot { opacity: 0; animation: cycle 9s infinite; }
    .slot2 { animation-delay: 3s; }
    .slot3 { animation-delay: 6s; }
    @keyframes cycle {
      0% { opacity: 0; transform: translateY(8px); }
      5%, 28% { opacity: 1; transform: translateY(0); }
      33%, 100% { opacity: 0; transform: translateY(-8px); }
    }
    @media (prefers-reduced-motion: reduce) {
      .slot { animation: none; }
      .slot1 { opacity: 1; }
    }
  </style>
  <rect x="1" y="1" width="1198" height="358" rx="24" fill="${t.bg}" stroke="${t.border}" stroke-width="2"/>
  <g transform="translate(568 24)">
    ${mark('mark', t.border)}
  </g>
  <g font-family="${FONT}">
    <text x="600" y="160" text-anchor="middle" font-size="68" font-weight="800" fill="${t.text}" letter-spacing="-2">ngx-signal-forms<tspan fill="${t.red}">-pl</tspan></text>
    <text x="600" y="204" text-anchor="middle" font-size="26" fill="${t.muted}">Polish validators for Angular Signal Forms</text>
    <rect x="286" y="250" width="628" height="64" rx="12" fill="${t.field}" stroke="${t.border}" stroke-width="2"/>${slots}
    <path d="M868 282l9 9 15-18" fill="none" stroke="${t.ok}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
</svg>
`;
}

const logo = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="128" height="128" role="img" aria-label="ngx-signal-forms-pl logo">
    ${mark('logo', '#d0d7de')}
</svg>
`;

mkdirSync('assets', { recursive: true });
writeFileSync('assets/banner.svg', banner(THEMES.light));
writeFileSync('assets/banner-dark.svg', banner(THEMES.dark));
writeFileSync('assets/logo.svg', logo);
console.log('Wrote assets/banner.svg, assets/banner-dark.svg, assets/logo.svg');
