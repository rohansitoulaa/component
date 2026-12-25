/**
 * Turns a motion given as a formula into the few keyframes that follow it.
 * The eye can't see the difference, and someone can still read and change it.
 */
import { round } from "./paths.mjs";

/** The value of a timing curve, the way Motion and CSS define one. */
export function toCurve([x1, y1, x2, y2]) {
  const at = (a, b, t) =>
    3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t * t * b + t ** 3;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let [low, high] = [0, 1];
    for (let step = 0; step < 30; step++) {
      const middle = (low + high) / 2;
      if (at(x1, x2, middle) < x) low = middle;
      else high = middle;
    }
    return at(y1, y2, (low + high) / 2);
  };
}

/** Goes a little too far and comes back. */
export const overshoot = [0.34, 1.56, 0.64, 1];
export const settleDown = [0.33, 1, 0.68, 1];

const table = (points) => {
  const curve = toCurve(points);
  const values = Array.from({ length: 257 }, (_, index) => curve(index / 256));
  return (x) => {
    const place = Math.min(256, Math.max(0, x * 256));
    const index = Math.min(255, Math.floor(place));
    return (
      values[index] + (values[index + 1] - values[index]) * (place - index)
    );
  };
};
const eases = [
  { ease: "linear", at: (x) => x, cost: 0 },
  { ease: "easeInOut", at: table([0.42, 0, 0.58, 1]), cost: 0 },
  { ease: "easeOut", at: table([0, 0, 0.58, 1]), cost: 0.05 },
  { ease: "easeIn", at: table([0.42, 0, 1, 1]), cost: 0.05 },
  { ease: overshoot, at: table(overshoot), cost: 0.3 },
  { ease: settleDown, at: table(settleDown), cost: 0.3 },
  {
    ease: [0.65, 0, 0.35, 1],
    at: table([0.65, 0, 0.35, 1]),
    cost: 0.3,
  },
];

const perSecond = 240;

/**
 * Follows `getValues(ms)` for a while. `tolerances` says how far off each value
 * may be. `hints` are moments where something starts or ends. A value that
 * jumps gets two keyframes at the same moment.
 */
export function toKeyframes(getValues, ms, leastTolerances, hints = []) {
  const count = Math.max(8, Math.round((ms / 1000) * perSecond));
  const toTime = (index) => (index / count) * ms;
  const all = Array.from({ length: count + 1 }, (_, index) =>
    getValues(toTime(index)),
  );
  const names = Object.keys(leastTolerances).filter((name) =>
    all.some((values) => Math.abs(values[name] - all[0][name]) > 1e-4),
  );
  if (names.length === 0) return undefined;
  // On a long way the eye forgives more.
  const tolerances = Object.fromEntries(
    names.map((name) => {
      const values = all.map((item) => item[name]);
      const range = Math.max(...values) - Math.min(...values);
      return [name, Math.max(leastTolerances[name], range * 0.02)];
    }),
  );

  const jumps = new Set();
  const marks = new Set([0, count]);
  for (const hint of hints) {
    const index = Math.round((hint / ms) * count);
    if (index > 0 && index < count) marks.add(index);
  }
  for (const name of names) {
    const at = (index) => all[Math.min(count, Math.max(0, index))][name];
    let from = at(0);
    let way = 0;
    let turn = 0;
    for (let index = 1; index <= count; index++) {
      const step = Math.abs(at(index) - at(index - 1));
      const around = Math.max(
        Math.abs(at(index - 1) - at(index - 2)),
        Math.abs(at(index + 1) - at(index)),
      );
      if (step > 5 * tolerances[name] && step > 5 * around) {
        jumps.add(index - 1);
        marks.add(index - 1).add(index);
      }
      // The furthest point before it turns back is where a keyframe belongs.
      const isFurther =
        way >= 0 ? at(index) >= at(turn) : at(index) <= at(turn);
      if (way === 0 && Math.abs(at(index) - from) > tolerances[name] / 2) {
        way = Math.sign(at(index) - from);
        turn = index;
      } else if (way !== 0 && isFurther) {
        turn = index;
      } else if (
        way !== 0 &&
        Math.abs(at(index) - at(turn)) > tolerances[name]
      ) {
        marks.add(turn);
        way = -way;
        from = at(turn);
        turn = index;
      }
    }
  }
  const spacing = Math.max(2, Math.floor(count / 28));
  for (let index = spacing; index < count; index += spacing) marks.add(index);
  const places = [...marks].sort((a, b) => a - b);

  function fit(from, to) {
    if (to - from === 1 && jumps.has(from)) return { cost: 0.2, jump: true };
    for (const jump of jumps) if (jump >= from && jump < to) return undefined;
    let best;
    for (const { ease, at, cost } of eases) {
      let worst = 0;
      for (let index = from + 1; index < to && worst <= 1; index++) {
        const part = at((index - from) / (to - from));
        for (const name of names) {
          const [a, b] = [all[from][name], all[to][name]];
          const off = Math.abs(a + (b - a) * part - all[index][name]);
          worst = Math.max(worst, off / tolerances[name]);
        }
      }
      const total = 1 + cost + worst * 0.2;
      if (worst <= 1 && (!best || total < best.cost)) {
        best = { cost: total, ease };
      }
    }
    return best;
  }

  /* The cheapest way from the start to each place, by what it costs to come
     from every earlier one. */
  const ways = [{ cost: 0 }];
  for (let to = 1; to < places.length; to++) {
    for (let from = to - 1; from >= 0; from--) {
      const isNext = from === to - 1;
      const found = fit(places[from], places[to]) ?? (isNext && { cost: 3 });
      if (!found) continue;
      const cost = ways[from].cost + found.cost;
      if (!ways[to] || cost < ways[to].cost) {
        ways[to] = { cost, from, ease: found.ease ?? "linear", ...found, cost };
      }
    }
  }
  const chosen = [];
  for (let at = places.length - 1; at > 0; at = ways[at].from) {
    chosen.unshift({ place: places[at], ...ways[at] });
  }
  const times = [0];
  const easing = [];
  const frames = [all[0]];
  const rest = all[count];
  /* A value that is as good as at rest, or as good as the one before it, is
     written as that. */
  function tidy(values, before) {
    return Object.fromEntries(
      Object.entries(values).map(([name, value]) => {
        const near = (other) =>
          Math.abs(value - other) < (tolerances[name] ?? 0) / 3;
        const same = [rest[name], before[name]].find(near);
        return [name, same ?? value];
      }),
    );
  }
  for (const { place, ease, jump } of chosen) {
    times.push(jump ? times.at(-1) : round(place / count));
    easing.push(ease);
    frames.push(tidy(all[place], frames.at(-1)));
  }
  return { names, times, easing, frames };
}
