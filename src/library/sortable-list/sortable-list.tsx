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
/** How a move is, and `hasDropped` if those after it weren't sent because of it. */
export type Saving = {
  state: MoveState;
  reason?: string;
  hasDropped?: boolean;
};

/** What is read out about it. */
export type MovingNews = {
  what:
    | "held"
    | "over"
    /** Outside. Let go, and it stays where it was. */
    | "away"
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
  /** Moves after it weren't sent because of it. */
  hasDropped?: boolean;
};

export type MovingOptions = {
  /** What the server knows, in order. */
  lists: readonly MovingList[];
  /** Saves a move. Give it the place and not a step, so that twice is the same as once. Let the promise fail only if no answer came. `lists` has this move and those that were sent before it, `before` is the same without this one. */
  onMove: (
    moved: Moved,
    lists: readonly MovingList[],
    before: readonly MovingList[],
  ) => MoveAnswer | Promise<MoveAnswer>;
  /** What a save is about. `one`: only what has moved, and that stays where it is until it has its answer. `all`: the whole order. Quick moves wait in line, aren't sent if the one before them fails, and nothing moves while nobody knows the order. */
  saves?: "one" | "all";
  /** Called with the ids whose moves have no answer yet, for a question before somebody leaves the page. */
  onWaitingChange?: (ids: string[]) => void;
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
  /** After so long without an answer, to a move or to `onCheck`, nobody knows. In milliseconds. */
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
  hasDropped?: boolean;
  isSent: boolean;
  /** The server has said something about it since it was sent. */
  hadNews?: boolean;
  /** The server's order counts again. */
  isOver: boolean;
};

