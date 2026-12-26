import type {
  Counts,
  Found,
  HistoryItem,
  Me,
  NewNote,
  NoteChange,
  NotePage,
  NoteQuery,
  NoteWithHistory,
  Person,
  PersonId,
  PersonPage,
  Result,
  Role,
  Settings,
  SettingsChange,
  Today,
  Week,
} from "./types";

/** Every question and every change. Whatever has the data answers these. */
export type Api = {
  getMe(): Promise<Result<Me>>;
  getCounts(): Promise<Result<Counts>>;
  getToday(): Promise<Result<Today>>;
  getNotes(query: NoteQuery): Promise<Result<NotePage>>;
  getNote(id: string): Promise<Result<NoteWithHistory>>;
  /**
   * What fits these words, for the search that opens with Ctrl K. It is asked
   * while somebody types, so take an index and stop at five of each. Left out,
   * Ctrl K only knows the pages.
   */
  getFound(words: string): Promise<Result<Found>>;
  /**
   * Who wrote each of these, in one question. "not-found" if one isn't there.
   * Left out, only the owner and the lead change what others see, and `getNote`
   * is asked for each of them instead, to see whether it is there.
   */
  getWriters(ids: string[]): Promise<Result<PersonId[]>>;
  getPeople(): Promise<Result<Person[]>>;
  getPerson(id: PersonId): Promise<Result<PersonPage>>;
  /** The week that begins on this Monday, or the one that is running. */
  getWeek(monday?: string): Promise<Result<Week>>;
  getSettings(): Promise<Result<Settings>>;

  /**
   * The same `key` comes again when somebody sends it again because no answer
   * came. Keep it with the person, the two together unique, and answer the
   * second time with what the first one made.
   *
   * Can your data not keep a key? Then look first whether the same person wrote
   * the same words in the last ten minutes, and answer with that. Two at the
   * same moment still get through, and only a key stops those.
   */
  addNote(note: NewNote, key?: string): Promise<Result<{ id: string }>>;
  addAnswer(
    id: string,
    text: string,
    key?: string,
  ): Promise<Result<HistoryItem>>;
  /** For all of these: if one isn't there, "not-found" and nothing is done. */
  markRead(ids: string[]): Promise<Result<void>>;
  /**
   * With everything that is changed comes in `from` what the page showed. Is it
   * so already? Then this one arrived before, and all is well: that is why a
   * change needs no key. Is it neither? "moved". Ask and write in one step, such
   * as UPDATE … WHERE status = from.
   */
  change(id: string, change: NoteChange): Promise<Result<void>>;
  /** Only hides them. The app says that they stay for 30 days, so a job on your server has to delete the older ones. */
  throwAway(ids: string[]): Promise<Result<void>>;
  /** Until this is built, nothing can be thrown away on any page. */
  bringBack(ids: string[]): Promise<Result<void>>;
  /** For good. Only if there are still as many as the person was told. */
  deleteThrownAway(count: number): Promise<Result<void>>;
  /** Without a key too: the same values twice are the same values. */
  saveSettings(change: SettingsChange): Promise<Result<void>>;
  /**
   * Sends an email, so limit how often. It has no key, and somebody who got no
   * answer sends it again: the same address within ten minutes is one email.
   */
  invite(email: string, role: Exclude<Role, "owner">): Promise<Result<void>>;
};

/**
 * The same for whatever has the data. Every function but `getMe` is told who is
 * asking, and is only called when somebody is.
 */
export type Data = Pick<Api, "getMe"> & {
  [Name in Exclude<keyof Api, "getMe">]: (
    me: Me,
    ...given: Parameters<Api[Name]>
  ) => ReturnType<Api[Name]>;
};
