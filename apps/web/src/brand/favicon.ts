import { palette } from '../theme/palette';

/** The browser-tab icon is the logo cube drawn from palette.ts, so no file repeats the brand colors. */
export function installFavicon(): void {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">` +
    `<path fill="${palette.color2}" d="M16 2 28 9 16 16 4 9Z"/>` +
    `<path fill="${palette.color1}" d="M4 9 16 16V30L4 23Z"/>` +
    `<path fill="${palette.color3}" d="M28 9V23L16 30V16Z"/></svg>`;
  const link = document.createElement('link');
  link.rel = 'icon';
  link.type = 'image/svg+xml';
  link.href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  document.head.appendChild(link);
}
