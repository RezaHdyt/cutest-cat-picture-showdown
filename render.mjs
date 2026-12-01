// render.mjs — builds the entry picture from authored SVG code and rasterizes
// it to entry.png (1024x1024) using the local headless Chromium.
// No pre-made images are used: every pixel comes from the SVG below.
import { writeFileSync, existsSync, statSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const dir = dirname(fileURLToPath(import.meta.url));
const CHROME =
  process.env.CHROME ||
  "/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome";

const SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>
    <radialGradient id="bg" cx="50%" cy="38%" r="75%">
      <stop offset="0%" stop-color="#fdf6e7"/>
      <stop offset="55%" stop-color="#f7e8cd"/>
      <stop offset="100%" stop-color="#e8cf9f"/>
    </radialGradient>
    <radialGradient id="vig" cx="50%" cy="46%" r="72%">
      <stop offset="62%" stop-color="#000000" stop-opacity="0"/>
      <stop offset="100%" stop-color="#8a6a3f" stop-opacity="0.28"/>
    </radialGradient>
    <linearGradient id="fur" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#fff8ea"/>
      <stop offset="55%" stop-color="#fbeecf"/>
      <stop offset="100%" stop-color="#f0d5a4"/>
    </linearGradient>
    <linearGradient id="ginger" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#f2b26b"/>
      <stop offset="100%" stop-color="#dd8f3e"/>
    </linearGradient>
    <linearGradient id="boxFront" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#d9b078"/>
      <stop offset="100%" stop-color="#b98d58"/>
    </linearGradient>
    <linearGradient id="boxSide" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#c69a68"/>
      <stop offset="100%" stop-color="#a37c4c"/>
    </linearGradient>
    <linearGradient id="boxInside" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#7a5a36"/>
      <stop offset="100%" stop-color="#5d4226"/>
    </linearGradient>
    <radialGradient id="tongue" cx="50%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#ff9fb0"/>
      <stop offset="100%" stop-color="#f06d84"/>
    </radialGradient>
    <radialGradient id="yarn" cx="38%" cy="32%" r="80%">
      <stop offset="0%" stop-color="#f08a7a"/>
      <stop offset="60%" stop-color="#d95f55"/>
      <stop offset="100%" stop-color="#b8433c"/>
    </radialGradient>
    <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="6"/>
    </filter>
    <clipPath id="eyeL"><ellipse cx="420" cy="428" rx="46" ry="44"/></clipPath>
    <clipPath id="eyeR"><ellipse cx="604" cy="428" rx="46" ry="44"/></clipPath>
  </defs>

  <!-- warm plain background -->
  <rect width="1024" height="1024" fill="url(#bg)"/>

  <!-- soft morning light glow, upper left -->
  <ellipse cx="330" cy="210" rx="420" ry="300" fill="#fffdf4" opacity="0.55" filter="url(#soft)"/>

  <!-- floor shadow under the box -->
  <ellipse cx="512" cy="905" rx="330" ry="42" fill="#7a5a33" opacity="0.22" filter="url(#soft)"/>

  <!-- ===== cardboard box (slightly high three-quarter view) ===== -->
  <g>
    <!-- box interior (dark opening) -->
    <path d="M 236 560 L 788 560 L 742 640 L 282 640 Z" fill="url(#boxInside)"/>
    <!-- back inner wall hint -->
    <path d="M 236 560 L 788 560 L 760 596 L 264 596 Z" fill="#6b4e2e" opacity="0.7"/>
    <!-- left flap, folded out -->
    <path d="M 236 560 L 150 512 L 196 640 L 282 640 Z" fill="#c89f6d"/>
    <path d="M 236 560 L 150 512 L 196 640 L 282 640 Z" fill="#000" opacity="0.06"/>
    <!-- right flap, folded out -->
    <path d="M 788 560 L 884 508 L 836 640 L 742 640 Z" fill="#bd9260"/>
    <!-- box body, front face -->
    <path d="M 282 640 L 742 640 L 716 896 L 308 896 Z" fill="url(#boxFront)"/>
    <!-- box body, right side face -->
    <path d="M 742 640 L 836 640 L 806 896 L 716 896 Z" fill="url(#boxSide)"/>
    <!-- box body, left side sliver -->
    <path d="M 282 640 L 196 640 L 224 896 L 308 896 Z" fill="#c69a68"/>
    <!-- tape strip down the front -->
    <path d="M 492 640 L 536 640 L 530 896 L 498 896 Z" fill="#e8d3a8" opacity="0.85"/>
    <!-- top rim highlight -->
    <path d="M 282 640 L 742 640 L 738 656 L 286 656 Z" fill="#e6c491" opacity="0.9"/>
    <!-- corrugated edge lines on front -->
    <path d="M 300 700 L 724 700" stroke="#a37c4c" stroke-width="2" opacity="0.35"/>
    <path d="M 306 770 L 718 770" stroke="#a37c4c" stroke-width="2" opacity="0.3"/>
    <!-- small heart doodle on the box, hand-drawn feel -->
    <path d="M 640 742 c -6 -10 -22 -10 -26 2 c -3 9 6 18 26 28 c 20 -10 29 -19 26 -28 c -4 -12 -20 -12 -26 -2 Z" fill="#c96a5a" opacity="0.85"/>
  </g>

  <!-- ===== kitten body tucked in the box ===== -->
  <g>
    <!-- chest / body rising out of the box -->
    <ellipse cx="512" cy="640" rx="185" ry="120" fill="url(#fur)"/>
    <!-- ginger patches on body -->
    <path d="M 380 585 q 40 -28 78 -6 q -8 34 -42 40 q -36 4 -36 -34 Z" fill="url(#ginger)" opacity="0.9"/>
    <path d="M 610 590 q 42 -22 66 8 q -10 30 -40 32 q -32 0 -26 -40 Z" fill="url(#ginger)" opacity="0.9"/>
  </g>

  <!-- ===== kitten head ===== -->
  <g>
    <!-- ears -->
    <path d="M 340 330 Q 330 210 420 252 Q 452 268 448 330 Z" fill="url(#fur)"/>
    <path d="M 684 330 Q 694 210 604 252 Q 572 268 576 330 Z" fill="url(#fur)"/>
    <path d="M 356 312 Q 352 238 414 266 Q 434 278 432 316 Z" fill="#f7b8c4"/>
    <path d="M 668 312 Q 672 238 610 266 Q 590 278 592 316 Z" fill="#f7b8c4"/>
    <!-- ginger ear tips -->
    <path d="M 340 330 Q 330 210 420 252 Q 410 236 372 246 Q 344 256 340 330 Z" fill="url(#ginger)" opacity="0.85"/>
    <path d="M 684 330 Q 694 210 604 252 Q 614 236 652 246 Q 680 256 684 330 Z" fill="url(#ginger)" opacity="0.85"/>

    <!-- head -->
    <ellipse cx="512" cy="420" rx="205" ry="185" fill="url(#fur)"/>
    <!-- ginger cap patch on forehead, edges feathered into fur -->
    <path d="M 380 300 Q 512 218 644 300 Q 648 330 622 338 Q 606 316 584 336 Q 566 318 540 338 Q 512 320 484 338 Q 458 318 440 336 Q 418 316 402 338 Q 376 330 380 300 Z" fill="url(#ginger)" opacity="0.88" filter="url(#soft)"/>
    <!-- forehead stripes -->
    <path d="M 470 268 q 6 22 -2 34" stroke="#dd8f3e" stroke-width="7" stroke-linecap="round" fill="none" opacity="0.8"/>
    <path d="M 512 262 q 0 24 0 36" stroke="#dd8f3e" stroke-width="7" stroke-linecap="round" fill="none" opacity="0.8"/>
    <path d="M 554 268 q -6 22 2 34" stroke="#dd8f3e" stroke-width="7" stroke-linecap="round" fill="none" opacity="0.8"/>
    <!-- cheek fluff -->
    <path d="M 322 470 q -18 26 4 44 q 20 14 34 -4" stroke="#f0d5a4" stroke-width="10" stroke-linecap="round" fill="none" opacity="0.9"/>
    <path d="M 702 470 q 18 26 -4 44 q -20 14 -34 -4" stroke="#f0d5a4" stroke-width="10" stroke-linecap="round" fill="none" opacity="0.9"/>

    <!-- eyes: smaller, half-lidded, sleepy gaze down toward the yarn ball -->
    <g>
      <ellipse cx="420" cy="428" rx="46" ry="44" fill="#ffffff"/>
      <ellipse cx="604" cy="428" rx="46" ry="44" fill="#ffffff"/>
      <circle cx="428" cy="438" r="24" fill="#5a3d24"/>
      <circle cx="612" cy="438" r="24" fill="#5a3d24"/>
      <circle cx="428" cy="438" r="11" fill="#2b1d10"/>
      <circle cx="612" cy="438" r="11" fill="#2b1d10"/>
      <circle cx="420" cy="428" r="7" fill="#ffffff"/>
      <circle cx="604" cy="428" r="7" fill="#ffffff"/>
      <circle cx="436" cy="446" r="3" fill="#ffffff" opacity="0.9"/>
      <circle cx="620" cy="446" r="3" fill="#ffffff" opacity="0.9"/>
      <!-- sleepy upper lids -->
      <g clip-path="url(#eyeL)"><path d="M 370 378 L 470 378 L 470 424 Q 420 412 370 424 Z" fill="#fbeecf"/></g>
      <g clip-path="url(#eyeR)"><path d="M 554 378 L 654 378 L 654 424 Q 604 412 554 424 Z" fill="#fbeecf"/></g>
      <!-- lid lines -->
      <path d="M 374 424 Q 420 412 466 424" stroke="#d9b98a" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.8"/>
      <path d="M 558 424 Q 604 412 650 424" stroke="#d9b98a" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.8"/>
      <!-- soft lashes on the lid edge -->
      <path d="M 378 414 q -10 -8 -18 -6" stroke="#8a6a45" stroke-width="4" stroke-linecap="round" fill="none"/>
      <path d="M 646 414 q 10 -8 18 -6" stroke="#8a6a45" stroke-width="4" stroke-linecap="round" fill="none"/>
    </g>

    <!-- nose -->
    <path d="M 496 486 Q 512 478 528 486 Q 528 502 512 508 Q 496 502 496 486 Z" fill="#e78a97"/>
    <path d="M 496 486 Q 512 478 528 486 Q 528 496 512 500 Q 496 496 496 486 Z" fill="#f2a3ae"/>

    <!-- contented smile: small, soft, closed -->
    <path d="M 486 540 Q 499 554 512 540 Q 525 554 538 540" stroke="#b06a4a" stroke-width="4" stroke-linecap="round" fill="none"/>
    <path d="M 512 540 q 0 8 -2 12" stroke="#b06a4a" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.7"/>

    <!-- whiskers -->
    <g stroke="#a98f6d" stroke-width="4" stroke-linecap="round" opacity="0.85">
      <path d="M 330 500 Q 250 492 196 470"/>
      <path d="M 332 528 Q 256 534 200 524"/>
      <path d="M 336 554 Q 268 576 214 584"/>
      <path d="M 694 500 Q 774 492 828 470"/>
      <path d="M 692 528 Q 768 534 824 524"/>
      <path d="M 688 554 Q 756 576 810 584"/>
    </g>
    <!-- blush -->
    <ellipse cx="372" cy="512" rx="26" ry="16" fill="#f7b8a0" opacity="0.55"/>
    <ellipse cx="652" cy="512" rx="26" ry="16" fill="#f7b8a0" opacity="0.55"/>
  </g>

  <!-- ===== paw draped over the box edge ===== -->
  <g>
    <ellipse cx="640" cy="648" rx="58" ry="34" fill="url(#fur)" transform="rotate(-14 640 648)"/>
    <!-- toe beans lines -->
    <path d="M 612 640 q 4 12 0 20" stroke="#d9b98a" stroke-width="3" stroke-linecap="round" fill="none"/>
    <path d="M 640 632 q 2 14 -2 24" stroke="#d9b98a" stroke-width="3" stroke-linecap="round" fill="none"/>
    <path d="M 668 640 q -2 12 -6 20" stroke="#d9b98a" stroke-width="3" stroke-linecap="round" fill="none"/>
    <!-- second paw peeking at the left edge -->
    <ellipse cx="392" cy="650" rx="44" ry="26" fill="url(#fur)" transform="rotate(12 392 650)"/>
    <path d="M 378 644 q 2 10 -2 16" stroke="#d9b98a" stroke-width="3" stroke-linecap="round" fill="none"/>
    <path d="M 398 640 q 2 12 -2 20" stroke="#d9b98a" stroke-width="3" stroke-linecap="round" fill="none"/>
  </g>

  <!-- ===== ball of yarn beside the box ===== -->
  <g>
    <circle cx="872" cy="856" r="58" fill="url(#yarn)"/>
    <path d="M 820 830 q 50 -22 104 -2 q -10 18 -30 16 q 30 12 18 34 q -40 10 -70 -8 q -30 -16 -22 -40 Z" fill="none" stroke="#a83a34" stroke-width="4" opacity="0.7"/>
    <path d="M 826 878 q 46 18 92 2" fill="none" stroke="#a83a34" stroke-width="4" opacity="0.7"/>
    <path d="M 838 812 q 34 40 20 84" fill="none" stroke="#f2a49a" stroke-width="4" opacity="0.8"/>
    <!-- loose strand curling toward the box -->
    <path d="M 818 862 Q 760 880 716 868 Q 690 860 682 842" fill="none" stroke="#d95f55" stroke-width="6" stroke-linecap="round"/>
    <ellipse cx="872" cy="908" rx="52" ry="10" fill="#7a5a33" opacity="0.18" filter="url(#soft)"/>
  </g>

  <!-- gentle vignette -->
  <rect width="1024" height="1024" fill="url(#vig)"/>
</svg>`;

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
html,body{margin:0;padding:0;width:1024px;height:1024px;overflow:hidden;background:#f7e8cd}
svg{display:block;width:1024px;height:1024px}
</style></head><body>${SVG}</body></html>`;

const htmlPath = join(dir, ".render.html");
const outPath = join(dir, "entry.png");
writeFileSync(htmlPath, html);

execFileSync(
  CHROME,
  [
    "--headless",
    "--no-sandbox",
    "--disable-gpu",
    "--hide-scrollbars",
    "--force-device-scale-factor=1",
    `--window-size=1024,1024`,
    `--screenshot=${outPath}`,
    `file://${htmlPath}`,
  ],
  { stdio: "inherit", timeout: 120000 }
);

if (!existsSync(outPath)) throw new Error("entry.png was not produced");
const buf = readFileSync(outPath);
if (buf.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a")
  throw new Error("entry.png is not a valid PNG");
const width = buf.readUInt32BE(16);
const height = buf.readUInt32BE(20);
const size = statSync(outPath).size;
console.log(`entry.png: ${width}x${height}, ${size} bytes`);
if (width !== 1024 || height !== 1024) throw new Error("wrong dimensions");
if (size > 1048576) throw new Error("entry.png exceeds 1 MiB");
console.log("OK");
