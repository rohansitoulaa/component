import { toast } from "@/library/toast/toast";
import { texts } from "../../lib/texts";

const id = "saving";
/** What is on its way for longer than a second. All of it has one message. */
const late = new Set<symbol>();

/** The change is on the page already. This only says that it isn't saved yet. */
export async function saySlow<T>(saving: Promise<T>): Promise<T> {
  const key = Symbol();
  const timers = [
    setTimeout(() => {
      if (late.size === 0) toast.loading(texts.frame.saving, { id });
      late.add(key);
    }, 1000),
    setTimeout(() => toast.loading(texts.frame.stillSaving, { id }), 8000),
  ];
  try {
    return await saving;
  } finally {
    timers.forEach(clearTimeout);
    if (late.delete(key) && late.size === 0) toast.dismiss(id);
  }
}
