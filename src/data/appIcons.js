export const APP_ICONS = [
  {
    id: "tape",
    label: "Dumbbell",
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"><rect width="512" height="512" fill="#18231E"/><g fill="#F4C20D"><rect x="70" y="190" width="56" height="132" rx="10"/><rect x="386" y="190" width="56" height="132" rx="10"/><rect x="134" y="154" width="54" height="204" rx="10"/><rect x="324" y="154" width="54" height="204" rx="10"/><rect x="188" y="238" width="136" height="36"/></g></svg>',
  },
  {
    id: "plate",
    label: "Plate",
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"><rect width="512" height="512" fill="#F4C20D"/><circle cx="256" cy="256" r="196" fill="#1E2722"/><circle cx="256" cy="256" r="168" fill="none" stroke="#56655D" stroke-width="12"/><circle cx="256" cy="256" r="122" fill="#2A342F"/><circle cx="256" cy="256" r="66" fill="#F4C20D"/><circle cx="256" cy="256" r="66" fill="none" stroke="#1E2722" stroke-width="10"/></svg>',
  },
  {
    id: "kettlebell",
    label: "Kettlebell",
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"><rect width="512" height="512" fill="#2F5E8C"/><path d="M148 238 L148 160 Q148 100 208 100 L304 100 Q364 100 364 160 L364 238" fill="none" stroke="#F4F4F0" stroke-width="46" stroke-linejoin="round"/><circle cx="256" cy="324" r="150" fill="#F4F4F0"/><rect x="156" y="430" width="200" height="46" rx="18" fill="#F4F4F0"/><circle cx="256" cy="324" r="104" fill="none" stroke="#2F5E8C" stroke-width="10" opacity="0.3"/></svg>',
  },
  {
    id: "medal",
    label: "Medal",
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"><rect width="512" height="512" fill="#1F3A2D"/><path d="M150 28 L246 214 L196 240 L98 54 Z" fill="#B3402F"/><path d="M362 28 L266 214 L316 240 L414 54 Z" fill="#8E2F23"/><circle cx="256" cy="322" r="146" fill="#F4C20D"/><circle cx="256" cy="322" r="106" fill="none" stroke="#B58A12" stroke-width="14"/><circle cx="256" cy="322" r="34" fill="#B58A12"/></svg>',
  },
  {
    id: "barbell",
    label: "Barbell",
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"><rect width="512" height="512" fill="#EDF0ED"/><rect x="36" y="238" width="440" height="36" rx="8" fill="#5C6A62"/><g fill="#18231E"><rect x="84" y="112" width="46" height="288" rx="12"/><rect x="140" y="152" width="34" height="208" rx="10"/><rect x="382" y="112" width="46" height="288" rx="12"/><rect x="338" y="152" width="34" height="208" rx="10"/></g></svg>',
  },
];

export const svgDataUrl = (t) =>
  "data:image/svg+xml;charset=utf-8," + encodeURIComponent(t);

export function applyAppIcon(t) {
  if (!(typeof document > "u")) {
    let touch = document.querySelector('link[rel="apple-touch-icon"]');
    if (touch) touch.setAttribute("href", `icon-${t}-180.png`);
    // Browser tab icon: same art with rounded corners.
    let tab = document.querySelector('link[rel="icon"]');
    if (tab) tab.setAttribute("href", `icon-${t}-fav.png`);
  }
}

export const appIconSvg = (t) =>
  (APP_ICONS.find((s) => s.id === t) || APP_ICONS[0]).svg;