type Held = {
  id: string;
  from: MovingPlace;
  to: MovingPlace;
  refused?: string;
  /** Outside of everything, where letting go changes nothing. */
  isAway?: boolean;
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
/** So far beside the lists it is still over them. */
const beside = 48;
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
  isAway: boolean;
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
  let waiting = "";

  const isWaiting = ({ state, isSent }: Move) => state === "saving" && !isSent;
  const isUnknown = ({ state }: Move) =>
    state === "unknown" || state === "checking" || state === "checkFailed";
  function redraw() {
    draw({ moves, held });
    const ids = [
      ...new Set(
        moves
          .filter((move) => move.state === "saving" || isUnknown(move))
          .map(({ id }) => id),
      ),
    ];
    if (ids.join("\n") === waiting) return;
    waiting = ids.join("\n");
    options.onWaitingChange?.(ids);
  }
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
    { id, from, to, refused, hasDropped }: Held & { hasDropped?: boolean },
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
        hasDropped,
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

  /* Saving, one after the other */

  const set = (key: number, change: Partial<Move>) => {
    moves = moves.map((move) =>
      move.key === key ? { ...move, ...change } : move,
    );
  };
  const patience = () => options.patience ?? 20_000;

  /** Takes a move back that hasn't been sent. */
  function cancel(key: number) {
    const id = moves.find((each) => each.key === key && isWaiting(each))?.id;
    if (!id) return;
    const before = snapshot();
    commit(() => {
      moves = moves.filter((each) => each.key !== key);
    });
    if (drag) afterChange(before);
    else glide(before);
    const place = find(getShown(), id);
    const at = place ?? { list: "", index: 0 };
    tell(place ? "changed" : "gone", { id, from: at, to: at });
  }

  function pump() {
    if (running !== null) return;
    const next = moves.find(isWaiting);
    if (!next) return;
    const { key, id } = next;
    // Only what was sent before it, or a move that is refused later would be
    // saved with this one.
    const before = apply(
      options.lists,
      moves.filter((move) => !isWaiting(move)),
    );
    const lists = apply(before, [next]);
    const from = find(before, id);
    const to = find(lists, id);
    if (
      !from ||
      to?.list !== next.to.list ||
      !(options.canMove?.(id) ?? true)
    ) {
      cancel(key);
      return pump();
    }
    // Up and down again before its turn came.
    if (from.list === to.list && from.index === to.index) {
      moves = moves.filter((each) => each.key !== key);
      redraw();
      return pump();
    }
    const base = find(options.lists, id)!;
    set(key, {
      isSent: true,
      origin: base.list,
      followed: follows(options.lists, base),
    });
    let answer: MoveAnswer | Promise<MoveAnswer>;
    try {
      answer = options.onMove({ id, from, to }, lists, before);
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
    const timer = window.setTimeout(() => {
      lose(key);
      goOn();
    }, patience());
    answer
      .then(
        (result) => finish(key, result),
        () => lose(key),
      )
      .finally(() => {
        clearTimeout(timer);
        goOn();
      });
    redraw();
  }

  /** Also after a while without one, when nobody knew. */
  function finish(key: number, answer: MoveAnswer, isAtOnce = false) {
    const move = moves.find((each) => each.key === key);
    if (!move) return;
    if (answer && typeof answer.refused === "string") {
      refuse(key, answer.refused);
      return;
    }
    const isOver = move.hadNews || hasNews(move, options.lists);
    commit(() => set(key, { state: isAtOnce ? "done" : "saved", isOver }));
    if (!isAtOnce)
      later(() => {
        // A second answer may have come, or the server's order.
        if (moves.find((each) => each.key === key)?.state !== "saved") return;
        set(key, { state: "done" });
        moves = moves.filter((each) => each.state !== "done" || !each.isOver);
        redraw();
      }, 2500);
  }

  /** It didn't work out. What waits in line was made on top of it. */
  function fail(key: number, change: Partial<Move>) {
    const before = snapshot();
    const left =
      options.saves === "all"
        ? moves.filter((move) => !isWaiting(move))
        : moves;
    const hasDropped = left.length < moves.length;
    commit(() => {
      moves = left;
      set(key, { ...change, hasDropped });
      if (change.isOver) follow(key);
    });
    if (drag) afterChange(before);
    else glide(before);
    return hasDropped;
  }
  function refuse(key: number, reason: string) {
    const hasDropped = fail(key, { state: "refused", reason, isOver: true });
    tellState(key, "refused", { refused: reason, hasDropped });
  }
  const follow = (key: number) => {
    const move = moves.find((each) => each.key === key);
    const place = move && find(getShown(), move.id);
    if (place) options.onReturn?.(move.id, place.list, move.to.list);
  };
  function tellState(
    key: number,
    what: "refused" | "unknown" | "checkFailed",
    more?: { refused?: string; hasDropped?: boolean },
  ) {
    const id = moves.find((each) => each.key === key)?.id;
    const place = id && find(getShown(), id);
    if (place) tell(what, { id, from: place, to: place, ...more });
  }

  function lose(key: number) {
    if (moves.find((each) => each.key === key)?.state !== "saving") return;
    const hasDropped = fail(key, { state: "unknown" });
    tellState(key, "unknown", { hasDropped });
    // Taken away meanwhile, so there is nothing left to ask about.
    const isGone = ({ id }: Move) => !find(options.lists, id);
    if (!moves.some((each) => each.key === key && isGone(each))) return;
    moves = moves.filter((each) => each.key !== key);
    redraw();
  }

  /** `index` is counted without the one that moves. */
  function move(id: string, wanted: MovingPlace) {
    const shown = getShown();
    const from = find(shown, id);
    const list = shown.find((each) => each.id === wanted.list);
    if (!from) return;
    if (!list || !isFree(id)) {
      commit(() => {});
      tell("back", { id, from, to: from });
      return;
    }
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
    const newest = moves.at(-1);
    commit(() => {
      // One that is sent stays until its answer, and those that wait in line
      // hold on to each other. Only the last of them can be replaced.
      moves = [
        ...moves.filter(
          (each) =>
            each.id !== id ||
            (!each.isOver && !(each === newest && isWaiting(each))),
        ),
        next,
      ];
    });
    if (allowed !== true) {
      tell("refused", { id, from, to: from, refused: allowed });
      return;
    }
    tell("landed", { id, from, to });
    pump();
  }

  /** Nobody moves what nobody knows the place of. */
  function isFree(id: string) {
    if (!(options.canMove?.(id) ?? true) || options.isWall?.(id)) return false;
    return !moves.some((each) =>
      options.saves === "all"
        ? isUnknown(each)
        : each.id === id && (isUnknown(each) || each.state === "saving"),
    );
  }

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
    const old = moves.findLast((each) => each.id === id);
    if (old?.state !== "refused") return;
    const { after, to } = old;
    const list = getShown().find((each) => each.id === to.list);
    const others = list?.items.filter((each) => each !== id) ?? [];
    const at = after === undefined ? 0 : others.indexOf(after) + 1;
    const isThere = after === undefined || at > 0;
    move(id, isThere ? { list: to.list, index: at } : to);
  }

  let lastCheck = 0;
  async function check(id: string) {
    const found = moves.findLast((each) => each.id === id);
    if (!found || !options.onCheck || !isUnknown(found)) return;
    if (found.state === "checking") return;
    const { key } = found;
    const mine = ++lastCheck;
    commit(() => set(key, { state: "checking" }));
    const giveUp = () => {
      const now = moves.find((each) => each.key === key);
      if (now?.state !== "checking" || mine !== lastCheck) return;
      commit(() => set(key, { state: "checkFailed" }));
      tellState(key, "checkFailed");
    };
    const timer = later(giveUp, patience());
    try {
      await options.onCheck(id);
    } catch {
      return giveUp();
    } finally {
      clearTimeout(timer);
    }
    // Late or not: the server has said where it is, so only that counts.
    const now = moves.find((each) => each.key === key);
    if (!now || !isUnknown(now)) return;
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
    const { lists, from, to, refused, isAway, height, gap } = drag!;
    const goal = refused === undefined && !isAway ? to : from;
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
      isAway: false,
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

  /** What is seen of the lists. A `data-moving-area` around them counts whole. */
  function isOutside(boxes: readonly DOMRect[]) {
    const { at, lists } = drag!;
    const area = root!
      .querySelector("[data-moving-area]")
      ?.getBoundingClientRect();
    const seen = area
      ? [area]
      : boxes.map((box, index) =>
          lists[index].scrollers
            .filter((each) => each !== document.scrollingElement)
            .map((each) => each.getBoundingClientRect())
            .reduce(
              (all, { left, top, right, bottom }) => ({
                left: Math.max(all.left, left),
                top: Math.max(all.top, top),
                right: Math.min(all.right, right),
                bottom: Math.min(all.bottom, bottom),
              }),
              box as Pick<DOMRect, "left" | "top" | "right" | "bottom">,
            ),
        );
    return (
      at.x < Math.min(...seen.map(({ left }) => left)) - beside ||
      at.x > Math.max(...seen.map(({ right }) => right)) + beside ||
      at.y < Math.min(...seen.map(({ top }) => top)) - beside ||
      at.y > Math.max(...seen.map(({ bottom }) => bottom)) + beside
    );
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
    const isAway = isOutside(boxes);
    const x = isAlone ? 0 : at.x - start.x;
    const y = at.y - start.y;
    const index = options.isSorted
      ? list.id === drag.from.list
        ? drag.from.index
        : 0
      : getSlot(list, drag.top + y - boxes[nearest].top);
    clone.style.transform = `translate3d(${x}px, ${y}px, 0)`;

    const goal = isAway ? drag.from : { list: list.id, index };
    if (
      isAway !== drag.isAway ||
      goal.list !== drag.to.list ||
      goal.index !== drag.to.index
    ) {
      const isOther = isAway !== drag.isAway || goal.list !== drag.to.list;
      if (isOther) {
        const allowed =
          goal.list === drag.from.list ||
          (options.canLand?.(drag.id, goal.list) ?? true);
        drag.refused = allowed === true ? undefined : allowed;
      }
      drag.to = goal;
      drag.isAway = isAway;
      // Beside a list that doesn't take it, no place is any different.
      if (isOther || drag.refused === undefined) {
        makeRoom();
        held = {
          id: drag.id,
          from: drag.from,
          to: drag.to,
          refused: drag.refused,
          isAway,
        };
        const number = clone.querySelector("[data-moving-number]");
        if (number) number.textContent = `${goal.index + 1}`;
        if (isOther || options.drawsPlaces) redraw();
        tell(isAway ? "away" : "over", held, 300);
      }
    }
    if (isAway) {
      drag.lastFrame = 0;
      return;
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
    const { id, clone, to, from, isAway, trail, left, top, frame, at } = drag;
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

    if (isLanding && !isAway) move(id, to);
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
    if (!isFree(drag.id)) {
      drop(false);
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
    if (letGo) {
      // A second finger. Before it is held, that is a pinch.
      letGo();
      return;
    }
    if (event.button !== 0 || event.ctrlKey || !event.isPrimary) return;
    wasDragged = false;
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

  /** A second finger, wherever it is: somebody has changed their mind. */
  function onSecond(event: PointerEvent) {
    if (drag && event.pointerId !== drag.pointer) putBack();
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
    // A key that is held is one press, or it would go on into the menu.
    if (
      event.repeat &&
      event.key === "Enter" &&
      (event.target as Element).closest("[data-moving-item] button")
    )
      event.preventDefault();
    if (!event.altKey || event.ctrlKey || event.metaKey || drag) return;
    const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
    const handle = (event.target as Element).closest<HTMLElement>(
      "[data-moving-handle]",
    );
    if (!step || !handle || options.isSorted) return;
    event.preventDefault();
    if (event.repeat) return;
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
    // A key's click has no count, and never comes from a drag.
    if (!wasDragged || event.detail === 0) return;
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
      if (!isNew) {
        // Locked meanwhile.
        if (drag && !isFree(drag.id)) queueMicrotask(() => afterChange());
        return;
      }
      // What the server says now counts, unless an answer is on its way.
      const left = moves.flatMap((move) => {
        // Sent nowhere yet, and somebody else has moved it on.
        if (
          isWaiting(move) &&
          next.saves !== "all" &&
          find(next.lists, move.id)?.list !== move.origin
        ) {
          queueMicrotask(() => cancel(move.key));
          return [move];
        }
        if (!hasNews(move, next.lists)) return [move];
        if (move.state === "saving")
          return [move.isSent ? { ...move, hadNews: true } : move];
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
      addEventListener("pointerdown", onSecond, true);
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
        removeEventListener("pointerdown", onSecond, true);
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
 * that moves it, `data-moving-area` on what they stand in if that is more than
 * the lists themselves, and an empty `role="status"` with `data-moving-status` inside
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
    states: new Map<string, Saving>(
      moves.flatMap(({ id, state, reason, hasDropped }) =>
        state === "done" ? [] : [[id, { state, reason, hasDropped }]],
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
    // Where it is now, or no choice at all, so that Enter twice moves nothing.
    const current = element.querySelector<HTMLElement>("[aria-checked=true]");
    (current ?? element).focus({ preventScroll: true });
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
    // The key that opened it may still be down.
    if (event.repeat && (key === "Enter" || key === " "))
      return event.preventDefault();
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
      className="pointer-events-none fixed inset-auto z-50 m-0 w-max max-w-[min(20rem,calc(100%-1rem))] min-w-44 overflow-y-auto overscroll-contain rounded-xl border border-border bg-popover p-1 text-start text-popover-foreground opacity-0 shadow-base outline-none focus-visible:outline-2 focus-visible:outline-ring transition-[opacity,scale,display,overlay] transition-discrete duration-100 ease-(--ease) select-none data-instant:transition-none open:pointer-events-auto open:scale-none open:opacity-100 open:duration-140 motion-safe:scale-95 motion-reduce:duration-150! starting:open:opacity-0 motion-safe:starting:open:scale-95"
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
              onClick={(event) => {
                // The second click of two was meant for what was there before.
                if (disabled || event.detail > 1) return;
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
  reload: "Load the page again before you move anything.",
  /** Follows a move that wasn't saved, when later ones weren't sent because of it. */
  dropped: "What you moved after it is back where it was.",
  check: "Check",
  checking: "Asking.",
  checkFailed: "Still no answer.",
  loading: "Getting the list",
  place: sayPlace,
  /** The place alone. */
  rank: (index: number) => ordinals[index] ?? `number ${index + 1}`,
  held: (name: string, place: string) => `${name}, held, ${place}.`,
  landed: (name: string, place: string) => `${name}, now ${place}.`,
  away: (name: string, rank: string) =>
    `Let go here, and ${name} stays ${rank}.`,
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
  /** Called with all ids in their new order. It may return a promise: `{ refused: "why" }` puts the row back, and a promise that fails means that no answer came. `moved.before` is the order it was made from. */
  onOrderChange: (
    ids: string[],
    moved: { id: string; from: number; to: number; before: string[] },
  ) => MoveAnswer | Promise<MoveAnswer>;
  /** Asks the server for the order when no answer came. Put it into `items` before the promise is done. */
  onCheck?: (id: string) => Promise<unknown>;
  /** Called with the ids whose moves have no answer yet, for a question before somebody leaves the page. */
  onWaitingChange?: (ids: string[]) => void;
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
const isLost = (state?: MoveState) =>
  state === "unknown" || state === "checking" || state === "checkFailed";

export function SortableList({
  label,
  items,
  onOrderChange,
  onCheck,
  onWaitingChange,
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
  const withDropped = (words: string, hasDropped?: boolean) =>
    hasDropped ? `${words} ${text.dropped}` : words;
  const [open, setOpen] = useState<{ id: string; button: HTMLElement }>();
  const byId = new Map(items.map((item) => [item.id, item]));

  const { rootRef, lists, held, states, move, retry, check } = useMoving({
    lists: [{ id: only, items: [...byId.keys()] }],
    saves: "all",
    onMove: ({ id, from, to }, [list], [before]) =>
      onOrderChange([...list.items], {
        id,
        from: from.index,
        to: to.index,
        before: [...before.items],
      }),
    onCheck,
    onWaitingChange,
    drawsPlaces: numbered,
    canMove: () => !disabled,
    isWall: (id) => byId.get(id)?.locked !== undefined,
    say({ what, id, to, count, refused = "", hasDropped }) {
      const name = byId.get(id)?.name;
      if (what === "gone" || name === undefined) return text.gone;
      const place = text.place(to.index, count);
      if (what === "over") return `${place}.`;
      if (what === "away") return text.away(name, text.rank(to.index));
      if (what === "refused")
        return withDropped(
          text.refused(name, text.rank(to.index), refused),
          hasDropped,
        );
      if (what === "unknown")
        return withDropped(`${name}. ${lost}`, hasDropped);
      if (what === "checkFailed") return `${name}. ${text.checkFailed}`;
      return text[what](name, place);
    },
    heldClassName:
      "rounded-lg bg-card text-card-foreground shadow-base outline outline-border",
  });
  const order = lists[0].items;
  const canMove = !disabled && order.length > 1;
  /** Then the whole order is in doubt. */
  const isStuck = [...states.values()].some(({ state }) => isLost(state));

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
            const isWrong = isLost(state) || state === "refused";
            const said =
              state === "refused"
                ? withDropped(
                    text.refused(name, text.rank(index), saving?.reason ?? ""),
                    saving?.hasDropped,
                  )
                : state === "unknown"
                  ? withDropped(lost, saving?.hasDropped)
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
                      aria-disabled={isStuck || undefined}
                      onClick={(event) => {
                        if (isStuck) return;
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
