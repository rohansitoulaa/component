import type { StaySite } from "../places-type";
import type { Api } from "./api";

/** What the pages get to ask. There is no mix: your own data never falls back
    to the houses in the file. */
export function chooseApi(
  data: StaySite["data"],
  from: { file: Api; own: Api },
): Api {
  return data === "own" ? from.own : from.file;
}
