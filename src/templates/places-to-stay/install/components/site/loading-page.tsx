import type { Agency } from "../../lib/agency-type";
import type { Search } from "../../lib/places-type";
import { Road } from "./road";
import type { Navigate } from "./search-bar";
import { SiteFrame } from "./site-frame";

/* React brings what comes later in a hidden element and puts it in its place
   with a script. Without scripts, this shows it where it is. */
const styles = `[data-loading] { display: none } [hidden][id^="S:"] { display: block !important }`;

/** Until the houses come for the first time. The search works already. */
export function LoadingPage({
  agency,
  today,
  search,
  navigate,
}: {
  agency: Agency;
  today: string;
  search: Search;
  navigate?: Navigate;
}) {
  return (
    <div data-loading>
      <noscript>
        <style>{styles}</style>
      </noscript>
      <SiteFrame agency={agency} current="/">
        <Road
          site={{ base: agency.base, locale: agency.locale }}
          path="/"
          search={search}
          today={today}
          isFolded
          pick={agency.copy.home.pick}
          submitLabel={agency.copy.home.show}
          navigate={navigate}
          lists={[
            {
              title: agency.copy.home.loading,
              headingLevel: 1,
              items: [],
              loading: true,
            },
          ]}
        />
      </SiteFrame>
    </div>
  );
}
