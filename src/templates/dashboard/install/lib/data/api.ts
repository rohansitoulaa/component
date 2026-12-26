import type {
  Counts,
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
  getPeople(): Promise<Result<Person[]>>;
  getPerson(id: PersonId): Promise<Result<PersonPage>>;
  /** The week that begins on this Monday, or the one that is running. */
  getWeek(monday?: string): Promise<Result<Week>>;
  getSettings(): Promise<Result<Settings>>;

  addNote(note: NewNote): Promise<Result<{ id: string }>>;
  addAnswer(id: string, text: string): Promise<Result<HistoryItem>>;
  markRead(ids: string[]): Promise<Result<void>>;
  change(id: string, change: NoteChange): Promise<Result<void>>;
  /** Only hides them. */
  throwAway(ids: string[]): Promise<Result<void>>;
  /** Until this is built, "Throw away" isn't on any page. */
  bringBack(ids: string[]): Promise<Result<void>>;
  /** For good. Only if there are still as many as the person was told. */
  deleteThrownAway(count: number): Promise<Result<void>>;
  saveSettings(change: SettingsChange): Promise<Result<void>>;
  invite(email: string, role: Exclude<Role, "owner">): Promise<Result<void>>;
};
