/** A spring described by damping ratio and response; retargeting keeps velocity. */
export function spring(onFrame: (x: number) => void) {
  let x = 0, v = 0, to = 0, k = 0, c = 0, raf = 0, last = 0;
  let done: (() => void) | undefined;

  const tick = (now: number) => {
    let dt = Math.min((now - last) / 1000, 0.064);
    last = now;
    while (dt > 0) {
      const h = Math.min(dt, 0.004);
      v += (-k * (x - to) - c * v) * h;
      x += v * h;
      dt -= h;
    }
    if (Math.abs(x - to) < 0.4 && Math.abs(v) < 8) {
      x = to;
      v = 0;
      raf = 0;
      onFrame(x);
      done?.();
      return;
    }
    onFrame(x);
    raf = requestAnimationFrame(tick);
  };

  return {
    go(from: number, target: number, velocity = 0, damping = 1, response = 0.4, end?: () => void) {
      cancelAnimationFrame(raf);
      x = from;
      to = target;
      v = velocity;
      done = end;
      k = ((2 * Math.PI) / response) ** 2;
      c = (4 * Math.PI * damping) / response;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    },
    stop() {
      cancelAnimationFrame(raf);
      raf = 0;
    },
    get moving() {
      return raf !== 0;
    },
  };
}

/** Where a flick would come to rest. */
export const project = (v: number, rate = 0.998) => ((v / 1000) * rate) / (1 - rate);

/** Progressive resistance past an edge. */
export const rubber = (over: number, size: number) =>
  (over * size * 0.55) / (size + 0.55 * Math.abs(over));

export type Samples = { p: number; t: number }[];

export function track(samples: Samples, p: number) {
  samples.push({ p, t: performance.now() });
  if (samples.length > 5) samples.shift();
}

export function velocity(samples: Samples) {
  const a = samples[0];
  const b = samples[samples.length - 1];
  if (!a || b.t <= a.t || performance.now() - b.t >= 90) return 0;
  return ((b.p - a.p) / (b.t - a.t)) * 1000;
}

export const prefersCalm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
