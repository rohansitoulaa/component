/**
 * Turns an icon component written with Motion into a record: the drawing, the
 * poses its parts move through and the order they are played in. See
 * `src/icons/drawing.ts` for the format.
 *
 * A record plays once and comes to rest, whatever the source does. So motion
 * that repeats for ever is cut to one round here.
 */
import { evaluateIcon, Unsupported } from "./evaluate-tsx.mjs";

const originKeys = ["originX", "originY", "transformOrigin"];
const transforms = new Set(
  "x y translateX translateY scale scaleX scaleY rotate rotateX rotateY rotateZ skewX skewY".split(
    " ",
  ),
);
const turnsAround = /^(rotate|scale|skew)/;

const sides = {
  left: "0%",
  top: "0%",
  center: "50%",
  right: "100%",
  bottom: "100%",
};

/** What a value is when neither the drawing nor a pose says so. */
const untouched = { opacity: 1, pathLength: 1, pathOffset: 0, pathSpacing: 1 };

const tags = new Set(
  "g path circle ellipse rect line polyline polygon text defs pattern clipPath mask".split(
    " ",
  ),
);
/** Everything a drawing may carry, in the order it is written. */
const attributes =
  "id d points x y width height cx cy r rx ry x1 y1 x2 y2 pathLength patternUnits patternTransform clipPath mask fill fillRule clipRule fillOpacity stroke strokeWidth strokeLinecap strokeLinejoin strokeDasharray strokeDashoffset strokeOpacity opacity transform dominantBaseline textAnchor fontSize fontWeight".split(
    " ",
  );
const rootAttributes =
  "viewBox fill stroke strokeWidth strokeLinecap strokeLinejoin".split(" ");
/** A few files leave these out by mistake. Every other icon has them. */
const forgotten = {
  viewBox: "0 0 24 24",
  strokeLinecap: "round",
  strokeLinejoin: "round",
};
/** Which numbers of a shape can move, besides what every shape has. */
const movable = {
  path: ["d"],
  circle: ["cx", "cy", "r"],
  rect: ["width", "height", "rx", "ry"],
  line: ["x1", "x2", "y1", "y2"],
};
const movableAnywhere = new Set(
  "opacity pathLength pathOffset pathSpacing strokeWidth strokeDashoffset strokeOpacity fill fillOpacity".split(
    " ",
  ),
);

function fail(what) {
  throw new Unsupported(what);
}

const isEmpty = (object) => Object.keys(object).length === 0;
const last = (value) => (Array.isArray(value) ? value.at(-1) : value);
const isSame = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** Removes rounding noise, such as 0.30000000000000004. */
function round(value) {
  if (typeof value === "number") return Number(value.toFixed(4));
  if (Array.isArray(value)) return value.map(round);
  return value;
}

/** "45deg" and "3px" are 45 and 3 to Motion. Percentages stay. */
function toNumber(value) {
  if (Array.isArray(value)) return value.map(toNumber);
  const match = String(value).match(/^(-?[\d.]+)(px|deg)?$/);
  if (match) return Number(match[1]);
  return value === "0%" ? 0 : value;
}

function split(target = {}) {
  const { transition, transitionEnd, ...values } = target;
  if (transitionEnd) fail("transitionEnd");
  return { transition, values };
}

/** Lists each timing in a transition: its own, then those for one value. */
function getTimings(transition) {
  return [
    transition,
    ...Object.values(transition).filter(
      (value) => value && typeof value === "object" && !Array.isArray(value),
    ),
  ];
}

