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
    <clipPath id="eyeL"><ellipse cx="420" cy="424" rx="52" ry="50"/></clipPath>
    <clipPath id="eyeR"><ellipse cx="604" cy="424" rx="52" ry="50"/></clipPath>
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
  <g transform="rotate(-6 512 430) translate(0 -8)">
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
    <!-- ginger tabby markings: four short tapered stripes running down
         from the crown, fading into the cream fur — fur markings, not
         blotches -->
    <g fill="#e8a558" opacity="0.42">
      <path d="M 512 242 q 8 26 3 46 q -2 9 -6 9 q -5 0 -6 -11 q -1 -22 9 -44 Z"/>
      <path d="M 458 254 q 12 21 12 39 q 0 8 -5 8 q -5 -1 -7 -10 q -4 -19 0 -37 Z"/>
      <path d="M 566 254 q -12 21 -12 39 q 0 8 5 8 q 5 -1 7 -10 q 4 -19 0 -37 Z"/>
      <path d="M 412 280 q 13 15 17 30 q 2 7 -2 8 q -5 1 -8 -7 q -7 -15 -7 -31 Z"/>
      <path d="M 612 280 q -13 15 -17 30 q -2 7 2 8 q 5 1 8 -7 q 7 -15 7 -31 Z"/>
    </g>
    <!-- soft jaw fur tufts at the cheeks -->
    <path d="M 318 452 q -10 22 6 38 q -2 -20 4 -34 Z" fill="#f0d5a4" opacity="0.8"/>
    <path d="M 706 452 q 10 22 -6 38 q 2 -20 -4 -34 Z" fill="#f0d5a4" opacity="0.8"/>

    <!-- eyes: fully closed in the yawn — soft downward arcs, tiny lashes.
         Closed eyes are what make the yawn read as sleepy, not surprised -->
    <g stroke="#7a5230" stroke-linecap="round" fill="none">
      <path d="M 370 428 Q 420 456 470 428" stroke-width="9"/>
      <path d="M 554 428 Q 604 456 654 428" stroke-width="9"/>
      <path d="M 382 442 q -6 8 -13 10" stroke-width="5"/>
      <path d="M 458 442 q 6 8 13 10" stroke-width="5"/>
      <path d="M 566 442 q -6 8 -13 10" stroke-width="5"/>
      <path d="M 642 442 q 6 8 13 10" stroke-width="5"/>
    </g>
    <!-- gentle closed-lid shading above each eye -->
    <path d="M 374 414 Q 420 400 466 414" stroke="#e3c496" stroke-width="4" stroke-linecap="round" fill="none" opacity="0.6"/>
    <path d="M 558 414 Q 604 400 650 414" stroke="#e3c496" stroke-width="4" stroke-linecap="round" fill="none" opacity="0.6"/>

    <!-- nose -->
    <path d="M 496 486 Q 512 478 528 486 Q 528 502 512 508 Q 496 502 496 486 Z" fill="#e78a97"/>
    <path d="M 496 486 Q 512 478 528 486 Q 528 496 512 500 Q 496 496 496 486 Z" fill="#f2a3ae"/>

    <!-- BIG sleepy yawn: wide open oval, dark interior, pink tongue
         curling at the bottom, two tiny teeth at the top -->
    <ellipse cx="512" cy="552" rx="46" ry="42" fill="#7a2e38"/>
    <ellipse cx="512" cy="552" rx="46" ry="42" fill="none" stroke="#b06a4a" stroke-width="3" opacity="0.55"/>
    <!-- tongue, large and clearly visible -->
    <path d="M 482 578 Q 512 556 542 578 Q 540 596 512 596 Q 484 596 482 578 Z" fill="url(#tongue)"/>
    <path d="M 512 578 q 0 8 -2 13" stroke="#d95f73" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.8"/>
    <!-- two tiny upper teeth hanging from the top of the mouth -->
    <path d="M 490 522 L 506 522 L 498 540 Z" fill="#fffdf6"/>
    <path d="M 518 522 L 534 522 L 526 540 Z" fill="#fffdf6"/>
    <!-- soft chin shading under the yawn -->
    <path d="M 484 600 Q 512 612 540 600" stroke="#e3c496" stroke-width="4" stroke-linecap="round" fill="none" opacity="0.6"/>
    <!-- upper lip line above the yawn -->
    <path d="M 484 516 Q 512 508 540 516" stroke="#b06a4a" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.5"/>

    <!-- whiskers: short, soft, rooted at the muzzle beside the nose -->
    <g stroke="#c2a37e" stroke-width="3" stroke-linecap="round" opacity="0.75">
      <path d="M 480 494 Q 438 484 402 474"/>
      <path d="M 478 508 Q 442 506 410 506"/>
      <path d="M 476 522 Q 444 526 414 532"/>
      <path d="M 544 494 Q 586 484 622 474"/>
      <path d="M 546 508 Q 582 506 614 506"/>
      <path d="M 548 522 Q 580 526 610 532"/>
    </g>
    <!-- muzzle dots the whiskers grow from -->
    <g fill="#c2a37e" opacity="0.7">
      <circle cx="484" cy="496" r="2.5"/><circle cx="482" cy="510" r="2.5"/><circle cx="480" cy="524" r="2.5"/>
      <circle cx="540" cy="496" r="2.5"/><circle cx="542" cy="510" r="2.5"/><circle cx="544" cy="524" r="2.5"/>
    </g>
    <!-- blush -->
    <ellipse cx="372" cy="512" rx="26" ry="16" fill="#f7b8a0" opacity="0.55"/>
    <ellipse cx="652" cy="512" rx="26" ry="16" fill="#f7b8a0" opacity="0.55"/>
  </g>

  <!-- ===== paw draped over the box edge ===== -->
  <g>
    <!-- loose strand running from the ball up to the draped paw -->
    <path d="M 826 848 Q 770 800 726 742 Q 700 706 676 676" fill="none" stroke="#d95f55" stroke-width="6" stroke-linecap="round"/>
    <!-- soft shadow of the paw on the box front -->
    <ellipse cx="645" cy="694" rx="52" ry="9" fill="#7a5a33" opacity="0.18"/>
    <!-- right paw gripping the front rim: pad above the rim, toes curling
         below it onto the front face, rim line passing behind the paw -->
    <ellipse cx="645" cy="636" rx="56" ry="38" fill="url(#fur)" stroke="#e3c496" stroke-width="2" transform="rotate(-12 645 636)"/>
    <!-- toes hanging below the rim -->
    <ellipse cx="620" cy="668" rx="13" ry="16" fill="url(#fur)" stroke="#e3c496" stroke-width="2"/>
    <ellipse cx="645" cy="672" rx="13" ry="17" fill="url(#fur)" stroke="#e3c496" stroke-width="2"/>
    <ellipse cx="670" cy="668" rx="13" ry="16" fill="url(#fur)" stroke="#e3c496" stroke-width="2"/>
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
