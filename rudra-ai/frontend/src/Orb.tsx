import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

// A rotating shell sampled at regular latitudes. Splitting the wave into
// longitude and latitude terms keeps the inner rendering loop inexpensive.
function render(
  canvas: HTMLCanvasElement,
  still: boolean,
  clock: { current: number },
) {
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) return;
  const bloom = document.createElement("canvas");
  bloom.width = bloom.height = 150;
  const blur = bloom.getContext("2d")!;
  const size = canvas.width,
    center = size * 0.5,
    tau = 2 * Math.PI;
  const frame = context.createImageData(size, size);
  const pixels = frame.data;
  let seed = 437;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const dust = Array.from({ length: 5200 }, () => {
    const a = rand() * tau,
      r = 0.45 + 0.55 * rand();
    return [
      Math.cos(a) * r,
      Math.sin(a) * r,
      rand() ** 6 * 226 + 20,
      rand() * tau,
    ];
  });
  let pointerX = 0,
    pointerY = 0,
    tiltX = 0,
    tiltY = 0;
  function point(e: PointerEvent) {
    const pos = canvas.getBoundingClientRect();
    pointerX = (e.clientX - pos.left) / pos.width - 0.5;
    pointerY = (e.clientY - pos.top) / pos.height - 0.5;
  }
  function reset() {
    pointerX = pointerY = 0;
  }
  const cols = 510,
    rows = 235;
  const points = Array.from({ length: cols }, (_, j) => {
    const a = (j / cols) * tau;
    return [
      Math.cos(a),
      Math.sin(a),
      Math.sin(a * 3 + 0.5),
      Math.cos(a * 3 + 0.5),
      Math.sin(a * 2),
      Math.cos(a * 2),
    ];
  });
  const noise = Float32Array.from({ length: rows * cols }, () => rand() ** 4);
  function add(i: number, r: number, g: number, b: number) {
    pixels[i] += r;
    pixels[i + 1] += g;
    pixels[i + 2] += b;
  }
  function draw(t: number) {
    tiltX += (pointerX - tiltX) * 0.09;
    tiltY += (pointerY - tiltY) * 0.09;
    new Uint32Array(pixels.buffer).fill(0xff000000);
    for (const [x, y, bright, phase] of dust) {
      const v = bright * (0.65 + 0.35 * Math.sin(phase + 2 * t));
      const i =
        4 *
        (Math.floor(center * (1 + x)) + size * Math.floor(center * (1 + y)));
      add(i, v * 0.52, v * 0.78, v);
      if (v > 135) {
        add(i + 4, 20, 55, 75);
        add(i + 4 * size, 20, 55, 75);
      }
    }
    const ax = 0.44 + 0.17 * Math.sin(t * 0.65) + tiltY * 0.83,
      az = -0.48 + tiltX * 0.32 + 0.11 * Math.sin(t * 0.32);
    const ca = Math.cos(ax),
      sa = Math.sin(ax),
      cb = Math.cos(az),
      sb = Math.sin(az);
    for (let k = 0; k < rows; k++) {
      const u = k / (rows - 1),
        v = (u - 0.5) * Math.PI;
      const sv = Math.sin(v),
        cv = Math.cos(v);
      const a = v * 3.4 + t * 0.52 + tiltX * 1.7,
        b = v * 5.7 - t * 0.41 + 1.1;
      const s1 = Math.sin(a),
        c1 = Math.cos(a),
        s2 = Math.sin(b),
        c2 = Math.cos(b);
      const intensity =
        (0.44 + 0.56 * Math.pow(Math.cos(v * 5.3 + 0.4), 4)) *
        (k % 9 === 0 ? 1.46 : 1);
      for (let j = 0; j < cols; j++) {
        const p = points[j],
          n = noise[k * cols + j];
        const w1 = s1 * p[3] + c1 * p[2],
          w2 = s2 * p[5] + c2 * p[4];
        const ripple = (0.14 * w1 + 0.08 * w2) * cv;
        const r = 0.607 + ripple + 0.005 * n,
          x = r * cv * p[0],
          y = r * sv + 0.105 * w2 * cv,
          z = r * cv * p[1];
        const ry = y * ca - z * sa,
          depth = y * sa + z * ca;
        const xx = x * cb - ry * sb,
          yy = x * sb + ry * cb;
        const X = center * (1 + xx),
          Y = center * (1 + yy);
        const ix = X | 0,
          iy = Y | 0,
          dx = X - ix,
          dy = Y - iy,
          i = 4 * (ix + iy * size);
        const power = intensity * (1.35 + depth * 0.78) * (0.61 + n * 1.7);
        const cool = Math.max(
          0,
          Math.min(1, 0.39 - yy * 0.76 - xx * 0.54 + w1 * 0.24),
        );
        const red = (13 + 22 * Math.max(0, yy - xx)) * power,
          green = (24 + 99 * cool) * power,
          blue = 160 * power;
        const f = (1 - dx) * (1 - dy),
          g = dx * (1 - dy),
          h = (1 - dx) * dy,
          l = dx * dy;
        add(i, red * f, green * f, blue * f);
        add(i + 4, red * g, green * g, blue * g);
        add(i + 4 * size, red * h, green * h, blue * h);
        add(i + 4 * size + 4, red * l, green * l, blue * l);
      }
    }
    context!.putImageData(frame, 0, 0);
    blur.drawImage(canvas, 0, 0, 150, 150);
    context!.save();
    context!.globalCompositeOperation = "screen";
    context!.filter = "blur(13px)";
    context!.globalAlpha = 0.58;
    context!.drawImage(bloom, 0, 0, size, size);
    context!.restore();
  }
  let id = 0,
    last = 0,
    elapsed = clock.current;
  function loop(ms: number) {
    if (ms - last > 39) {
      elapsed += Math.min(ms - last, 60) / 1000;
      last = ms;
      clock.current = elapsed;
      draw(elapsed);
    }
    id = requestAnimationFrame(loop);
  }
  draw(elapsed);
  if (still) return;
  const watch = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(id);
    if (entry.isIntersecting) id = requestAnimationFrame(loop);
  });
  watch.observe(canvas);
  canvas.addEventListener("pointermove", point);
  canvas.addEventListener("pointerleave", reset);
  return () => {
    watch.disconnect();
    cancelAnimationFrame(id);
    canvas.removeEventListener("pointermove", point);
    canvas.removeEventListener("pointerleave", reset);
  };
}

export function Orb({ suspended }: { suspended: boolean }) {
  const clock = useRef(0);
  const ref = useRef<HTMLCanvasElement>(null);
  const [still, setStill] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(
    () => render(ref.current!, still || suspended, clock),
    [still, suspended],
  );
  return (
    <div className="orb">
      <canvas ref={ref} width="850" height="850" aria-hidden="true" />
      <div className="portrait">
        <img
          src="./rudra.webp"
          alt="Rudra Shekhar Pandey"
          fetchPriority="high"
        />
      </div>
      <button
        className="pause"
        aria-label={
          still ? "Play particle animation" : "Pause particle animation"
        }
        onClick={() => setStill(!still)}
      >
        {still ? <Play size={14} /> : <Pause size={14} />}
      </button>
    </div>
  );
}
