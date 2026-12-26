"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { cn } from "@/lib/utils";

/* ------------------------------ useMoving ------------------------------ */

export type MovingList = { id: string; items: readonly string[] };
/** `index` is counted without the one that moves. */
export type MovingPlace = { list: string; index: number };
export type Moved = { id: string; from: MovingPlace; to: MovingPlace };
/** Nothing if it is saved. A reason, or "" for none, if it isn't. */
export type MoveAnswer = void | { refused: string };

export type MoveState =
  | "saving"
  | "saved"
  | "refused"
  /** No answer came, so nobody knows. */
  | "unknown"
  | "checking"
  | "checkFailed";

/** What is read out about it. */
export type MovingNews = {
  what:
    | "held"
    | "over"
    | "landed"
    | "back"
    /** The server has it somewhere else, or was asked where. */
    | "changed"
    | "gone"
    | "refused"
    | "unknown"
    | "checkFailed";
  id: string;
  from: MovingPlace;
  to: MovingPlace;
  /** How many there are where it is now, with itself. */
  count: number;
  /** Why it can't be put there. "" if nobody said why. */
  refused?: string;
};

export type MovingOptions = {
  /** What the server knows, in order. */
  lists: readonly MovingList[];
  /** Saves a move. Give it the place and not a step, so that twice is the same as once. Let the promise fail only if no answer came. */
  onMove: (
    moved: Moved,
    lists: readonly MovingList[],
  ) => MoveAnswer | Promise<MoveAnswer>;
  /** Asks the server where it is, and puts that into `lists` before the promise is done. */
  onCheck?: (id: string) => Promise<unknown>;
  /** Turns news into a sentence for screen readers. */
  say: (news: MovingNews) => string | undefined;
  canMove?: (id: string) => boolean;
  /** Stays where it is, and nothing passes it. */
  isWall?: (id: string) => boolean;
  /** `true`, or why it can't go there. */
  canLand?: (id: string, list: string) => true | string;
  /** What lifts it: a part of it at once, or all of it, on touch after 300 ms. */
  lift?: "handle" | "item";
  /** Draws `held` at each place it passes, for numbers that change with it. Without it only when it comes to another list, which keeps 200 cards quick. */
  drawsPlaces?: boolean;
  /** The app sorts, so only the list can be chosen. */
  isSorted?: boolean;
  /** Called when one goes back or turns out to be elsewhere, for views that show one list at a time. */
  onReturn?: (id: string, list: string, wanted: string) => void;
  /** Looks of the one that is held. */
  heldClassName?: string;
  /** After so long without an answer, nobody knows. In milliseconds. */
  patience?: number;
};

type Move = Moved & {
  key: number;
  /** The one it follows there. It holds when others come and go. */
  after: string | undefined;
  /** What it followed at the server when it was moved. */
  followed: string | undefined;
  /** Where the server had it then. */
  origin: string;
  state: MoveState | "done";
  reason?: string;
  isSent: boolean;
  /** The server's order counts again. */
  isOver: boolean;
};

type Held = {
  id: string;
  from: MovingPlace;
  to: MovingPlace;
  refused?: string;
};

type Snapshot = { moves: readonly Move[]; held: Held | null };

const find = (
  lists: readonly MovingList[],
  id: string,
): MovingPlace | undefined => {
  for (const list of lists) {
    const index = list.items.indexOf(id);
    if (index !== -1) return { list: list.id, index };
  }
};
const follows = (lists: readonly MovingList[], { list, index }: MovingPlace) =>
  lists.find(({ id }) => id === list)?.items[index - 1];

/** The server's order with the moves it hasn't answered yet. Each one is taken out before it is put in, so it is there exactly once. */
function apply(lists: readonly MovingList[], moves: readonly Move[]) {
  let all = lists;
  for (const { id, to, after, isOver } of moves) {
    if (isOver || !find(all, id) || !all.some((each) => each.id === to.list))
      continue;
    all = all.map((list) => {
      const isTarget = list.id === to.list;
      if (!isTarget && !list.items.includes(id)) return list;
      const items = list.items.filter((each) => each !== id);
      if (isTarget) {
        const at = after === undefined ? -1 : items.indexOf(after);
        const index =
          after !== undefined && at === -1
            ? Math.min(to.index, items.length)
            : at + 1;
        items.splice(index, 0, id);
      }
      return { ...list, items };
    });
  }
  return all;
}

/** Whether the server has put it somewhere else since it was moved. */
function hasNews(move: Move, lists: readonly MovingList[]) {
  const place = find(lists, move.id);
  if (!place || place.list !== move.origin) return true;
  return (
    move.origin === move.to.list && follows(lists, place) !== move.followed
  );
}

const ease = "cubic-bezier(0.77, 0, 0.175, 1)";
const stepAside = 200;
/** How far a mouse moves before it drags, and a finger before it scrolls. */
const slop = 5;
const holdSlop = 8;
const holdTime = 300;
/** So close to an edge it scrolls, up to so many pixels a second. */
const edge = 64;
const topSpeed = 1100;

const isCalm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

type Measured = {
  id: string;
  element: HTMLElement;
  /** All of it but the held one, as if that weren't there. */
  others: {
    id: string;
    element: HTMLElement;
    closed: number;
    shift: number;
    height: number;
  }[];
  /** Where it can go, from the top of the list. */
  slots: number[];
  first: number;
  last: number;
  scrollers: HTMLElement[];
};

type Drag = {
  id: string;
  pointer: number;
  from: MovingPlace;
  to: MovingPlace;
  refused?: string;
  clone: HTMLElement;
  /** Where the copy was at first, and where the pointer took hold of it. */
  left: number;
  top: number;
  height: number;
  gap: number;
  start: { x: number; y: number };
  at: { x: number; y: number };
  /** The last few places of the pointer, for its speed. */
  trail: { x: number; y: number; time: number }[];
  lists: Measured[];
  frame: number;
  lastFrame: number;
  /** Parts of pixels, because scrolling only knows whole ones. */
  carry: { x: number; y: number };
};

/** Everything that isn't drawing. It writes to the elements itself, because a
    state for each move of a finger would draw 200 cards 60 times a second. */