function cleanTransition(transition, values) {
  if (!transition) return undefined;
  // One icon wraps its transition in another by mistake.
  const { transition: nested, ...own } = transition;
  const clean = structuredClone({ ...own, ...nested });
  for (const timing of getTimings(clean)) {
    if (timing.repeat === Infinity) {
      const mustReturn =
        ["mirror", "reverse"].includes(timing.repeatType) &&
        !Object.values(values).every(
          (value) => Array.isArray(value) && isSame(value[0], last(value)),
        );
      if (mustReturn) timing.repeat = 1;
      else delete timing.repeat;
    }
    if (!timing.repeat) {
      delete timing.repeat;
      delete timing.repeatType;
      delete timing.repeatDelay;
    }
    if (timing.type === "tween") delete timing.type;
    // A delay worked out from a value that isn't there counts as none.
    if (!timing.delay) delete timing.delay;
    if (!Object.values(values).some(Array.isArray)) delete timing.times;
    for (const [key, value] of Object.entries(timing)) {
      if (typeof value === "number" && !Number.isFinite(value)) {
        fail(`${key} is ${value}`);
      }
      timing[key] = round(value);
    }
  }
  for (const [key, value] of Object.entries(clean)) {
    if (!value || typeof value !== "object" || Array.isArray(value)) continue;
    // A timing for something that doesn't move here says nothing.
    if (!(key in values)) delete clean[key];
    // An empty one still keeps the timing of the rest away.
    else if (isEmpty(value)) clean[key] = { delay: 0 };
  }
  return isEmpty(clean) ? undefined : clean;
}

/** How long a pose takes to reach, in seconds. */
function getLength({ transition = {}, values }) {
  const lengths = Object.entries(values).map(([key, value]) => {
    const timing = transition[key] ?? transition;
    if (timing.type === "spring") fail("waiting for a spring");
    const frames = Array.isArray(value) ? value.length : 1;
    if (!timing.duration && transforms.has(key) && frames <= 2) {
      fail("waiting for a spring");
    }
    const duration = timing.duration ?? (frames > 2 ? 0.8 : 0.3);
    return (timing.delay ?? 0) + duration * ((timing.repeat ?? 0) + 1);
  });
  return Math.max(0, ...lengths);
}

function flatten(node, ancestors = []) {
  if (typeof node === "string") return [];
  return [
    { node, ancestors },
    ...node.children.flatMap((child) => flatten(child, [...ancestors, node])),
  ];
}

/** The point a part turns around, and the box that point is measured in. */
function readOrigin(node, poses, isRoot) {
  const style = { ...node.attrs.style };
  for (const pose of poses) {
    for (const key of originKeys) {
      if (pose[key] === undefined) continue;
      if (style[key] !== undefined && style[key] !== pose[key]) {
        fail("an origin that moves");
      }
      style[key] = pose[key];
    }
  }
  const toLength = (value = "50%") =>
    typeof value === "number" ? `${value * 100}%` : value;
  let words = [toLength(style.originX), toLength(style.originY)];
  if (style.transformOrigin !== undefined) {
    words = style.transformOrigin.split(" ");
    if (words.length === 1) words.push("center");
    // Either word may come first: "top right" and "right top" are the same.
    if (/top|bottom/.test(words[0]) || /left|right/.test(words[1])) {
      words.reverse();
    }
  }
  const [originX, originY] = words.map((word) => sides[word] ?? word);
  if (
    words.length !== 2 ||
    !/^[\d.]+(%|px) [\d.]+(%|px)$/.test(`${originX} ${originY}`)
  ) {
    fail(`the origin ${words.join(" ")}`);
  }

  /* Pixels are meant as places in the drawing. Motion would measure them from
     the corner of the part, so the box has to be named. */
  const hasPixels = /px/.test(originX + originY);
  if (hasPixels && style.transformBox === "fill-box") {
    fail("pixels measured from a part");
  }
  const isPlace = isRoot || hasPixels || style.transformBox === "view-box";
  /* Not as a transformOrigin: Motion drops that from the style of an svg part
     as soon as it moves. */
  return {
    ...(originX !== "50%" && { originX }),
    ...(originY !== "50%" && { originY }),
    ...(isPlace && { transformBox: "view-box" }),
  };
}

const paint = ["stroke", "strokeWidth", "strokeLinecap", "strokeLinejoin"];

