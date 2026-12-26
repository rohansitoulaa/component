export type Setup = {
  /** Where the data comes from: the made-up example, or lib/data/own.ts. */
  data: "example" | "own";
  /**
   * Who makes sure that only the right people get in.
   *
   * - "none": nobody. Your own data then answers nothing on a live address.
   *   While developing it does, and `npm run dev` can be opened by everybody on
   *   the same network. Start it with `npm run dev -- -H 127.0.0.1`.
   * - "own": `getMe` in lib/data/own.ts asks your login service.
   * - "elsewhere": something in front of this app lets only the right people
   *   through, such as a company network or a proxy. If that isn't so,
   *   everybody can read everything. The address of the app itself must not
   *   be open to anybody but the proxy. `getMe` still has to say who it is:
   *   it checks the signature of the token that the proxy sends. A plain
   *   header with a name in it can be written by anybody.
   */
  signIn: "none" | "own" | "elsewhere";
};

export const setup: Setup = { data: "example", signIn: "none" };