function createMover(draw: (snapshot: Snapshot) => void) {
  let options: MovingOptions;
  let root: HTMLElement | null = null;
  let status: HTMLElement | null = null;
  let moves: readonly Move[] = [];
  let held: Held | null = null;
  let drag: Drag | null = null;
  /** The copy on its way to its place. */
  let settling: { id: string; clone: HTMLElement; end: () => void } | null =
    null;
  /** Those on their way after a change. */
  const gliding = new Set<Animation>();
  let running: number | null = null;
  let lastKey = 0;
  let wasDragged = false;
  /** Stops waiting for a hold or the first few pixels. */
  let letGo: (() => void) | null = null;
  let sayTimer = 0;
  const timers = new Set<number>();

  const redraw = () => draw({ moves, held });
  const later = (run: () => void, time: number) => {
    const timer = window.setTimeout(() => {
      timers.delete(timer);
      run();
    }, time);
    timers.add(timer);
    return timer;
  };
  const getShown = () => apply(options.lists, moves);
  const getItem = (id: string) =>
    root?.querySelector<HTMLElement>(
      `[data-moving-item="${CSS.escape(id)}"]`,
    ) ?? null;
  const getHandle = (id: string) =>
    root?.querySelector<HTMLElement>(
      `[data-moving-handle="${CSS.escape(id)}"]`,
    ) ?? null;
  const getItems = () => [
    ...(root?.querySelectorAll<HTMLElement>("[data-moving-item]") ?? []),
  ];

  /* What is said */

  function say(text: string | undefined, wait = 0) {
    clearTimeout(sayTimer);
    if (!status || !text) return;
    if (wait === 0) status.textContent = "";
    // The same words again are only read when they were gone for a moment.
    sayTimer = window.setTimeout(() => {
      if (status) status.textContent = text;
    }, wait || 40);
  }
  const tell = (
    what: MovingNews["what"],
    { id, from, to, refused }: Held,
    wait?: number,
  ) => {
    const items = getShown().find((each) => each.id === to.list)?.items ?? [];
    say(
      options.say({
        what,
        id,
        from,
        to,
        refused,
        count: items.length + (items.includes(id) ? 0 : 1),
      }),
      wait,
    );
  };

  /* Drawing a change without anything jumping or losing the focus */

  const isInSight = ({ top, bottom, width }: DOMRect) =>
    width > 0 && bottom > -200 && top < innerHeight + 200;
  const snapshot = () =>
    new Map(
      getItems().map((each) => [
        each.dataset.movingItem!,
        each.getBoundingClientRect(),
      ]),
    );
  /** From where they were to where they are now. On top of whatever else moves them. */
  function glide(before: Map<string, DOMRect>, except?: string) {
    if (isCalm()) return;
    const changed = getItems().flatMap((element) => {
      const id = element.dataset.movingItem!;
      const old = before.get(id);
      if (!old || id === except) return [];
      const now = element.getBoundingClientRect();
      const x = old.left - now.left;
      const y = old.top - now.top;
      const isStill = Math.abs(x) < 0.5 && Math.abs(y) < 0.5;
      const isHidden = old.width === 0 || now.width === 0;
      return isStill || isHidden || !(isInSight(old) || isInSight(now))
        ? []
        : [{ element, x, y }];
    });
    for (const { element, x, y } of changed) {
      const animation = element.animate(
        [
          { transform: `translate(${x}px, ${y}px)` },
          { transform: "translate(0, 0)" },
        ],
        { duration: stepAside, easing: ease, composite: "add" },
      );
      gliding.add(animation);
      animation.onfinish = () => gliding.delete(animation);
    }
  }

  const stops = "a[href], button, input, select, textarea";
  /** Draws at once. What had the focus has it again, wherever its card went. */
  function commit(change: () => void) {
    const focused = document.activeElement;
    const item = focused?.closest<HTMLElement>("[data-moving-item]");
    const id = root?.contains(focused) ? item?.dataset.movingItem : undefined;
    const isHandle = Boolean(focused?.closest("[data-moving-handle]"));
    const at = item ? [...item.querySelectorAll(stops)].indexOf(focused!) : -1;
    flushSync(() => {
      change();
      redraw();
    });
    if (!id || (focused?.isConnected && document.activeElement === focused))
      return;
    const again = getItem(id);
    const same = isHandle
      ? getHandle(id)
      : again?.querySelectorAll<HTMLElement>(stops)[at];
    (same ?? getHandle(id))?.focus({ preventScroll: true });
  }

  /* Saving, one after the other, so that an older order never comes last */

  const set = (key: number, change: Partial<Move>) => {
    moves = moves.map((move) =>
      move.key === key ? { ...move, ...change } : move,
    );
  };

  function pump() {
    if (running !== null) return;
    const next = moves.find(
      ({ state, isSent }) => state === "saving" && !isSent,
    );
    if (!next) return;
    const { key } = next;
    set(key, { isSent: true });
    let answer: MoveAnswer | Promise<MoveAnswer>;
    try {
      const { id, from, to } = next;
      answer = options.onMove({ id, from, to }, getShown());
    } catch (error) {
      answer = Promise.reject(error);
    }
    if (!(answer instanceof Promise)) {
      finish(key, answer, true);
      return pump();
    }
    running = key;
    const goOn = () => {
      if (running !== key) return;
      running = null;
      pump();
    };
    const timer = later(() => {
      lose(key);
      goOn();
    }, options.patience ?? 20_000);
    answer
      .then(
        (result) => finish(key, result),
        () => lose(key),
      )
      .finally(() => {
        clearTimeout(timer);
        timers.delete(timer);
        goOn();
      });
    redraw();
  }

  function finish(key: number, answer: MoveAnswer, isAtOnce = false) {
    const move = moves.find((each) => each.key === key);
    // It has been moved again since, and that one's answer counts.
    if (!move || !root) return;
    if (answer && typeof answer.refused === "string") {
      refuse(key, answer.refused);
      return;
    }
    const isOver = hasNews(move, options.lists);
    commit(() => set(key, { state: isAtOnce ? "done" : "saved", isOver }));
    if (!isAtOnce)
      later(() => {
        set(key, { state: "done" });
        moves = moves.filter((each) => each.state !== "done" || !each.isOver);
        redraw();
      }, 2500);
  }

  function refuse(key: number, reason: string) {
    const before = snapshot();
    commit(() => {
      set(key, { state: "refused", reason, isOver: true });
      follow(key);
    });
    if (drag) afterChange(before);
    else glide(before);
    tellState(key, "refused", reason);
  }
  const follow = (key: number) => {
    const move = moves.find((each) => each.key === key);
    const place = move && find(getShown(), move.id);
    if (place) options.onReturn?.(move.id, place.list, move.to.list);
  };
  function tellState(
    key: number,
    what: "refused" | "unknown" | "checkFailed",
    refused?: string,
  ) {
    const id = moves.find((each) => each.key === key)?.id;
    const place = id && find(getShown(), id);
    if (place) tell(what, { id, from: place, to: place, refused });
  }

  function lose(key: number) {
    if (!root || !moves.some((each) => each.key === key)) return;
    commit(() => set(key, { state: "unknown" }));
    tellState(key, "unknown");
  }

  /** `index` is counted without the one that moves. */
  function move(id: string, wanted: MovingPlace) {
    const shown = getShown();
    const from = find(shown, id);
    const list = shown.find((each) => each.id === wanted.list);
    if (!from || !list || !isFree(id)) return;
    const items = list.items.filter((each) => each !== id);
    const { first, last } = getReach(shown, id, list.id);
    const index = Math.min(Math.max(wanted.index, first), last);
    const to = { list: list.id, index };
    if (from.list === to.list && from.index === to.index) {
      commit(() => {});
      tell("back", { id, from, to });
      return;
    }
    const base = find(options.lists, id)!;
    const allowed =
      from.list === to.list || (options.canLand?.(id, to.list) ?? true);
    const next: Move = {
      key: ++lastKey,
      id,
      from,
      to,
      after: items[index - 1],
      followed: follows(options.lists, base),
      origin: base.list,
      state: allowed === true ? "saving" : "refused",
      reason: allowed === true ? undefined : allowed,
      isSent: false,
      isOver: allowed !== true,
    };
    commit(() => {
      moves = [...moves.filter((each) => each.id !== id), next];
    });
    if (allowed !== true) {
      tell("refused", { id, from, to: from, refused: allowed });
      return;
    }
    tell("landed", { id, from, to });
    pump();
  }

  /** Nobody moves what nobody knows the place of. */
  const isFree = (id: string) =>
    (options.canMove?.(id) ?? true) &&
    !options.isWall?.(id) &&
    !(
      options.onCheck &&
      moves.some(
        (each) =>
          each.id === id &&
          ["unknown", "checking", "checkFailed"].includes(each.state),
      )
    );

  /** Between which places it can go without passing one that stays. */
  function getReach(shown: readonly MovingList[], id: string, listId: string) {
    const all = shown.find((each) => each.id === listId)?.items ?? [];
    const own = all.indexOf(id);
    const items = all.filter((each) => each !== id);
    const walls = items.flatMap((each, index) =>
      options.isWall?.(each) ? [index] : [],
    );
    if (own === -1) return { first: 0, last: items.length };
    return {
      first: Math.max(0, ...walls.filter((at) => at < own).map((at) => at + 1)),
      last: Math.min(items.length, ...walls.filter((at) => at >= own)),
    };
  }

  function retry(id: string) {
    const old = moves.find((each) => each.id === id);
    if (old?.state === "refused") move(id, old.to);
  }

  async function check(id: string) {
    const found = moves.find((each) => each.id === id);
    if (!found || !options.onCheck || found.state === "checking") return;
    const { key } = found;
    commit(() => set(key, { state: "checking" }));
    let isKnown = true;
    try {
      await options.onCheck(id);
    } catch {
      isKnown = false;
    }
    const now = moves.find((each) => each.key === key);
    if (!root || !now) return;
    if (!isKnown) {
      commit(() => set(key, { state: "checkFailed" }));
      tellState(key, "checkFailed");
      return;
    }
    // The server has said where it is, so only that counts.
    const before = snapshot();
    commit(() => {
      set(key, { isOver: true });
      follow(key);
      moves = moves.filter((each) => each.key !== key);
    });
    glide(before);
    const place = find(getShown(), id);
    if (place) tell("changed", { id, from: place, to: place });
  }

  /* Dragging */

  function measure(id: string, height: number, gap: number): Measured[] {
    const shown = getShown();
    return [
      ...root!.querySelectorAll<HTMLElement>("[data-moving-list]"),
    ].flatMap((element) => {
      const box = element.getBoundingClientRect();
      if (box.width === 0) return [];
      const list = element.dataset.movingList!;
      let isAfter = false;
      const others: Measured["others"] = [];
      let end = Number.parseFloat(getComputedStyle(element).paddingTop) || 0;
      for (const item of element.querySelectorAll<HTMLElement>(
        "[data-moving-item]",
      )) {
        const rect = item.getBoundingClientRect();
        if (item.dataset.movingItem === id) {
          if (!options.isSorted) isAfter = true;
          continue;
        }
        const closed = rect.top - box.top - (isAfter ? height + gap : 0);
        others.push({
          id: item.dataset.movingItem!,
          element: item,
          closed,
          shift: 0,
          height: rect.height,
        });
        end = closed + rect.height + gap;
      }
      const scrollers: HTMLElement[] = [];
      for (
        let parent: HTMLElement | null = element;
        parent && parent !== document.body;
        parent = parent.parentElement
      ) {
        const { overflowY, overflowX } = getComputedStyle(parent);
        if (/auto|scroll/.test(overflowY + overflowX)) scrollers.push(parent);
      }
      scrollers.push(document.scrollingElement as HTMLElement);
      return [
        {
          id: list,
          element,
          others,
          slots: [...others.map(({ closed }) => closed), end],
          ...getReach(shown, id, list),
          scrollers,
        },
      ];
    });
  }

  /** Makes room where it would land, and closes the gap where it was. */
  function makeRoom(isAtOnce = false) {
    const { lists, from, to, refused, height, gap } = drag!;
    const goal = refused === undefined ? to : from;
    const calm = isAtOnce || isCalm();
    for (const list of lists) {
      const isGoal = list.id === goal.list && !options.isSorted;
      const { top } = list.element.getBoundingClientRect();
      const isGuest = isGoal && goal.list !== from.list;
      list.element.style.paddingBottom = isGuest ? `${height + gap}px` : "";
      list.others.forEach((other, index) => {
        const isBelow = list.id === from.list && index >= from.index;
        const shift = options.isSorted
          ? 0
          : (isBelow ? -(height + gap) : 0) +
            (isGoal && index >= goal.index ? height + gap : 0);
        if (shift === other.shift) return;
        const y = top + other.closed;
        const isSeen = y > -300 && y < innerHeight + 300;
        other.shift = shift;
        other.element.style.transition =
          calm || !isSeen ? "none" : `transform ${stepAside}ms ${ease}`;
        other.element.style.transform = shift ? `translateY(${shift}px)` : "";
      });
    }
  }
  function clear() {
    for (const { element, others } of drag?.lists ?? []) {
      element.style.paddingBottom = "";
      for (const { element: other } of others) {
        other.style.transition = "";
        other.style.transform = "";
      }
    }
  }

  function lift(id: string, pointer: PointerEvent) {
    const item = getItem(id);
    const from = find(getShown(), id);
    if (!item || !from || !root) return;
    const before = snapshot();
    // Caught on its way back, it goes on from there.
    const caught =
      settling?.id === id ? settling.clone.getBoundingClientRect() : undefined;
    settling?.end();
    for (const some of gliding) some.cancel();
    gliding.clear();
    const rest = item.getBoundingClientRect();
    const box = caught ?? rest;
    const list = item.closest<HTMLElement>("[data-moving-list]")!;
    const gap = Number.parseFloat(getComputedStyle(list).rowGap) || 0;

    const copy = item.cloneNode(true) as HTMLElement;
    for (const each of [copy, ...copy.querySelectorAll<HTMLElement>("*")]) {
      each.removeAttribute("id");
      each.removeAttribute("data-moving-item");
      each.removeAttribute("data-moving-handle");
    }
    copy.style.height = "100%";
    copy.className = cn(copy.className, options.heldClassName);
    const clone = document.createElement("div");
    clone.popover = "manual";
    clone.inert = true;
    clone.ariaHidden = "true";
    clone.dataset.movingCopy = "";
    Object.assign(clone.style, {
      position: "fixed",
      inset: "auto",
      left: `${box.left}px`,
      top: `${box.top}px`,
      width: `${rest.width}px`,
      height: `${rest.height}px`,
      margin: "0",
      padding: "0",
      border: "0",
      overflow: "visible",
      background: "none",
      color: "inherit",
      listStyle: "none",
      pointerEvents: "none",
      willChange: "transform",
    });
    clone.append(copy);
    root.append(clone);
    clone.showPopover();
    item.style.opacity = "0";

    const at = { x: pointer.clientX, y: pointer.clientY };
    drag = {
      id,
      pointer: pointer.pointerId,
      from,
      to: from,
      clone,
      left: box.left,
      top: box.top,
      height: rest.height,
      gap,
      start: at,
      at,
      trail: [],
      lists: measure(id, rest.height, gap),
      frame: 0,
      lastFrame: 0,
      carry: { x: 0, y: 0 },
    };
    glide(before, id);
    getSelection()?.removeAllRanges();
    root.dataset.moving = "";
    wasDragged = true;
    try {
      root.setPointerCapture(pointer.pointerId);
    } catch {
      // It has just been let go of. Its pointerup is on its way.
    }
    held = { id, from, to: from };
    redraw();
    tell("held", held);
  }

  /** The place whose top is nearest to the top of the held one. */
  function getSlot({ slots, first, last }: Measured, top: number) {
    let low = first;
    let high = last;
    while (low < high) {
      const middle = (low + high) >> 1;
      if ((slots[middle] + slots[middle + 1]) / 2 < top) low = middle + 1;
      else high = middle;
    }
    return low;
  }

  /** Scrolls what is under the pointer, or what that is in. True if it did. */
  function scrollNear(list: Measured, seconds: number) {
    const { at, start } = drag!;
    let isMoved = false;
    for (const axis of ["y", "x"] as const) {
      const isY = axis === "y";
      if (!isY && drag!.lists.length === 1) continue;
      for (const scroller of list.scrollers) {
        const isPage = scroller === document.scrollingElement;
        const style = getComputedStyle(scroller);
        const flow = isY ? style.overflowY : style.overflowX;
        if (!isPage && !/auto|scroll/.test(flow)) continue;
        const box = scroller.getBoundingClientRect();
        const screen = isY ? innerHeight : innerWidth;
        const low = isPage ? 0 : Math.max(isY ? box.top : box.left, 0);
        const high = isPage
          ? screen
          : Math.min(isY ? box.bottom : box.right, screen);
        const zone = Math.min(edge, (high - low) / 4);
        const spot = at[axis];
        // Picked up at the edge, it doesn't run off at once.
        const way = spot - start[axis];
        const close =
          spot < low + zone && way < -slop
            ? -(low + zone - spot) / zone
            : spot > high - zone && way > slop
              ? (spot - high + zone) / zone
              : 0;
        if (close === 0) continue;
        const speed = Math.max(-1, Math.min(close, 1));
        const step =
          speed * Math.abs(speed) * topSpeed * seconds + drag!.carry[axis];
        const whole = Math.trunc(step);
        const side = isY ? "scrollTop" : "scrollLeft";
        const was = scroller[side];
        scroller.scrollTo({
          [isY ? "top" : "left"]: was + whole,
          behavior: "instant",
        });
        if (whole !== 0 && scroller[side] === was) continue;
        drag!.carry[axis] = step - whole;
        isMoved = true;
        break;
      }
    }
    return isMoved;
  }

  function schedule() {
    if (drag && !drag.frame) drag.frame = requestAnimationFrame(track);
  }

  function track(time: number) {
    if (!drag) return;
    drag.frame = 0;
    const { at, start, lists, clone } = drag;
    if (lists.length === 0) return;
    const boxes = lists.map(({ element }) => element.getBoundingClientRect());
    const isAlone = lists.length === 1;
    let nearest = 0;
    let least = Infinity;
    boxes.forEach(({ left, right }, index) => {
      const far = Math.max(left - at.x, at.x - right, 0);
      if (far < least) [least, nearest] = [far, index];
    });
    const list = lists[nearest];
    const x = isAlone ? 0 : at.x - start.x;
    const y = at.y - start.y;
    const index = options.isSorted
      ? list.id === drag.from.list
        ? drag.from.index
        : 0
      : getSlot(list, drag.top + y - boxes[nearest].top);
    clone.style.transform = `translate3d(${x}px, ${y}px, 0)`;

    if (list.id !== drag.to.list || index !== drag.to.index) {
      const isOther = list.id !== drag.to.list;
      if (isOther) {
        const allowed =
          list.id === drag.from.list ||
          (options.canLand?.(drag.id, list.id) ?? true);
        drag.refused = allowed === true ? undefined : allowed;
      }
      drag.to = { list: list.id, index };
      // Beside a list that doesn't take it, no place is any different.
      if (isOther || drag.refused === undefined) {
        makeRoom();
        held = {
          id: drag.id,
          from: drag.from,
          to: drag.to,
          refused: drag.refused,
        };
        const number = clone.querySelector("[data-moving-number]");
        if (number) number.textContent = `${index + 1}`;
        if (isOther || options.drawsPlaces) redraw();
        tell("over", held, 300);
      }
    }
    const seconds = drag.lastFrame
      ? Math.min((time - drag.lastFrame) / 1000, 0.05)
      : 1 / 60;
    if (scrollNear(list, seconds)) {
      drag.lastFrame = time;
      schedule();
    } else {
      drag.lastFrame = 0;
      drag.carry = { x: 0, y: 0 };
    }
  }

  /** Lets go of it: into its new place, or back into the old one. */
  function drop(isLanding: boolean, news: "back" | "changed" = "back") {
    if (!drag || !root) return;
    const { id, clone, to, from, trail, left, top, frame, at } = drag;
    cancelAnimationFrame(frame);
    const before = snapshot();
    const box = clone.getBoundingClientRect();
    const newest = trail.at(-1);
    const oldest = trail.find(({ time }) => newest && newest.time - time < 100);
    const isStill = !newest || performance.now() - newest.time > 80;
    const time = newest && oldest ? (newest.time - oldest.time) / 1000 : 0;
    const speed =
      isStill || time === 0
        ? { x: 0, y: 0 }
        : { x: (at.x - oldest!.x) / time, y: (at.y - oldest!.y) / time };
    if (root.hasPointerCapture(drag.pointer))
      root.releasePointerCapture(drag.pointer);
    clear();
    const isAlone = drag.lists.length === 1;
    drag = null;
    held = null;
    delete root.dataset.moving;
    const old = getItem(id);
    if (old) old.style.opacity = "";

    if (isLanding) move(id, to);
    else {
      commit(() => {});
      const place = find(getShown(), id);
      tell(place ? news : "gone", {
        id,
        from,
        to: place ?? from,
      });
    }
    glide(before, id);

    const item = getItem(id);
    const goal = item?.getBoundingClientRect();
    if (!item || !goal || goal.width === 0 || isCalm()) {
      clone.remove();
      return;
    }
    // A spring that doesn't bounce, with the speed of the finger.
    const pull = 20;
    const away = {
      x: box.left - goal.left,
      y: box.top - goal.top,
    };
    const getAt = (far: number, fast: number, t: number) => {
      // So fast at the most that it doesn't go past its place.
      const most = -pull * far;
      const own =
        far * fast < 0 && Math.abs(fast) > Math.abs(most) ? most : fast;
      return (far + (own + pull * far) * t) * Math.exp(-pull * t);
    };
    const length = 0.36;
    const frames = Array.from({ length: 25 }, (_, step) => {
      const t = (step / 24) * length;
      const isLast = step === 24;
      const x = isLast ? 0 : getAt(away.x, isAlone ? 0 : speed.x, t);
      const y = isLast ? 0 : getAt(away.y, speed.y, t);
      return {
        transform: `translate(${goal.left - left + x}px, ${goal.top - top + y}px)`,
      };
    });
    item.style.opacity = "0";
    const animation = clone.animate(frames, {
      duration: length * 1000,
      fill: "forwards",
    });
    const mine = {
      id,
      clone,
      end() {
        if (settling === mine) settling = null;
        animation.onfinish = null;
        clone.remove();
        const now = getItem(id);
        if (now) now.style.opacity = "";
        item.style.opacity = "";
      },
    };
    animation.onfinish = mine.end;
    settling = mine;
  }

  /** New data while something is held: the rest finds its place under it. If it is gone or somebody else has moved it on, there is nothing left to hold. */
  function afterChange(before?: Map<string, DOMRect>) {
    if (!drag) return;
    const place = find(getShown(), drag.id);
    const item = getItem(drag.id);
    if (!place || !item || place.list !== drag.from.list) {
      drop(false, "changed");
      return;
    }
    const old = before ?? snapshot();
    clear();
    for (const each of getItems()) each.style.transition = "none";
    item.style.opacity = "0";
    drag.from = place;
    drag.lists = measure(drag.id, drag.height, drag.gap);
    makeRoom(true);
    glide(old, drag.id);
    // Where it is over is worked out anew.
    drag.to = { ...drag.to, index: -1 };
    schedule();
  }

  /* Listening */

  function onPointerDown(event: PointerEvent) {
    if (drag || letGo) {
      // A second finger. Before it is held, that is a pinch.
      if (!drag) letGo?.();
      return;
    }
    wasDragged = false;
    if (event.button !== 0 || event.ctrlKey || !event.isPrimary) return;
    const target = event.target as Element;
    const item = target.closest<HTMLElement>("[data-moving-item]");
    const handle = target.closest("[data-moving-handle]");
    if (!item || !root?.contains(item)) return;
    const isWhole = options.lift === "item";
    if (
      isWhole
        ? target.closest(`${stops}:not(a, [data-moving-handle])`)
        : !handle
    )
      return;
    const id = item.dataset.movingItem!;
    if (!isFree(id)) return;
    const isHeld = isWhole && event.pointerType !== "mouse";
    const { clientX, clientY, pointerId } = event;
    let last = event;

    const onMove = (next: PointerEvent) => {
      if (next.pointerId !== pointerId) return;
      last = next;
      const far = Math.hypot(next.clientX - clientX, next.clientY - clientY);
      if (isHeld) {
        if (far > holdSlop) stop();
      } else if (far > slop) {
        stop();
        // From where it was taken, so that it doesn't jump by those pixels.
        lift(id, event);
        onPointerMove(next);
      }
    };
    const onEnd = (next: Event) => {
      if (!(next instanceof PointerEvent) || next.pointerId === pointerId)
        stop();
    };
    const onSelect = (next: Event) => next.preventDefault();
    const timer = isHeld
      ? window.setTimeout(() => {
          stop();
          lift(id, last);
        }, holdTime)
      : 0;
    const ends = ["pointerup", "pointercancel", "blur"] as const;
    const stop = () => {
      letGo = null;
      clearTimeout(timer);
      removeEventListener("pointermove", onMove);
      document.removeEventListener("selectstart", onSelect);
      for (const end of ends) removeEventListener(end, onEnd);
    };
    letGo = stop;
    addEventListener("pointermove", onMove);
    document.addEventListener("selectstart", onSelect);
    for (const end of ends) addEventListener(end, onEnd);
  }

  function onPointerMove(event: PointerEvent) {
    if (!drag || event.pointerId !== drag.pointer) return;
    drag.at = { x: event.clientX, y: event.clientY };
    drag.trail.push({ ...drag.at, time: performance.now() });
    if (drag.trail.length > 20) drag.trail.shift();
    schedule();
  }
  function onPointerUp(event: PointerEvent) {
    if (!drag || event.pointerId !== drag.pointer) return;
    // The last few pixels, in case no frame has seen them.
    cancelAnimationFrame(drag.frame);
    drag.frame = 0;
    if (event.type === "pointerup") {
      drag.at = { x: event.clientX, y: event.clientY };
      track(performance.now());
    }
    // Where it isn't taken, it goes back and says why.
    drop(event.type === "pointerup");
  }
  function onLostCapture(event: PointerEvent) {
    // The part under the finger loses it too, when the root takes it.
    if (event.target === root && event.pointerId === drag?.pointer) drop(false);
  }
  const putBack = () => {
    letGo?.();
    drop(false);
  };
  /** Not when a phone's address bar goes away while the page scrolls. */
  let screenWidth = 0;
  function onResize() {
    if (innerWidth === screenWidth) return;
    screenWidth = innerWidth;
    putBack();
  }
  function onHide() {
    if (document.hidden) putBack();
  }
  /** Before anything else hears it, so that a dialog around it stays open. */
  function onEscape(event: globalThis.KeyboardEvent) {
    if (!drag) return;
    if (event.key === "Escape") putBack();
    // Tab would take the focus away from what is held.
    if (event.key !== "Escape" && event.key !== "Tab") return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }
  function onKeyDown(event: globalThis.KeyboardEvent) {
    if (!event.altKey || event.ctrlKey || event.metaKey || drag) return;
    const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
    const handle = (event.target as Element).closest<HTMLElement>(
      "[data-moving-handle]",
    );
    if (!step || !handle || options.isSorted) return;
    event.preventDefault();
    const id = handle.dataset.movingHandle!;
    const place = find(getShown(), id);
    if (place) moveNow(id, { ...place, index: place.index + step });
  }
  /** By key or menu: there at once, and in sight. */
  function moveNow(id: string, to: MovingPlace) {
    settling?.end();
    move(id, to);
    getItem(id)?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
  const onTouchMove = (event: TouchEvent) => {
    if (drag && event.cancelable) event.preventDefault();
  };
  const onClick = (event: MouseEvent) => {
    if (!wasDragged) return;
    wasDragged = false;
    event.preventDefault();
    event.stopPropagation();
  };
  const onMenu = (event: MouseEvent) => {
    if (drag) event.preventDefault();
  };
  const onDragStart = (event: DragEvent) => {
    if ((event.target as Element).closest("[data-moving-item]"))
      event.preventDefault();
  };

  return {
    update(next: MovingOptions) {
      const isFirst = !options;
      const isNew =
        !isFirst &&
        (next.lists.length !== options.lists.length ||
          next.lists.some(
            ({ id, items }, at) =>
              id !== options.lists[at].id ||
              (items !== options.lists[at].items &&
                items.join("\n") !== options.lists[at].items.join("\n")),
          ));
      options = next;
      if (!isNew) return;
      // What the server says now counts, unless an answer is on its way.
      const left = moves.flatMap((move) => {
        if (move.state === "saving" || !hasNews(move, next.lists))
          return [move];
        if (move.state === "saved") return [{ ...move, isOver: true }];
        if (move.state === "checking") return [move];
        return [];
      });
      if (
        left.length !== moves.length ||
        left.some((move, at) => move !== moves[at])
      ) {
        moves = left;
        redraw();
      }
      // Not while React is at it. It is still before anything is seen.
      if (drag) queueMicrotask(() => afterChange());
    },
    attach(element: HTMLElement) {
      root = element;
      status = element.querySelector("[data-moving-status]");
      element.addEventListener("pointerdown", onPointerDown);
      element.addEventListener("pointermove", onPointerMove);
      element.addEventListener("pointerup", onPointerUp);
      element.addEventListener("pointercancel", onPointerUp);
      element.addEventListener("lostpointercapture", onLostCapture);
      element.addEventListener("keydown", onKeyDown);
      element.addEventListener("click", onClick, true);
      element.addEventListener("contextmenu", onMenu);
      element.addEventListener("dragstart", onDragStart);
      // From the start on, or a phone decides without it.
      element.addEventListener("touchmove", onTouchMove, { passive: false });
      addEventListener("keydown", onEscape, true);
      addEventListener("blur", putBack);
      screenWidth = innerWidth;
      addEventListener("resize", onResize);
      addEventListener("scroll", schedule, { capture: true, passive: true });
      document.addEventListener("visibilitychange", onHide);
      return () => {
        letGo?.();
        if (drag) {
          cancelAnimationFrame(drag.frame);
          clear();
          drag.clone.remove();
          drag = null;
          held = null;
        }
        settling?.end();
        clearTimeout(sayTimer);
        for (const timer of timers) clearTimeout(timer);
        timers.clear();
        element.removeEventListener("pointerdown", onPointerDown);
        element.removeEventListener("pointermove", onPointerMove);
        element.removeEventListener("pointerup", onPointerUp);
        element.removeEventListener("pointercancel", onPointerUp);
        element.removeEventListener("lostpointercapture", onLostCapture);
        element.removeEventListener("keydown", onKeyDown);
        element.removeEventListener("click", onClick, true);
        element.removeEventListener("contextmenu", onMenu);
        element.removeEventListener("dragstart", onDragStart);
        element.removeEventListener("touchmove", onTouchMove);
        removeEventListener("keydown", onEscape, true);
        removeEventListener("blur", putBack);
        removeEventListener("resize", onResize);
        removeEventListener("scroll", schedule, true);
        document.removeEventListener("visibilitychange", onHide);
        root = null;
        status = null;
      };
    },
    move: moveNow,
    retry,
    check: (id: string) => void check(id),
  };
}

/**
 * Moves things within a list and between lists: by mouse, by finger and by key.
 * Put `rootRef` on what is around the lists, `data-moving-list` on each list,
 * `data-moving-item` on each thing in it, `data-moving-handle` on the button
 * that moves it, and an empty `role="status"` with `data-moving-status` inside
 * the root.
 */
export function useMoving(options: MovingOptions) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [{ moves, held }, draw] = useState<Snapshot>({ moves: [], held: null });
  const [mover] = useState(() => createMover(draw));
  useLayoutEffect(() => mover.update(options));
  useEffect(() => mover.attach(rootRef.current!), [mover]);

  const lists = apply(options.lists, moves);
  return {
    rootRef,
    /** The order to draw, with what isn't saved yet. */
    lists,
    /** What is held, and where it would land. */
    held,
    /** How saving went, for those that have something to say. */
    states: new Map(
      moves.flatMap(({ id, state, reason }) =>
        state === "done" ? [] : [[id, { state, reason }] as const],
      ),
    ),
    /** Moves it without dragging. `index` is counted without itself. */
    move: mover.move,
    /** Tries a move again that was refused. */
    retry: mover.retry,
    /** Asks where it is, when no answer came. */
    check: mover.check,
  };
}

