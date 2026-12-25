export type Setup = {
  /** Where the data comes from: the made-up example, or lib/data/own.ts. */
  data: "example" | "own";
  /**
   * Who makes sure that only the right people get in.
   *
   * - "none": nobody. Your own data then answers nothing on a live address.
   * - "own": `getMe` in lib/data/own.ts asks your login service.
   * - "elsewhere": something in front of this app lets only the right people
   *   through, such as a company network or a proxy. If that isn't so,
   *   everybody can read everything. `getMe` still has to say who it is.
   */
  signIn: "none" | "own" | "elsewhere";
};

export const setup: Setup = { data: "example", signIn: "none" };
