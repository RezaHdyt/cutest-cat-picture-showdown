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
    <!-- ginger cap patch on forehead: shallow band + overlapping fur tufts
         hanging below it, so the lower edge reads as wavy fur, not a band -->
    <path d="M 384 296 Q 512 220 640 296 Q 644 318 624 326 Q 512 304 400 326 Q 380 318 384 296 Z" fill="url(#ginger)" opacity="0.9"/>
    <g fill="url(#ginger)" opacity="0.9">
      <ellipse cx="404" cy="330" rx="19" ry="20" transform="rotate(-14 404 330)"/>
      <ellipse cx="442" cy="336" rx="20" ry="26" transform="rotate(-8 442 336)"/>
      <ellipse cx="480" cy="340" rx="20" ry="28" transform="rotate(-3 480 340)"/>
      <ellipse cx="516" cy="342" rx="20" ry="30"/>
      <ellipse cx="552" cy="340" rx="20" ry="28" transform="rotate(3 552 340)"/>
      <ellipse cx="590" cy="336" rx="20" ry="26" transform="rotate(8 590 336)"/>
      <ellipse cx="624" cy="330" rx="19" ry="20" transform="rotate(14 624 330)"/>
    </g>
    <!-- forehead stripes, kept inside the patch -->
    <path d="M 470 264 q 6 20 -2 30" stroke="#dd8f3e" stroke-width="7" stroke-linecap="round" fill="none" opacity="0.8"/>
    <path d="M 512 258 q 0 22 0 32" stroke="#dd8f3e" stroke-width="7" stroke-linecap="round" fill="none" opacity="0.8"/>
    <path d="M 554 264 q -6 20 2 30" stroke="#dd8f3e" stroke-width="7" stroke-linecap="round" fill="none" opacity="0.8"/>
    <!-- cheek fluff -->
    <path d="M 322 470 q -18 26 4 44 q 20 14 34 -4" stroke="#f0d5a4" stroke-width="10" stroke-linecap="round" fill="none" opacity="0.9"/>
    <path d="M 702 470 q 18 26 -4 44 q -20 14 -34 -4" stroke="#f0d5a4" stroke-width="10" stroke-linecap="round" fill="none" opacity="0.9"/>

    <!-- eyes: big, round, soft, gazing down toward the yarn ball -->
    <g>
      <ellipse cx="420" cy="424" rx="52" ry="50" fill="#ffffff"/>
      <ellipse cx="604" cy="424" rx="52" ry="50" fill="#ffffff"/>
      <circle cx="430" cy="438" r="28" fill="#5a3d24"/>
      <circle cx="614" cy="438" r="28" fill="#5a3d24"/>
      <circle cx="430" cy="438" r="13" fill="#2b1d10"/>
      <circle cx="614" cy="438" r="13" fill="#2b1d10"/>
      <circle cx="420" cy="426" r="9" fill="#ffffff"/>
      <circle cx="604" cy="426" r="9" fill="#ffffff"/>
      <circle cx="440" cy="450" r="4" fill="#ffffff" opacity="0.9"/>
      <circle cx="624" cy="450" r="4" fill="#ffffff" opacity="0.9"/>
    </g>

    <!-- nose -->
    <path d="M 496 486 Q 512 478 528 486 Q 528 502 512 508 Q 496 502 496 486 Z" fill="#e78a97"/>
    <path d="M 496 486 Q 512 478 528 486 Q 528 496 512 500 Q 496 496 496 486 Z" fill="#f2a3ae"/>

    <!-- wide open yawn: dark mouth, pink tongue using the tongue gradient -->
    <ellipse cx="512" cy="550" rx="44" ry="36" fill="#6e2b33"/>
    <ellipse cx="512" cy="550" rx="44" ry="36" fill="none" stroke="#b06a4a" stroke-width="3" opacity="0.6"/>
    <ellipse cx="512" cy="564" rx="27" ry="17" fill="url(#tongue)"/>
    <path d="M 512 566 q 0 6 -2 9" stroke="#d95f73" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.8"/>
    <!-- upper lip line above the yawn -->
    <path d="M 488 514 Q 512 506 536 514" stroke="#b06a4a" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.5"/>

    <!-- whiskers: short, soft, rooted at the muzzle beside the nose -->
    <g stroke="#c2a37e" stroke-width="3" stroke-linecap="round" opacity="0.75">
      <path d="M 482 496 Q 440 488 404 480"/>
      <path d="M 484 512 Q 446 512 412 514"/>
      <path d="M 486 526 Q 452 534 420 542"/>
      <path d="M 542 496 Q 584 488 620 480"/>
      <path d="M 540 512 Q 578 512 612 514"/>
      <path d="M 538 526 Q 572 534 604 542"/>
    </g>
    <!-- blush -->
    <ellipse cx="372" cy="512" rx="26" ry="16" fill="#f7b8a0" opacity="0.55"/>
    <ellipse cx="652" cy="512" rx="26" ry="16" fill="#f7b8a0" opacity="0.55"/>
  </g>

  <!-- ===== paw draped over the box edge ===== -->
  <g>
    <!-- soft shadow of the paw on the box front -->
    <ellipse cx="640" cy="670" rx="56" ry="10" fill="#7a5a33" opacity="0.18"/>
    <!-- right paw hooking over the front rim: top half above the rim
         (over the dark box interior), bottom half below it (on the front face) -->
    <ellipse cx="640" cy="618" rx="58" ry="38" fill="url(#fur)" stroke="#e3c496" stroke-width="2" transform="rotate(-14 640 618)"/>
    <!-- toe lines near the paw's lower edge -->
    <path d="M 612 634 q 4 12 0 20" stroke="#d9b98a" stroke-width="3" stroke-linecap="round" fill="none"/>
    <path d="M 640 638 q 2 14 -2 22" stroke="#d9b98a" stroke-width="3" stroke-linecap="round" fill="none"/>
    <path d="M 668 634 q -2 12 -6 20" stroke="#d9b98a" stroke-width="3" stroke-linecap="round" fill="none"/>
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
