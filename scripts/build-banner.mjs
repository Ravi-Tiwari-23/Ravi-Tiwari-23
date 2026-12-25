import { readFileSync, writeFileSync } from "node:fs";
import gsapPackage from "gsap/dist/gsap.js";

const { gsap } = gsapPackage;

const phrases = [
  "Full-stack development",
  "Backend systems",
  "Cloud delivery",
  "Product engineering",
];
const secondsPerPhrase = 3.5;
const loopDuration = phrases.length * secondsPerPhrase;
const pose = { y: 20, skew: -9, scale: 0.94, opacity: 0, blur: 6 };

// Sample GSAP's easing into declarative CSS so the SVG can animate in an img.
const timeline = gsap.timeline({ paused: true });
timeline
  .to(pose, { y: 0, skew: 0, scale: 1, opacity: 1, blur: 0, duration: 0.72, ease: "power4.out" }, 0)
  .to(pose, { y: -15, skew: 6, scale: 1.03, opacity: 0, blur: 6, duration: 0.55, ease: "power3.in" }, 2.82);

const format = (value) => Number(value.toFixed(3));
const frames = [];
const samples = 84;
for (let frame = 0; frame <= samples; frame++) {
  const time = secondsPerPhrase * frame / samples;
  timeline.seek(Math.min(time, timeline.duration()));
  const percent = format(100 * time / loopDuration);
  frames.push(`      ${percent}% { opacity: ${format(pose.opacity)}; transform: translateY(${format(pose.y)}px) skewX(${format(pose.skew)}deg) scale(${format(pose.scale)}); filter: blur(${format(pose.blur)}px); }`);
}
frames.push("      100% { opacity: 0; }");
timeline.kill();
gsap.ticker.sleep();

const words = phrases.map((phrase, index) => {
  const delay = (loopDuration - index * secondsPerPhrase) % loopDuration;
  return `    <text class="role${index === 0 ? " first" : ""}" style="animation-delay: -${delay}s" x="65" y="348">${phrase}</text>`;
});
const motion = `    <style>
      .role { fill: #a6ffee; font: 600 35px system-ui, "Segoe UI", sans-serif; opacity: 0; transform-origin: 65px 348px; }
      .first { opacity: 1; }
      @media (prefers-reduced-motion: no-preference) {
        .role { animation: role-motion ${loopDuration}s linear infinite; }
      }
      @keyframes role-motion {
${frames.join("\n")}
      }
    </style>
${words.join("\n")}`;

const source = new URL("../assets/profile-banner.svg", import.meta.url);
const output = new URL("../assets/isometric-profile-banner.svg", import.meta.url);
const staticSvg = readFileSync(source, "utf8").replaceAll("\r\n", "\n");
const slot = /    <!-- ROLE_MOTION_START -->[\s\S]*?    <!-- ROLE_MOTION_END -->/;
if (!slot.test(staticSvg)) throw new Error("Missing banner animation markers");
writeFileSync(output, staticSvg.replace(slot, () => motion));
