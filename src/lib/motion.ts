// Movement that CSS cannot do alone. Nothing moves for people who asked their device for less motion.
// A page may let them start its own animations (data-motion on the root).
export const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches && document.documentElement.dataset.motion !== "on";

/** Leans an element towards the pointer, with a light that follows it (--gx and --gy place the light). */
export function tilt(element: HTMLElement, degrees = 7) {
  if (still() || !matchMedia("(hover: hover) and (pointer: fine)").matches || element.dataset.tilt) return;
  element.dataset.tilt = "on";
  let frame = 0;
  element.addEventListener("pointermove", (event) => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const box = element.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width;
      const y = (event.clientY - box.top) / box.height;
      element.style.setProperty("--ry", `${(x - 0.5) * degrees}deg`);
      element.style.setProperty("--rx", `${(0.5 - y) * degrees}deg`);
      element.style.setProperty("--gx", `${x * 100}%`);
      element.style.setProperty("--gy", `${y * 100}%`);
    });
  });
  element.addEventListener("pointerleave", () => {
    cancelAnimationFrame(frame);
    for (const name of ["--rx", "--ry", "--gx", "--gy"]) element.style.removeProperty(name);
  });
}

/** A burst of paper over the page that cleans up after itself. */
export function confetti(colors: readonly string[], from?: Element) {
  if (still()) return;
  const canvas = Object.assign(document.createElement("canvas"), { width: innerWidth, height: innerHeight });
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:200";
  document.body.append(canvas);
  const g = canvas.getContext("2d")!;
  const box = from?.getBoundingClientRect();
  const cx = box ? box.left + box.width / 2 : innerWidth / 2;
  const cy = box ? Math.min(Math.max(box.top + box.height / 3, 120), innerHeight * 0.6) : innerHeight / 3;
  const pieces = Array.from({ length: innerWidth < 600 ? 70 : 120 }, (_, i) => {
    const angle = Math.random() * Math.PI * 2;
    const speed = 3 + Math.random() * 9;
    return { x: cx, y: cy, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 5, w: 5 + Math.random() * 6, h: 8 + Math.random() * 8, turn: Math.random() * 6, spin: (Math.random() - 0.5) * 0.3, color: colors[i % colors.length] };
  });
  const start = performance.now();
  let last = start;
  const draw = (now: number) => {
    const step = Math.min((now - last) / 16.7, 3);
    last = now;
    const age = (now - start) / 2400;
    if (age >= 1) return canvas.remove();
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.globalAlpha = age > 0.7 ? (1 - age) / 0.3 : 1;
    for (const piece of pieces) {
      piece.vx *= 0.985 ** step;
      piece.vy = piece.vy * 0.985 ** step + 0.2 * step;
      piece.x += piece.vx * step;
      piece.y += piece.vy * step;
      piece.turn += piece.spin * step;
      g.save();
      g.translate(piece.x, piece.y);
      g.rotate(piece.turn);
      // Seen on edge at times, as paper turning in the air.
      g.scale(1, Math.abs(Math.cos(piece.turn * 1.7)));
      g.fillStyle = piece.color;
      g.fillRect(-piece.w / 2, -piece.h / 2, piece.w, piece.h);
      g.restore();
    }
    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
  // A page in the background draws no frames.
  setTimeout(() => canvas.remove(), 4000);
}