function readAttributes({ attrs }, isAnimated, inherited) {
  const result = {};
  const ignored =
    /^(animate|initial|variants|transition|custom|style|className|xmlns)$/;
  for (const name of Object.keys(attrs)) {
    if (ignored.test(name)) continue;
    if (!attributes.includes(name)) fail(`the attribute ${name}`);
  }
  for (const name of attributes) {
    const value = attrs[name];
    if (value === undefined) continue;
    if (!["string", "number"].includes(typeof value)) {
      fail(`the value of ${name}`);
    }
    result[name] = String(value);
  }
  if (result.d && !/^[\sa-zA-Z\d.,+-]+$/.test(result.d)) fail("a strange path");
  // Motion draws the line with dashes of its own.
  if (isAnimated("pathLength")) delete result.strokeDasharray;
  // What only repeats the svg says nothing.
  for (const name of paint) {
    if (result[name] === String(inherited[name])) delete result[name];
  }
  return result;
}

/**
 * What can go back to rest at once, because nobody sees it: a full turn, a
 * pattern moved by a whole tile, and the place of a part that has faded out.
 */
function getUnseenEnd({ tag }, values, resting) {
  const isGone = last(values.opacity) === 0;
  const end = {};
  for (const [key, value] of Object.entries(values)) {
    if (!transforms.has(key)) continue;
    const at = toNumber(resting[key]);
    if (last(value) === at) continue;
    const isFullTurn = key === "rotate" && (last(value) - at) % 360 === 0;
    if (isGone || isFullTurn || tag === "pattern") end[key] = at;
  }
  return end;
}

/** Gives each step a name that is not "normal" and not used yet. */
function nameSteps(steps) {
  if (steps.length === 1) return ["animate"];
  const names = [];
  for (const [index, step] of steps.entries()) {
    const labels = step
      .filter(({ isAwaited }) => isAwaited || index === steps.length - 1)
      .map(({ target }) => target);
    const label = labels.find(
      (name) =>
        typeof name === "string" && name !== "normal" && !names.includes(name),
    );
    names.push(label ?? ["first", "second", "third"][index]);
  }
  return names;
}

