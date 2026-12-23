/** The residents, cut from flat shapes. Each fills a 100 by 100 square and faces right. */
const INK = "#231548";

const eye = (x: number, y: number, r = 4) =>
  `<g class="eye"><circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x + r / 3}" cy="${y - r / 3}" r="${r / 3}" fill="#fff"/></g>`;

export const ANIMALS: Record<string, string> = {
  monkey: `
    <path d="M24 84C2 84 2 56 18 58c10 2 6 14-1 11" fill="none" stroke="#7A3B1E" stroke-width="6" stroke-linecap="round"/>
    <path d="M28 94c-6-26 6-40 24-40s30 14 24 40z" fill="#7A3B1E"/>
    <path d="M40 94c-3-16 3-26 12-26s15 10 12 26z" fill="#F3C08B"/>
    <circle cx="24" cy="34" r="12" fill="#7A3B1E"/><circle cx="24" cy="34" r="6" fill="#F3C08B"/>
    <circle cx="80" cy="34" r="12" fill="#7A3B1E"/><circle cx="80" cy="34" r="6" fill="#F3C08B"/>
    <circle cx="52" cy="34" r="28" fill="#7A3B1E"/>
    <path d="M52 24c5-8 21-7 21 7 0 5-2 8-4 10 2 11-6 19-17 19s-19-8-17-19c-2-2-4-5-4-10 0-14 16-15 21-7z" fill="#F3C08B"/>
    ${eye(44, 32)}${eye(60, 32)}
    <path d="M44 48q8 7 16 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  duck: `
    <path d="M6 54c14 4 20 2 30 0 10-2 20-2 24-12l22 4c8 26-8 44-36 44C22 90 8 76 6 54z" fill="#FFD21F"/>
    <path d="M24 64c14-6 30-2 32 6-6 12-28 12-32-6z" fill="#F2A900"/>
    <circle cx="66" cy="32" r="21" fill="#FFD21F"/>
    <path d="M82 28c12-3 16 2 15 6s-9 9-17 6z" fill="#F0562F"/>
    ${eye(72, 27, 5)}`,
  raccoon: `
    <path d="M30 80C10 88 2 70 8 52l14 4c-2 10 2 14 10 12z" fill="#8D93A6"/>
    <path d="M8 52l14 4-1 7-15-3zM6 68l16 1 3 6-16 4z" fill="${INK}"/>
    <path d="M30 94c-4-24 6-36 24-36s28 12 24 36z" fill="#8D93A6"/>
    <path d="M42 94c-2-14 3-22 12-22s14 8 12 22z" fill="#E9EBF2"/>
    <path d="M26 26l2-20 18 10zM82 26L80 6 62 16z" fill="${INK}"/>
    <path d="M22 38c0-18 14-27 32-27s32 9 32 27c0 14-18 28-32 28S22 52 22 38z" fill="#8D93A6"/>
    <path d="M54 34c-6-8-24-8-30 6 8 14 24 14 30 6 6 8 22 8 30-6-6-14-24-14-30-6z" fill="${INK}"/>
    <path d="M42 54c4-10 20-10 24 0-4 8-8 12-12 12s-8-4-12-12z" fill="#fff"/>
    <circle cx="42" cy="38" r="5" fill="#fff"/><circle cx="66" cy="38" r="5" fill="#fff"/>
    <circle cx="43" cy="38" r="2.6" fill="${INK}"/><circle cx="67" cy="38" r="2.6" fill="${INK}"/>
    <circle cx="54" cy="55" r="4" fill="${INK}"/>`,
  crab: `
    <g stroke="#B8231A" stroke-width="6" stroke-linecap="round" fill="none"><path d="M28 74l-16 12M34 82l-10 14M72 74l16 12M66 82l10 14"/></g>
    <path d="M22 60L12 42M78 60l10-18" stroke="#E23A2E" stroke-width="8" stroke-linecap="round"/>
    <path d="M42 50V34M58 50V34" stroke="#E23A2E" stroke-width="5"/>
    <path d="M14 66c0-16 16-24 36-24s36 8 36 24-16 22-36 22-36-6-36-22z" fill="#E23A2E"/>
    <circle cx="42" cy="31" r="8" fill="#fff"/><circle cx="58" cy="31" r="8" fill="#fff"/>${eye(43, 31)}${eye(59, 31)}
    <path d="M42 70q8 6 16 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <g class="open"><path d="M12 44C-4 34 0 12 12 10c-2 8 0 12 2 16 4-4 6-8 10-12 6 14 0 28-12 30zM88 44c16-10 12-32 0-34 2 8 0 12-2 16-4-4-6-8-10-12-6 14 0 28 12 30z" fill="#E23A2E"/></g>
    <g class="closed"><path d="M12 44C-4 36 2 14 14 10c12 6 12 28-2 34zM88 44c16-8 10-30-2-34-12 6-12 28 2 34z" fill="#E23A2E"/><path d="M13 12v20M87 12v20" stroke="${INK}" stroke-width="2.5"/></g>`,
  mole: `
    <path d="M18 92C10 50 26 22 50 22s40 28 32 70z" fill="#4B3B63"/>
    <path d="M34 92c-4-22 4-34 16-34s20 12 16 34z" fill="#6D5A88"/>
    <path d="M12 74c-10-4-12 8-6 14 6 4 16 2 18-4zM88 74c10-4 12 8 6 14-6 4-16 2-18-4z" fill="#F5A9A0"/>
    <g class="eye"><circle cx="38" cy="42" r="3.5" fill="#fff"/><circle cx="62" cy="42" r="3.5" fill="#fff"/><circle cx="38" cy="42" r="2" fill="${INK}"/><circle cx="62" cy="42" r="2" fill="${INK}"/></g>
    <path d="M38 54c2-8 22-8 24 0 0 8-6 12-12 12s-12-4-12-12z" fill="#F5A9A0"/><circle cx="50" cy="51" r="5" fill="#D9506A"/>
    <path d="M46 66h8v7h-8z" fill="#fff"/>
    <g class="glasses"><path d="M18 40h64" stroke="${INK}" stroke-width="4"/><circle cx="36" cy="42" r="13" fill="#2F7BFF" stroke="${INK}" stroke-width="4"/><circle cx="64" cy="42" r="13" fill="#2F7BFF" stroke="${INK}" stroke-width="4"/><path d="M29 40l8-6M57 40l8-6" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>`,
  dog: `
    <path d="M14 54C2 44 4 30 10 26" fill="none" stroke="#C8772E" stroke-width="7" stroke-linecap="round"/>
    <path d="M12 50h48l6 12v32H54V76H28v18H16V68c-4-4-6-12-4-18z" fill="#C8772E"/>
    <path d="M28 50h22c0 14-18 20-22 0z" fill="#fff"/>
    <path d="M46 24c0-12 12-18 24-16 10 2 14 8 16 14l10 4c4 10-4 18-16 18l-6 16H52z" fill="#C8772E"/>
    <path d="M86 22l10 4c4 10-4 18-16 18-4-10 0-18 6-22z" fill="#fff"/>
    <circle cx="94" cy="26" r="5" fill="${INK}"/>
    <path d="M48 14c-14 2-14 26-4 34 8-2 14-18 12-32z" fill="#7A3B1E"/>
    ${eye(72, 22, 4.5)}
    <path d="M53 56h24" stroke="#E23A2E" stroke-width="7" stroke-linecap="round"/><circle cx="68" cy="63" r="5" fill="#FFD21F"/>`,
  wolf: `
    <path d="M20 62C2 58-2 78 6 90c10 0 20-8 22-18z" fill="#596079"/>
    <path d="M18 58l42-6 8 16v26H56V78H34v16H22z" fill="#596079"/>
    <path d="M44 34l2-28 14 14 12-14 6 22 20 14-4 10-20 4-6 14-20-4z" fill="#596079"/>
    <path d="M50 14l2 12 6-6zM71 13l-6 9 8 3z" fill="#F5A9A0"/>
    <path d="M74 38l24 4-4 10-20 4-6 14c-8-4-4-26 6-32z" fill="#E9EBF2"/>
    <path d="M78 49l4 6 3-7 4 5 3-5" fill="#fff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="97" cy="41" r="4.5" fill="${INK}"/>
    <path d="M62 30l12 4-10 3z" fill="#FFD21F"/><circle cx="68" cy="34" r="2" fill="${INK}"/>`,
  sloth: `
    <path d="M16 94c-6-30 8-46 34-46s40 16 34 46z" fill="#9C8263"/>
    <path d="M36 94c-2-16 4-24 14-24s16 8 14 24z" fill="#CDB894"/>
    <circle cx="50" cy="36" r="30" fill="#9C8263"/>
    <path d="M26 38c0-14 10-20 24-20s24 6 24 20-10 22-24 22-24-8-24-22z" fill="#F1E3C6"/>
    <path d="M27 36c4-6 14-6 18 2-4 8-14 10-18 6zM73 36c-4-6-14-6-18 2 4 8 14 10 18 6z" fill="#6B4F35"/>
    ${eye(38, 39, 3.6)}${eye(62, 39, 3.6)}
    <path class="lids" d="M33 39q5 4 10 0M57 39q5 4 10 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="50" cy="45" rx="6" ry="4" fill="${INK}"/>
    <path d="M40 51q10 8 20 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
};

export const portrait = (name: string) =>
  `<svg viewBox="-2 -2 104 104" class="animal ${name}" aria-hidden="true">${ANIMALS[name]}</svg>`;
