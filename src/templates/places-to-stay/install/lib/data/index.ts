import "server-only";
import { agency } from "../agency";
import { owners } from "../owners";
import { gone, places } from "../places";
import { chooseApi } from "./door";
import { createFile } from "./file";
import { own } from "./own";

/** The only door to the houses. Pages never know what is behind it. */
export const api = chooseApi(agency.data, {
  file: createFile({ places, gone, owners, site: agency }),
  own,
});