const ordinals =
  "first second third fourth fifth sixth seventh eighth ninth tenth".split(" ");
const numbers = "one two three four five six seven eight nine ten".split(" ");
/** "second of four". From eleven on, "11 of 30". */
export const sayPlace = (index: number, count: number) =>
  count > 10
    ? `${index + 1} of ${count}`
    : `${ordinals[index]} of ${numbers[count - 1]}`;

/* ------------------------------ The menu ------------------------------ */

export type MovingChoice = {
  label: string;
  /** A few more words under it. */
  note?: string;
  /** Where it is now. */
  isCurrent?: boolean;
  disabled?: boolean;
  to: MovingPlace;
};

/** One menu for all rows, beside the button that was pressed. */
export function MovingMenu({
  anchor,
  label,
  groups,
  onSelect,
  onClose,
}: {
  /** The button. Without one it is closed. */
  anchor: HTMLElement | null;
  label: string;
  groups: readonly (readonly MovingChoice[])[];
  onSelect: (to: MovingPlace) => void;
  onClose: () => void;
}) {
  const menu = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  useLayoutEffect(() => {
    close.current = onClose;
  });

  useLayoutEffect(() => {
    const element = menu.current;
    if (!element || !anchor) return;
    // By key it is there at once, and gone at once.
    const isByKey = anchor.matches(":focus-visible");
    element.toggleAttribute("data-instant", isByKey);
    element.showPopover();
    const place = () => {
      const box = anchor.getBoundingClientRect();
      const { clientWidth, clientHeight } = document.documentElement;
      if (box.bottom < 0 || box.top > clientHeight) return close.current();
      const { offsetWidth, scrollHeight } = element;
      const full = Math.min(scrollHeight + 2, clientHeight - 16);
      const below = clientHeight - box.bottom - 14;
      const above = box.top - 14;
      const isBelow = below >= full || below >= above;
      // Where neither side has room for all of it, it covers its button.
      const top = Math.max(
        8,
        Math.min(
          isBelow ? box.bottom + 6 : box.top - 6 - full,
          clientHeight - full - 8,
        ),
      );
      const isRtl = getComputedStyle(anchor).direction === "rtl";
      const left = isRtl ? box.right - offsetWidth : box.left;
      element.style.left = `${Math.max(8, Math.min(left, clientWidth - offsetWidth - 8))}px`;
      element.style.top = `${top}px`;
      element.style.maxHeight = `${full}px`;
      element.style.transformOrigin = `${isRtl ? "right" : "left"} ${isBelow ? "top" : "bottom"}`;
    };
    place();
    getChoices(element)[0]?.focus({ preventScroll: true });
    addEventListener("scroll", place, { capture: true, passive: true });
    addEventListener("resize", place);
    return () => {
      removeEventListener("scroll", place, true);
      removeEventListener("resize", place);
      const focused = document.activeElement;
      const hadFocus = focused === document.body || element.contains(focused);
      if (element.matches(":popover-open")) element.hidePopover();
      if (hadFocus) anchor.focus({ preventScroll: true });
    };
  }, [anchor]);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const all = getChoices(event.currentTarget);
    const at = all.indexOf(document.activeElement as HTMLElement);
    const { key } = event;
    if (key === "Escape" || key === "Tab") {
      // Only this closes, and not a dialog around it.
      event.stopPropagation();
      if (key === "Escape") event.preventDefault();
      onClose();
      return;
    }
    const letter = key.toLowerCase();
    const next =
      {
        ArrowDown: all[(at + 1) % all.length],
        ArrowUp: all.at(at <= 0 ? -1 : at - 1),
        Home: all[0],
        End: all.at(-1),
      }[key] ??
      (key.length === 1 && key !== " "
        ? [...all.slice(at + 1), ...all.slice(0, at + 1)].find((each) =>
            each.textContent?.toLowerCase().startsWith(letter),
          )
        : undefined);
    if (!next) return;
    event.preventDefault();
    next.focus();
  }

  return (
    <div
      ref={menu}
      popover="auto"
      role="menu"
      aria-label={label}
      tabIndex={-1}
      onKeyDown={onKeyDown}
      onToggle={(event) => {
        if (anchor && !event.currentTarget.matches(":popover-open")) onClose();
      }}
      className="pointer-events-none fixed inset-auto z-50 m-0 w-max max-w-[min(20rem,calc(100%-1rem))] min-w-44 overflow-y-auto overscroll-contain rounded-xl border border-border bg-popover p-1 text-start text-popover-foreground opacity-0 shadow-base outline-none transition-[opacity,scale,display,overlay] transition-discrete duration-100 ease-(--ease) select-none data-instant:transition-none open:pointer-events-auto open:scale-none open:opacity-100 open:duration-140 motion-safe:scale-95 motion-reduce:duration-150! starting:open:opacity-0 motion-safe:starting:open:scale-95"
    >
      {groups.map((group, index) => (
        <div
          key={index}
          role="group"
          className="border-border not-first:mt-1 not-first:border-t not-first:pt-1"
        >
          {group.map(({ label, note, isCurrent, disabled, to }) => (
            <button
              key={label}
              type="button"
              role={isCurrent === undefined ? "menuitem" : "menuitemradio"}
              aria-checked={isCurrent}
              aria-disabled={disabled || undefined}
              tabIndex={-1}
              onClick={() => {
                if (disabled) return;
                // Closed first, so that the focus is on its button when that moves.
                flushSync(onClose);
                if (!isCurrent) onSelect(to);
              }}
              className="flex min-h-9 w-full cursor-pointer touch-manipulation items-start gap-2 rounded-lg px-2.5 py-1.5 text-start text-sm/6 outline-none [-webkit-tap-highlight-color:transparent] hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring aria-disabled:cursor-default pointer-coarse:min-h-11 pointer-coarse:py-2.5"
            >
              <span className="min-w-0 flex-1 wrap-anywhere">
                <span className={cn(disabled && "text-muted-foreground")}>
                  {label}
                </span>
                {note && (
                  <span className="block text-sm/5 text-muted-foreground">
                    {note}
                  </span>
                )}
              </span>
              {isCurrent && <Icon path="M5 12.5l4.5 4.5L19 7.5" />}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
const getChoices = (menu: HTMLElement) => [
  ...menu.querySelectorAll<HTMLElement>("[role^=menuitem]"),
];

function Icon({ path }: { path: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="my-0.5 size-5 shrink-0"
    >
      <path d={path} />
    </svg>
  );
}

/* ------------------------------ The list ------------------------------ */

export type SortableItem = {
  id: string;
  name: string;
  detail?: ReactNode;
  /** At the end of the row, such as a switch. */
  end?: ReactNode;
  /** It stays where it is, and nothing passes it. Say why. */
  locked?: string;
};

const words = {
  /** Before the name, on the button that moves a row. */
  move: "Move",
  toTop: "To the top",
  up: "Up",
  down: "Down",
  toEnd: "To the end",
  saving: "Saving",
  saved: "Saved",
  /** `why` is what `onOrderChange` said. */
  refused: (name: string, rank: string, why: string) =>
    `${why || "That didn’t save."} ${name} is ${rank} again.`,
  retry: "Try again",
  unknown: "We don’t know if this was saved.",
  /** Follows it when there is no `onCheck`. */
  reload: "Load the page again before you move it.",
  check: "Check",
  checking: "Asking.",
  checkFailed: "Still no answer.",
  loading: "Getting the list",
  place: sayPlace,
  /** The place alone. */
  rank: (index: number) => ordinals[index] ?? `number ${index + 1}`,
  held: (name: string, place: string) => `${name}, held, ${place}.`,
  landed: (name: string, place: string) => `${name}, now ${place}.`,
  back: (name: string, place: string) => `${name} is back, ${place}.`,
  changed: (name: string, place: string) =>
    `The list has changed. ${name} is ${place}.`,
  gone: "It isn’t in the list any more.",
};

export interface SortableListProps extends Omit<
  ComponentProps<"div">,
  "children"
> {
  /** What the list is, for screen readers, such as "Who the phone tries first". */
  label: string;
  /** In their order. Put the new one in here once it is saved. */
  items: readonly SortableItem[];
  /** Called with all ids in their new order. It may return a promise: `{ refused: "why" }` puts the row back, and a promise that fails means that no answer came. */
  onOrderChange: (
    ids: string[],
    moved: { id: string; from: number; to: number },
  ) => MoveAnswer | Promise<MoveAnswer>;
  /** Asks the server for the order when no answer came. Put it into `items` before the promise is done. */
  onCheck?: (id: string) => Promise<unknown>;
  /** A number before each row. */
  numbered?: boolean;
  /** Stands under the list and doesn't move, such as what happens at its end. */
  after?: ReactNode;
  /** The order can be read and not changed. */
  disabled?: boolean;
  loading?: boolean;
  emptyText?: ReactNode;
  /** The words of the list itself, for another language. */
  labels?: Partial<typeof words>;
}

const only = "list";

export function SortableList({
  label,
  items,
  onOrderChange,
  onCheck,
  numbered = true,
  after,
  disabled = false,
  loading = false,
  emptyText = "Nothing here yet.",
  labels,
  className,
  ...props
}: SortableListProps) {
  const text = { ...words, ...labels };
  const lost = `${text.unknown}${onCheck ? "" : ` ${text.reload}`}`;
  const [open, setOpen] = useState<{ id: string; button: HTMLElement }>();
  const byId = new Map(items.map((item) => [item.id, item]));

  const { rootRef, lists, held, states, move, retry, check } = useMoving({
    lists: [{ id: only, items: items.map((item) => item.id) }],
    onMove: ({ id, from, to }, [list]) =>
      onOrderChange([...list.items], { id, from: from.index, to: to.index }),
    onCheck,
    drawsPlaces: numbered,
    canMove: () => !disabled && !loading,
    isWall: (id) => byId.get(id)?.locked !== undefined,
    say({ what, id, to, count, refused = "" }) {
      const name = byId.get(id)?.name;
      if (what === "gone" || name === undefined) return text.gone;
      const place = text.place(to.index, count);
      if (what === "over") return `${place}.`;
      if (what === "refused")
        return text.refused(name, text.rank(to.index), refused);
      if (what === "unknown") return `${name}. ${lost}`;
      if (what === "checkFailed") return `${name}. ${text.checkFailed}`;
      return text[what](name, place);
    },
    heldClassName:
      "rounded-lg bg-card text-card-foreground shadow-base outline outline-border",
  });
  const order = lists[0].items;
  const canMove = !disabled && order.length > 1;

  /** Its number while something is held is the one it would get. */
  const getNumber = (index: number) => {
    if (!held) return index + 1;
    const { from, to } = held;
    if (index === from.index) return to.index + 1;
    const without = index - (index > from.index ? 1 : 0);
    return without + (without >= to.index ? 1 : 0) + 1;
  };

  const openAt = open ? order.indexOf(open.id) : -1;
  const isWall = (index: number) =>
    index < 0 ||
    index >= order.length ||
    byId.get(order[index])?.locked !== undefined;

  return (
    <div
      {...props}
      ref={rootRef}
      aria-busy={loading || undefined}
      className={cn(
        "relative min-w-0 text-foreground data-moving:cursor-grabbing",
        className,
      )}
    >
      <span role="status" data-moving-status="" className="sr-only" />
      {loading && items.length === 0 ? (
        <div className="divide-y divide-border">
          <span className="sr-only">{text.loading}</span>
          {[40, 28, 34, 48].map((width, index) => (
            <div
              key={index}
              aria-hidden
              className="flex h-14 items-center ps-3"
            >
              <span
                style={{ width: `${width}%` }}
                className="h-4 rounded-sm bg-secondary motion-safe:animate-pulse forced-colors:border"
              />
            </div>
          ))}
        </div>
      ) : order.length === 0 ? (
        <p className="py-4 text-muted-foreground">{emptyText}</p>
      ) : (
        <ol aria-label={label} data-moving-list={only}>
          {order.map((each, index) => {
            const item = byId.get(each);
            if (!item) return null;
            const { name, detail, end, locked } = item;
            const saving = states.get(each);
            const state = saving?.state;
            const isLost =
              state === "unknown" ||
              state === "checking" ||
              state === "checkFailed";
            const isWrong = isLost || state === "refused";
            const said =
              state === "refused"
                ? text.refused(name, text.rank(index), saving?.reason ?? "")
                : state === "unknown"
                  ? lost
                  : state && text[state];
            return (
              <li
                key={each}
                data-moving-item={each}
                className="flex min-h-14 border-b border-border last:border-b-0"
              >
                {(canMove || locked !== undefined) &&
                  (locked === undefined ? (
                    <button
                      type="button"
                      data-moving-handle={each}
                      aria-label={`${text.move} ${name}`}
                      aria-haspopup="menu"
                      aria-expanded={open?.id === each}
                      aria-disabled={(isLost && Boolean(onCheck)) || undefined}
                      onClick={(event) => {
                        if (isLost && onCheck) return;
                        setOpen({ id: each, button: event.currentTarget });
                      }}
                      className="grid w-11 shrink-0 cursor-grab touch-none place-items-center self-stretch rounded-md text-muted-foreground transition-colors duration-(--duration) ease-(--ease) select-none [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring aria-disabled:cursor-default aria-disabled:opacity-50 aria-expanded:text-foreground motion-reduce:duration-150 noscript:hidden hover:text-foreground"
                    >
                      <Icon path="M5 9h14M5 15h14" />
                    </button>
                  ) : (
                    <span className="grid w-11 shrink-0 place-items-center self-stretch text-muted-foreground">
                      <Icon path="M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z" />
                    </span>
                  ))}
                {numbered && (
                  <span
                    data-moving-number=""
                    aria-hidden
                    className="min-w-7 self-center pe-2 text-muted-foreground tabular-nums"
                  >
                    {getNumber(index)}
                  </span>
                )}
                <span className="flex min-w-0 flex-1 flex-col justify-center py-2 wrap-anywhere">
                  <span className="text-base/5 font-medium">
                    {name}
                    {said && !isWrong && !detail && !locked && (
                      <span className="text-sm/5 font-normal text-muted-foreground">
                        {" "}
                        {said}
                      </span>
                    )}
                  </span>
                  {(isWrong || detail || locked) && (
                    <span
                      className={cn(
                        "text-sm/5",
                        !isWrong && "text-muted-foreground",
                      )}
                    >
                      {said ?? (locked || detail)}
                    </span>
                  )}
                  {(state === "refused" ||
                    (onCheck &&
                      (state === "unknown" || state === "checkFailed"))) && (
                    <button
                      type="button"
                      onClick={() =>
                        state === "refused" ? retry(each) : check(each)
                      }
                      className="mt-1 min-h-8 cursor-pointer touch-manipulation self-start rounded-md border border-border bg-card px-2.5 text-sm/5 font-medium text-card-foreground transition-colors duration-(--duration) ease-(--ease) hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:duration-150 pointer-coarse:min-h-11"
                    >
                      {state === "refused" ? text.retry : text.check}
                      <span className="sr-only">, {name}</span>
                    </button>
                  )}
                </span>
                {end && (
                  <span className="flex shrink-0 items-center ps-3">{end}</span>
                )}
              </li>
            );
          })}
        </ol>
      )}
      {after && (
        <div className="border-t border-border py-3 text-sm/6 text-pretty text-muted-foreground">
          {after}
        </div>
      )}
      <MovingMenu
        anchor={open?.button ?? null}
        label={`${text.move} ${byId.get(open?.id ?? "")?.name ?? ""}`}
        onClose={() => setOpen(undefined)}
        onSelect={(to) => open && move(open.id, to)}
        groups={
          open && openAt !== -1
            ? [
                [
                  {
                    label: text.toTop,
                    to: { list: only, index: 0 },
                    disabled: isWall(openAt - 1),
                  },
                  {
                    label: text.up,
                    to: { list: only, index: openAt - 1 },
                    disabled: isWall(openAt - 1),
                  },
                  {
                    label: text.down,
                    to: { list: only, index: openAt + 1 },
                    disabled: isWall(openAt + 1),
                  },
                  {
                    label: text.toEnd,
                    to: { list: only, index: order.length },
                    disabled: isWall(openAt + 1),
                  },
                ],
              ]
            : []
        }
      />
    </div>
  );
}