export function readMotionIcon(source, fileName) {
  const { root, enter, leave } = evaluateIcon(source, fileName);
  const all = flatten(root);
  const svg = all.find(({ node }) => node.tag === "svg")?.node;
  if (!svg) fail("a component without an svg");
  if (enter.length === 0) fail("an icon that doesn't move");
  const parts = flatten(svg);

  /** Which control moves a part, and the pose it starts in. */
  const controls = new Map();
  for (const { node, ancestors } of parts) {
    const { animate, initial, variants } = node.attrs;
    if (!node.isMotion) continue;
    if (animate !== undefined && animate?.control === undefined) {
      fail("motion without a control");
    }
    const leader = animate
      ? node
      : ancestors.findLast((item) => item.attrs.animate);
    if (!leader || (!variants && !animate)) continue;
    const start =
      initial ?? (animate ? undefined : leader.attrs.initial) ?? undefined;
    controls.set(node, {
      control: leader.attrs.animate.control,
      isOwn: Boolean(animate),
      start: start === false ? undefined : start,
    });
  }

  function resolve(node, target) {
    const { variants = {}, custom } = node.attrs;
    const { isOwn } = controls.get(node);
    let pose;
    if (typeof target === "string") pose = variants[target];
    else if (isOwn) pose = target;
    return typeof pose === "function" ? pose(custom) : pose;
  }

  /** The pose a step gives a part, or nothing when the step leaves it alone. */
  function getPose(node, step) {
    const { control } = controls.get(node);
    const poses = step
      .filter((start) => start.control === control)
      .flatMap(({ target, transition }) => {
        const pose = resolve(node, target);
        if (!pose) return [];
        // A timing given on the spot replaces the one of the pose.
        return [transition ? { ...pose, transition } : pose];
      });
    if (poses.length > 1) fail("two poses at once");
    return poses[0];
  }

  // Going back to rest is what every icon ends with, so it isn't a step.
  const rest = leave.length > 0 ? leave.flat() : enter.at(-1);
  const returns = (step) =>
    step.every(({ control, target }) =>
      rest.some(
        (start) =>
          typeof target === "string" &&
          start.control === control &&
          start.target === target,
      ),
    );
  const steps = returns(enter.at(-1)) ? enter.slice(0, -1) : enter;
  const names = nameSteps(steps);

  const moving = new Map();
  for (const [node, { start }] of controls) {
    const poses = steps.map((step) => getPose(node, step));
    const moved = poses.map((pose) => split(pose));
    const back = getPose(node, rest) ?? {};
    const drawn = split(resolve(node, start)).values;
    const isRoot = node === svg;

    const origin = readOrigin(node, [...poses, back].filter(Boolean), isRoot);
    const keys = new Set(moved.flatMap(({ values }) => Object.keys(values)));
    // The offset is only drawn together with a length.
    if (keys.has("pathOffset")) keys.add("pathLength");
    for (const key of originKeys) keys.delete(key);

    const resting = {};
    for (const key of keys) {
      const inherited = ["fill", "strokeWidth"].includes(key)
        ? svg.attrs[key]
        : undefined;
      const plain =
        drawn[key] ??
        (transforms.has(key) ? undefined : node.attrs[key]) ??
        inherited ??
        untouched[key] ??
        (key.startsWith("scale") ? 1 : 0);
      const value = last(back[key]) ?? plain;
      const isHidden = drawn.opacity === 0;
      if (!isHidden && String(toNumber(value)) !== String(toNumber(plain))) {
        fail(`${key} rests at ${value} but is drawn at ${plain}`);
      }
      resting[key] = value;
    }
    /* What the first pose sets and no other one touches stays that way. Often
       it is a part the author forgot to show. */
    const always = {};
    for (const [key, value] of Object.entries(drawn)) {
      if (keys.has(key) || originKeys.includes(key)) continue;
      const plain =
        node.attrs[key] ??
        svg.attrs[key] ??
        untouched[key] ??
        (key.startsWith("scale") ? 1 : 0);
      if (String(toNumber(value)) === String(toNumber(plain))) continue;
      if (!attributes.includes(key)) fail(`${key} is always ${value}`);
      always[key] = value;
    }
    moving.set(node, {
      origin,
      always,
      resting,
      restingTransition: split(back).transition,
      moved: moved.map((pose, index) => (poses[index] ? pose : undefined)),
    });
  }

  function writeVariants(node) {
    const found = moving.get(node);
    if (!found) return undefined;
    const { resting, restingTransition, moved } = found;
    const poses = [
      { name: "normal", values: resting, transition: restingTransition },
      ...moved.flatMap((pose, index) =>
        pose ? [{ name: names[index], ...pose }] : [],
      ),
    ].map((pose) => ({ ...pose, values: { ...pose.values } }));

    const allowed = movable[node.tag] ?? [];
    const still = {};
    for (const key of Object.keys(resting)) {
      const rename =
        /^translate[XY]$/.test(key) && !(key.at(-1).toLowerCase() in resting)
          ? key.at(-1).toLowerCase()
          : key;
      const isMeaningless =
        !transforms.has(key) &&
        !movableAnywhere.has(key) &&
        !allowed.includes(key);
      const isStill = poses.every(
        ({ values }) =>
          !(key in values) ||
          [values[key]].flat().every((value) => isSame(value, resting[key])),
      );
      const drawsOffset = key === "pathLength" && "pathOffset" in resting;
      if (isStill && !isMeaningless) {
        const plain =
          node.attrs[key] ??
          svg.attrs[key] ??
          untouched[key] ??
          (key.startsWith("scale") ? 1 : 0);
        if (String(toNumber(resting[key])) !== String(toNumber(plain))) {
          if (!attributes.includes(key))
            fail(`${key} stays at ${resting[key]}`);
          still[key] = resting[key];
        }
      }
      if (rename !== key && node.attrs.transition?.[key]) {
        fail(`a timing of the part for ${key}`);
      }
      for (const pose of poses) {
        const { values, transition } = pose;
        if (!(key in values)) continue;
        const value = values[key];
        delete values[key];
        if (isMeaningless || (isStill && !drawsOffset)) continue;
        values[rename] = round(transforms.has(key) ? toNumber(value) : value);
        if (transition?.[key] && rename !== key) {
          pose.transition = { ...transition, [rename]: transition[key] };
        }
      }
    }

    const followers = flatten(node)
      .slice(1)
      .map((item) => controls.get(item.node))
      .filter(Boolean);
    const leads = followers.some(({ isOwn }) => !isOwn);
    const variants = {};
    let hasStagger = false;
    for (const { name, values, transition } of poses) {
      for (const key of originKeys) delete values[key];
      const clean = cleanTransition(transition, values);
      const timed = ["staggerChildren", "delayChildren", "when"].filter(
        (key) => clean?.[key] !== undefined,
      );
      if (timed.length > 0 && !leads) {
        // Each child has its own control, so the timing never reached them.
        for (const key of [...timed, "staggerDirection"]) delete clean[key];
      } else if (timed.length > 0) {
        if (followers.some(({ isOwn }) => isOwn)) fail("a mixed group");
        hasStagger = true;
      }
      const unseen =
        name === "normal" ? {} : getUnseenEnd(node, values, resting);
      variants[name] = {
        ...values,
        ...(clean && !isEmpty(clean)
          ? { transition: clean }
          : // Without one, the timing of the part would be used instead.
            transition &&
            node.attrs.transition && { transition: { delay: 0 } }),
        ...(!isEmpty(unseen) && { transitionEnd: unseen }),
      };
    }
    const isStill = Object.values(variants).every((variant) =>
      Object.keys(variant).every((key) => key.startsWith("transition")),
    );
    found.still = { ...found.always, ...still };
    return isStill && !hasStagger ? undefined : variants;
  }

  function write(node, inherited = svg.attrs) {
    if (typeof node === "string") return node;
    const isRoot = node === svg;
    if (!isRoot && !tags.has(node.tag)) fail(`the element ${node.tag}`);
    const variants = writeVariants(node);
    const poses = Object.values(variants ?? {});
    const isAnimated = (key) => poses.some((pose) => key in pose);
    const turns = poses.some((pose) =>
      Object.keys(pose).some((key) => turnsAround.test(key)),
    );
    const needsDefault = poses.some(
      (pose) =>
        !pose.transition &&
        Object.keys(pose).some((key) => key !== "transitionEnd"),
    );
    const transition =
      variants && needsDefault
        ? cleanTransition(node.attrs.transition, Object.assign({}, ...poses))
        : undefined;
    const attrs = isRoot
      ? {}
      : readAttributes(
          { attrs: { ...node.attrs, ...moving.get(node)?.still } },
          isAnimated,
          inherited,
        );
    const children = node.children
      .filter((child) => moving.get(child)?.always.opacity !== 0)
      .map((child) => write(child, { ...inherited, ...attrs }));

    return {
      tag: isRoot ? "g" : node.tag,
      ...(!isEmpty(attrs) && { attrs }),
      ...(turns &&
        !isEmpty(moving.get(node).origin) && {
          style: moving.get(node).origin,
        }),
      ...(variants && { variants }),
      ...(transition && { transition }),
      ...(children.length > 0 && { children }),
    };
  }

  const drawing = write(svg);
  /* A moving svg would slip away from under the pointer, so what is in it
     moves instead. Then nothing may cut off the corners. */
  const isRootMoving = Boolean(drawing.variants);
  const { className, style, overflow } = svg.attrs;
  const showsOverflow =
    isRootMoving ||
    overflow === "visible" ||
    style?.overflow === "visible" ||
    /\boverflow-visible\b/.test(className);

  const timedSteps = names.map((name, index) => {
    const step = steps[index];
    const isLast = index === steps.length - 1;
    const awaited = step.filter(({ isAwaited }) => isAwaited);
    if (isLast || awaited.length === step.length) return name;
    const lengths = [...controls.keys()].map((node) => {
      const pose = getPose(node, awaited);
      return pose ? getLength(split(pose)) : 0;
    });
    return [name, round(Math.max(...lengths))];
  });

  return {
    svg: Object.fromEntries(
      rootAttributes.map((name) => [
        name,
        String(
          svg.attrs[name] ?? forgotten[name] ?? fail(`an svg without ${name}`),
        ),
      ]),
    ),
    ...(showsOverflow && { overflow: true }),
    ...(!isSame(timedSteps, ["animate"]) && { steps: timedSteps }),
    children: isRootMoving ? [drawing] : drawing.children,
  };
}
