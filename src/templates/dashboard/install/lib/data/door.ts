import { may } from "../may";
import type { Setup } from "../setup";
import type { Api } from "./api";

const signedOut = async () => ({ ok: false, problem: "signed-out" }) as const;

/** Lets nobody in. */
const closed: Api = {
  getMe: signedOut,
  getCounts: signedOut,
  getToday: signedOut,
  getNotes: signedOut,
  getNote: signedOut,
  getPeople: signedOut,
  getPerson: signedOut,
  getWeek: signedOut,
  getSettings: signedOut,
  addNote: signedOut,
  addAnswer: signedOut,
  markRead: signedOut,
  change: signedOut,
  throwAway: signedOut,
  bringBack: signedOut,
  deleteThrownAway: signedOut,
  saveSettings: signedOut,
  invite: signedOut,
};

/** What only some may see is checked here, so that no page can forget it. */
function guard(api: Api): Api {
  return {
    ...api,
    async getWeek(monday) {
      const me = await api.getMe();
      if (!me.ok) return me;
      if (!may(me.data, "see-week"))
        return { ok: false, problem: "not-allowed" };
      return api.getWeek(monday);
    },
    async getSettings() {
      const [me, settings] = await Promise.all([
        api.getMe(),
        api.getSettings(),
      ]);
      if (!me.ok) return me;
      if (!settings.ok || may(me.data, "change-place")) return settings;
      const { you, night } = settings.data;
      return { ok: true, data: { you, night } };
    },
  };
}

/**
 * What the pages and the actions get to ask. Your own data without anybody who
 * checks the people is closed on a live address. There is no mix: your own data
 * never falls back to the example.
 */
export function chooseApi(
  { data, signIn }: Setup,
  isLive: boolean,
  from: { example: () => Api; own: Api },
): Api {
  if (data === "example") return guard(from.example());
  if (signIn === "none" && isLive) return closed;
  return guard(from.own);
}
