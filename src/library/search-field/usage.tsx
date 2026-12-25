import { SearchField } from "./search-field";

export function SiteSearch() {
  return (
    <form role="search" action="/search">
      <SearchField
        name="q"
        label="Search recipes"
        placeholder="Search recipes"
        shortcut="/"
        className="max-w-xs"
      />
    </form>
  );
}
