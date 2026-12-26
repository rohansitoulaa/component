import "server-only";
import { owners } from "../owners";
import { places } from "../places";
import { varnside } from "../varnside";
import { chooseApi } from "./door";
import { createFile } from "./file";
import { own } from "./own";

/** The only door to the houses. Pages never know what is behind it. */
export const api = chooseApi(varnside.data, {
  file: createFile({ places, owners, site: varnside }),
  own,
});
