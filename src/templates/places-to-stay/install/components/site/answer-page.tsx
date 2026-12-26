import { RequestAnswer } from "@/templates/shared/components/site/request-answer";
import type { Agency } from "../../lib/agency-type";
import type { AskAnswer } from "../../lib/ask-answer";
import { SiteFrame } from "./site-frame";

/** What the question leads to where scripts are off. */
export function AnswerPage({
  agency,
  answer: { sent, why },
}: {
  agency: Agency;
  answer: AskAnswer;
}) {
  const { ask, noPhone } = agency.copy;
  const notSent = { over: ask.overPage, changed: ask.changedPage };
  return (
    <SiteFrame agency={agency}>
      <RequestAnswer
        site={agency}
        sent={sent}
        words={{
          sent: ask.sentPage,
          notSent: why
            ? notSent[why]
            : agency.phone
              ? ask.failedPage
              : noPhone.askFailedPage,
        }}
      />
    </SiteFrame>
  );
}
