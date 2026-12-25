/**
 * How the magpie in the logo moves. Units are those of the original drawing,
 * where the bird is 1323 wide. Every value follows a spring or a running
 * phase, so a hover can start or end at any moment without a jump.
 */

export type BirdPart =
  | "bird"
  | "tail"
  | "body"
  | "legFar"
  | "legNear"
  | "fold"
  | "arm"
  | "hand"
  | "armFar"
  | "handFar";

/** Hidden at rest, when the folded wing shows instead. */
export const openWings: BirdPart[] = ["hand", "arm", "handFar", "armFar"];

type Parts = Record<BirdPart, SVGGElement>;

const shoulder = { x: 1180, y: 440 };
const wrist = { x: 1130, y: 190 };
const crouchMs = 130;
const crouchDepth = 42;
const riseHeight = 150;
const beatsPerSecond = 4;

class Spring {
  value = 0;
  speed = 0;

  step(target: number, stiffness: number, damping: number, dt: number) {
    this.speed +=
      ((target - this.value) * stiffness - this.speed * damping) * dt;
    this.value += this.speed * dt;
  }

  /** `scale` is a change too small to see. */
  isStill(scale: number) {
    return Math.abs(this.value) < scale && Math.abs(this.speed) < scale * 10;
  }
}

function fade(from: number, to: number, value: number) {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

export class Flight {
  private rise = new Spring();
  private crouch = new Spring();
  private open = new Spring();
  private tuck = new Spring();
  private tail = new Spring();
  private phase = 0;
  private crouchLeft = 0;
  private wasPlaying = false;

  constructor(private parts: Parts) {}

  /** Moves the bird on by `dt` seconds. Returns false once it is at rest. */
  step(playing: boolean, dt: number) {
    if (playing && !this.wasPlaying && this.rise.value < 10) {
      this.crouchLeft = crouchMs / 1000;
    }
    this.wasPlaying = playing;

    // Springs stay stable when a slow frame is split up.
    const slices = Math.ceil(dt / 0.008);
    for (let i = 0; i < slices; i++) this.advance(playing, dt / slices);

    if (!playing && this.isAtRest()) {
      this.rest();
      return false;
    }
    this.draw();
    return true;
  }

  rest() {
    for (const part of Object.values(this.parts)) {
      part.removeAttribute("transform");
    }
    this.parts.fold.removeAttribute("opacity");
    for (const name of openWings) this.parts[name].setAttribute("opacity", "0");
    for (const spring of [
      this.rise,
      this.crouch,
      this.open,
      this.tuck,
      this.tail,
    ]) {
      spring.value = spring.speed = 0;
    }
    this.phase = 0;
    this.wasPlaying = false;
  }

  private isAtRest() {
    return (
      this.rise.isStill(1) &&
      this.crouch.isStill(0.02) &&
      this.open.isStill(0.01) &&
      this.tuck.isStill(0.01) &&
      this.tail.isStill(0.1)
    );
  }

  private advance(playing: boolean, dt: number) {
    const { rise, crouch, open, tuck, tail } = this;
    const crouching = playing && this.crouchLeft > 0;
    if (crouching) this.crouchLeft -= dt;
    const flying = playing && !crouching;

    if (flying) rise.step(riseHeight, 130, 17, dt);
    else rise.step(0, 95, 17, dt);

    // Touching down: the legs take the rest of the fall.
    if (rise.value < 0) {
      crouch.speed += Math.min(9, -rise.speed / 28);
      tail.speed += 70;
      rise.value = rise.speed = 0;
    }

    crouch.step(crouching ? 1 : 0, 520, 30, dt);
    const wings = flying ? 1 : crouching ? 0.6 : rise.value > 45 ? 0.85 : 0;
    open.step(wings, 320, 34, dt);
    tuck.step(flying && rise.value > 25 ? 1 : 0, 190, 21, dt);

    const turn = Math.PI * 2;
    if (crouching) {
      // Wings go up first, so that lift-off begins with a full downstroke.
      if (open.value < 0.1) this.phase = 0;
      const top = Math.ceil(this.phase / turn) * turn;
      this.phase = Math.min(top, this.phase + 30 * dt);
    } else if (open.value > 0.02) {
      const climbing = flying ? 1 - rise.value / riseHeight : 0;
      const pace = beatsPerSecond + 1.5 * Math.max(0, climbing);
      this.phase += turn * pace * dt;
    }

    const sway = 5 * Math.cos(this.phase - 1.2);
    tail.step(
      flying ? 10 + sway : crouching ? -5 : 0,
      flying ? 240 : 150,
      18,
      dt,
    );
  }

  private draw() {
    const { parts, phase } = this;
    const rise = this.rise.value;
    const crouch = this.crouch.value;
    const open = Math.max(0, this.open.value);
    const tuck = this.tuck.value;
    const height = Math.min(1, rise / riseHeight);

    // The body goes up as the wings push down.
    const bob = 30 * height * Math.cos(phase - 3.7);
    const drop = crouch * crouchDepth;
    const pitch =
      -12 * height + 4 * crouch + 1.8 * height * Math.cos(phase - 0.6);
    parts.bird.setAttribute(
      "transform",
      `translate(0 ${drop - rise - bob}) rotate(${pitch} 1000 640)`,
    );
    parts.tail.setAttribute("transform", `rotate(${this.tail.value} 790 690)`);

    // On the ground the legs bend by as much as the body sinks.
    const swing = 3 * height * Math.cos(phase - 2);
    const bend = 1 - drop / 160;
    this.drawLeg(parts.legNear, 1018, 772, 78 * tuck + swing - pitch, bend);
    this.drawLeg(parts.legFar, 897, 765, 66 * tuck + swing - pitch, bend);

    const folded = 1 - fade(0.2, 0.42, open);
    parts.fold.setAttribute("opacity", String(folded));
    parts.fold.setAttribute(
      "transform",
      `translate(1220 410) rotate(${75 * open}) scale(${1 - 0.7 * open}) translate(-1220 -410)`,
    );

    this.drawWing(parts.arm, parts.hand, phase, open, 0);
    this.drawWing(parts.armFar, parts.handFar, phase - 0.3, open, 1);
  }

  private drawLeg(
    leg: SVGGElement,
    x: number,
    y: number,
    angle: number,
    bend: number,
  ) {
    const length = bend * (1 - 0.3 * Math.max(0, this.tuck.value));
    leg.setAttribute(
      "transform",
      `translate(${x} ${y}) rotate(${angle}) scale(1 ${length}) translate(${-x} ${-y})`,
    );
  }

  /** The wing turns at the shoulder, and its outer half follows at the wrist. */
  private drawWing(
    arm: SVGGElement,
    hand: SVGGElement,
    phase: number,
    open: number,
    far: number,
  ) {
    // Down is quicker than up.
    const beat = phase - 0.25 * Math.cos(phase);
    const armLift = open * (0.13 + 0.87 * Math.cos(beat));
    const handLift = open * (0.1 + 0.9 * Math.cos(beat - 0.6));
    const reach = 0.8 + 0.3 * open;
    const x = shoulder.x + far * 45;
    const y = shoulder.y - far * 25;
    const handX = x + (wrist.x - shoulder.x) * reach;
    const handY = y + (wrist.y - shoulder.y) * armLift;
    const opacity = String(fade(0.08, 0.3, open));

    arm.setAttribute("opacity", opacity);
    hand.setAttribute("opacity", opacity);
    arm.setAttribute(
      "transform",
      `translate(${x} ${y}) scale(${reach} ${armLift}) translate(${-shoulder.x} ${-shoulder.y})`,
    );
    hand.setAttribute(
      "transform",
      `translate(${handX} ${handY}) scale(${reach} ${handLift}) translate(${-wrist.x} ${-wrist.y})`,
    );
  }
}
