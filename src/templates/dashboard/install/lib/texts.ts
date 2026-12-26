import { formatDay } from "./dates";
import { capitalize, countFigures, countWords, inWords } from "./words";

/* Every sentence in the app, page by page. The names of the menu, the statuses
   and the kinds are in lib/app.ts, and what a row shows is in
   components/app/note-row.tsx. No page has words of its own. */

/** One row, and more than one. */
const [one, many] = ["note", "notes"];

const all = (count: number) => count.toLocaleString("en");

export const texts = {
  /** The pages, in the title of the tab and at the top. */
  pages: {
    today: "Last night",
    list: "All notes",
    one: "Note",
    new: "Leave a note",
    people: "Who’s on",
    week: "The week",
    settings: "Settings",
    signIn: "Sign in",
    nothing: "Not found",
  },

  /** What is round every page. */
  frame: {
    madeUp: "Example data. The people and the notes are made up.",
    madeUpLabel: "Example data",
    noScripts:
      "Your browser has scripts turned off. Turn them on to read the notes.",
    search: "Search notes",
    goTo: "Go to",
    getSearch: (words: string) => `Search all notes for “${words}”`,
    offline:
      "No connection. You can read what’s here. What you write waits until it’s back.",
    getAccount: (does: string, place: string) => `${does} at ${place}`,
    yours: "Notes you left",
    signOut: "Sign out",
    stillIn: "You’re still signed in.",
    signedOut: "You’ve been signed out.",
    signedOutDetail: "What you wrote is still here.",
    backIn: "I’m back in",
    signIn: "Sign in",
    saving: "Saving",
    stillSaving: "Still trying. You can go on.",
    getRing: (name: string) => `Ring ${name}`,
    everybody: "Everybody",
    you: "you",
    more: "More",
    /** Rows whose status isn't in lib/app.ts. The log has their ids. */
    getUnshown: (count: number) =>
      `${capitalize(inWords(count))} couldn’t be shown.`,
    foundNotes: "Notes",
    foundPeople: "People",
    notFound: "The search didn’t get through.",
  },

  /** Why something wasn't saved. What is still so stands in front of it. */
  why: {
    "read-only": "This is example data, so nothing was saved.",
    "not-allowed": "That isn’t yours to change.",
    offline: "There’s no connection.",
    moved: "Somebody else was faster. This is how it is now.",
    unsure: "It may have been saved. Look before you do it again.",
    failed: "That didn’t get through.",
    noAnswer: "No answer came.",
    again: "Again",
  },

  /** What is said about something that somebody typed. */
  checks: {
    getTooLong: (most: number) => `That’s too long. ${most} characters fit.`,
    noWords: "Write what happened first.",
    noKind: "Say what kind of note it is.",
    noAnswer: "Write something first.",
    nothingLeft: "Something has to be left.",
    yourName: "They need something to call you.",
    phone: "That doesn’t look like a phone number.",
    email: "That email isn’t finished. It needs an @ and an ending.",
    placeName: "It needs a name.",
  },

  /** The first page. */
  today: {
    /** `unread` is left out where nobody keeps who read what. */
    getTitle: ({
      count,
      unread,
      left = 0,
      unshown = 0,
    }: {
      count: number;
      unread?: number;
      /** How many are still to do for whoever reads this. */
      left?: number;
      /** How many are missing below. Then it is never "all of it". */
      unshown?: number;
    }) => {
      if (unread) return `${capitalize(inWords(unread))} you haven’t read`;
      if (unread === undefined && left > 0)
        return `${capitalize(inWords(left))} to do`;
      if (count === 0)
        return unshown > 0 ? "Last night" : "Nobody wrote anything last night.";
      if (unread === undefined)
        return `${capitalize(countWords(count, one, many))} from last night`;
      if (left > 0)
        return `All read. ${capitalize(inWords(left))} still to do.`;
      return unshown > 0 ? "All read." : "That’s all of it.";
    },
    getDetail: ({
      day,
      count,
      isAllRead,
      urgent,
      lastReadAt,
    }: {
      day: string;
      count: number;
      /** And nothing is left to do or missing. */
      isAllRead: boolean;
      /** The one that can't wait. */
      urgent?: string;
      lastReadAt?: string;
    }) =>
      isAllRead && count > 0
        ? `${capitalize(countWords(count, one, many))}, and you’ve read ${count === 1 ? "it" : "every one"}.${lastReadAt ? ` The last at ${lastReadAt}.` : ""}`
        : `${formatDay(day)}, ${countWords(count, one, many)}.${urgent ? ` ${urgent} can’t wait.` : ""}`,
    getEmptyDetail: (person?: string) =>
      `It was quiet, or the tablet is flat.${person ? ` ${person} was on.` : ""}`,
    one: "One",
    list: "From the night",
    getMore: (count: number) =>
      `${countWords(count, "more", "more")} from last night`,
    yours: "Yours to do",
    keys: "Tab into the list. Then J and K go through it, Enter opens, and E is “Got it”.",
    keysOnly: "Tab into the list. Then J and K go through it, and Enter opens.",
    still: "Still broken",
    getAllStill: (count: number) => `All ${all(count)}`,
    on: "On today",
    getHours: (from: string, until: string) => `${from} to ${until}`,
    open: "Open",
    gotIt: "Got it",
    read: "Read",
    notSaved: "Not saved.",
    tryAgain: "Not saved. Try again.",
    unsure: "No answer came. It may have been saved.",
    stillUnread: "It’s still not read.",
    waitingTitle: "Four you haven’t read",
    waitingDetail: "Sunday 13 June, five notes. Something can’t wait.",
    /** Somebody who has just begun sees this instead. */
    start: {
      title: "Leave the first note.",
      detail: "Somebody reads it tonight before the lights are on.",
      write: "Write a note",
      invite: "Let somebody in",
      night: "Say when your night ends",
      done: "Done",
    },
  },

  /** All of them, with the filters. */
  list: {
    label: "Notes",
    getDetail: (total: number, place: string) => `${all(total)} at ${place}.`,
    filterLabel: "Filter the notes",
    search: "Search notes",
    kind: "Kind",
    status: "Status",
    thrownAway: "Thrown away",
    getCount: (count: number) => countFigures(count, one, many),
    getRange: (from: number, until: number, count: number) =>
      `${all(from)} to ${all(until)} of ${all(count)}`,
    unread: "Not read",
    markRead: "Mark as read",
    throwAway: "Throw away",
    undo: "Undo",
    getMarked: (count: number) =>
      `${countFigures(count, one, many)} marked as read.`,
    notMarked: "Nothing was marked.",
    getThrown: (count: number) =>
      `${countFigures(count, one, many)} thrown away.`,
    getNotThrown: (count: number) =>
      `${countFigures(count, one, many)} still there.`,
    notBack: "Still thrown away.",
    notSearched: "Nothing was searched.",
    /** "No open broken things by Ada with “rye”." */
    getNothing: ({
      status,
      kind = many,
      by,
      forWhom,
      q,
      isAway,
    }: {
      status?: string;
      kind?: string;
      by?: string;
      forWhom?: string;
      q?: string;
      isAway?: boolean;
    }) =>
      `${["No", status, kind, by && `by ${by}`, forWhom && `for ${forWhom}`, q && `with “${q}”`, isAway && "were thrown away"].filter(Boolean).join(" ")}.`,
    anyStatus: "In any status",
    anyKind: "Of any kind",
    getAll: (total: number) => `Show all ${all(total)}`,
    empty: "Nothing yet. The first note goes here.",
    waitingCount: "1 to 25 of 72",
  },

  /** The page of one. */
  one: {
    history: "What happened",
    empty: "Nobody has said anything yet.",
    answer: "Tell the others",
    addAnswer: "Add",
    notAdded: "Not added.",
    more: "More",
    getRead: (name: string) => `${name} read it.`,
    notRead: "It didn’t get through that you read it.",
    /** What it is called in a message. */
    getName: (title: string, thing?: string) => thing ?? `“${title}”`,
    getNow: (name: string, is: string) => `${name} is ${is}.`,
    getStill: (name: string, is: string) => `${name} is still ${is}.`,
    getStillFor: (name: string) => `It’s still for ${name}.`,
    getStillUnder: (kind: string) => `It’s still under “${kind}”.`,
    thrownAway: "Thrown away. It stays for 30 days.",
    stillAway: "It’s still thrown away.",
    stillHere: "It’s still here.",
    bringBack: "Bring it back",
    closed: "Bring it back to add something.",
    change: "Change the words",
    words: "The note",
    wordsHint: "The first line is the title.",
    cancel: "Cancel",
    save: "Save",
    notSaved: "That didn’t get through. It’s all still here.",
    changed: "Somebody has changed it since. Now it says:",
    takeTheirs: "Use these words",
    putMine: "Put mine there",
    readBy: "Read by",
    nobodyYet: "Nobody yet",
    before: "It was here before",
    waitingTitle: "One that is as long as most of them",
    waitingDetail:
      "Third time since October. It was the same both times before.",
  },

  /** The form for a new one. */
  new: {
    words: "What happened?",
    kind: "What kind of note is it?",
    urgent: "It can’t wait",
    send: "Leave it for the morning",
    problems: {
      "read-only":
        "This is example data, so nothing was saved. It’s all still here.",
      "signed-out": "You’ve been signed out. What you wrote is still here.",
      "not-allowed": "You can’t leave notes here. It’s all still here.",
      unsure:
        "No answer came. It may have been saved, so look in All notes before you send it again.",
      failed: "That didn’t get through. It’s all still here.",
    },
  },

  people: {
    getDetail: (count: number, on?: number) => {
      const people = `${capitalize(countWords(count, "person", "people"))}.`;
      if (on === undefined) return people;
      return `${people} ${on === 0 ? "Nobody" : capitalize(inWords(on))} ${on > 1 ? "are" : "is"} on now.`;
    },
    waitingDetail: "Five people. One is on now.",
    search: "Search people",
    searchHint: "Name or what they do",
    getCount: (count: number) => countWords(count, "person", "people"),
    getNobody: (words: string) => `Nobody called “${words}”.`,
    getAll: (count: number) => `Show all ${all(count)}`,
    getMore: (count: number) => `Show ${all(count)} more`,
    name: "Name",
    today: "Today",
    does: "Does",
    phone: "Phone",
    onNow: "On now",
    getHours: (does: string, from: string, until: string, isOn: boolean) =>
      `${does}, ${isOn ? "until" : `${from} to`} ${until}`,
    getRing: (name: string) => `Ring ${name}, `,
    invite: "Let somebody in",
    email: "Email",
    role: "What they may do",
    cancel: "Cancel",
    send: "Let them in",
    invited: "The invitation is on its way.",
    exampleInvited: "Nobody was written to. This is the example.",
    exampleFailed: "This is example data, so nobody was let in.",
    failed: "That didn’t get through. Nobody was let in.",
    unsure: "No answer came. The invitation may be on its way.",
  },

  person: {
    did: { wrote: "Wrote", answered: "Answered", closed: "Dealt with" },
    getAt: (place: string) => `At ${place}`,
    yours: "For you",
    getWork: (name: string) => `For ${name}`,
    noWork: "Nothing is open.",
    waitingName: "Their full name",
    waitingDoes: "Repairs",
  },

  week: {
    empty: "Come back after the first night.",
    /** "Freezer two, three times since October." */
    getFinding: ({
      thing,
      times,
      since,
      isThisMonth,
    }: {
      thing: string;
      times: number;
      since: string;
      isThisMonth: boolean;
    }) =>
      `${thing}, ${countWords(times, "time")} ${isThisMonth ? "this month" : `since ${since}`}.`,
    /** "The door seal, both times somebody looked." */
    getOneCause: (cause: string, times: number) =>
      `${cause}, ${times === 2 ? "both times" : `all ${countWords(times, "time")}`} somebody looked.`,
    getPeriod: (period: string, isRunning: boolean) =>
      `${period}.${isRunning ? " Until now." : ""}`,
    /** Together they are one sentence. */
    getLeft: (count: number) =>
      `${countFigures(count, one, many)} left at night`,
    getRead: (count: number, time?: string) =>
      `${all(count)} read ${time ? `before ${time}` : "the next day"}`,
    getStill: (count: number) => `${all(count)} still broken`,
    waitingTitle: "Something, two times since June.",
    waitingDetail: "The same thing, both times somebody looked.",
    waitingFigures:
      "Monday 7 to Sunday 13 June. 38 notes left at night, 31 read before 06:00.",
    weeks: "Weeks",
    before: "Week before",
    after: "Week after",
    this: "This week",
    that: "That week",
    chart: "How many notes a night",
    chartItem: "Night",
    chartValue: "Notes",
    chartEmpty: "Nothing in these two weeks.",
    noCount: "The count didn’t come through.",
    /** "32 the week before. Saturday 12 June had the most, eight." The figure
        of the week itself stands at the top. */
    getSummary: ({
      before,
      most,
    }: {
      before: number | null;
      most?: { day: string; count: number };
    }) =>
      [
        before !== null &&
          `${countFigures(before, one, many)} the week before.`,
        most && `${formatDay(most.day)} had the most, ${inWords(most.count)}.`,
      ]
        .filter(Boolean)
        .join(" "),
    waitingSummary:
      "32 notes the week before. Saturday 12 June had the most, eight.",
    comesBack: "What comes back",
    nothing: "Nothing broke twice.",
    thing: "Thing",
    times: "Times",
    last: "Last time",
    since: "First time",
    cause: "What it was",
    noCause: "Not found yet",
    getLast: (when: string) => `Last ${when}`,
    getSince: (when: string) => `First ${when}`,
    getTimes: (count: number) => countWords(count, "time"),
  },

  settings: {
    you: "You",
    name: "Name",
    phone: "Phone",
    email: "Email",
    noEmail: "Without it you can’t sign in.",
    night: "While you’re asleep",
    broken: "Ring me when something breaks",
    questions: "Ring me when there’s a question",
    from: "Only after",
    nightEndsAt: "The night ends at",
    notSaved: "Not saved.",
    danger: "No way back",
    delete: "Delete what was thrown away",
    getDeleteDetail: (count: number) =>
      `${countFigures(count, one, many)}. Until then anybody can bring them back.`,
    deleteLabel: "Delete",
    getDeleteTitle: (count: number) =>
      `Delete ${countFigures(count, one, many)} for good?`,
    deleteQuestion: "Nobody can bring them back.",
    getDeleteConfirm: (count: number) =>
      `Delete ${countFigures(count, one, many)}`,
    keep: "Keep them",
    notDeleted: "That didn’t get through. Nothing was deleted.",
  },

  /** Asked before somebody leaves with words that aren't saved. */
  leave: {
    title: "Leave without saving?",
    detail: "What you wrote goes away.",
    yes: "Leave",
    no: "Keep writing",
  },

  /** In the place of a page. */
  problems: {
    list: "The notes didn’t come through.",
    people: "The list didn’t come through.",
    week: "The figures didn’t come through.",
    settings: "Your settings didn’t come through.",
    unchanged: "Nothing was changed.",
    tryAgain: "Try again",
    trying: "Trying again",
    noNote: "There’s no note here.",
    noNoteDetail: "It may have been thrown away. Those stay for 30 days.",
    noNoteAnywhere: "Look for it in the list.",
    lookThere: "Look there",
    nobody: "There’s nobody here.",
    getNobodyDetail: (place: string) => `They may have left ${place}.`,
    getNotOpen: (page: string) => `${page} isn’t open to you.`,
    getDecides: (name: string) => `${name} decides who sees it.`,
    broke: "This page fell over.",
    brokeDetail: "The others are fine.",
    nothing: "There’s nothing at this address.",
    toStart: "To the first page",
    signedOut: "You’re signed out.",
    unchecked: "Nobody checks who opens this yet.",
    uncheckedDetail:
      "So it shows nothing. Connect a login service and set signIn in lib/setup.ts.",
  },

  signIn: {
    unchecked: "Nobody checks this yet.",
    example: "Anybody with this address can open the example.",
    connect: "Connect a login service, and set signIn in lib/setup.ts.",
    open: "Open the example",
  },

  loading: "Loading",
};
