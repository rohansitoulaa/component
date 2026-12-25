import type { TemplateEntry } from "./templates";

type Searchable = Pick<TemplateEntry, "title" | "tags">;

const templateWords = /\b(templates?|websites?|sites?)\b/;

/**
 * Templates that fit a query, and whether they come first. They only show for
 * a word in their title or tags, because a whole site has a part for anything.
 */
export function searchTemplates<T extends Searchable>(
  templates: readonly T[],
  query: string,
) {
  const text = query.toLowerCase().trim();
  if (text === "") return { templates: [...templates], templatesFirst: true };
  const words = text.match(/[a-z0-9]+/g) ?? [];
  const asked = words.filter((word) => !templateWords.test(word));
  const found = templates.filter(({ title, tags }) => {
    const own = [title, ...tags].join(" ").toLowerCase().split(/\W+/);
    // "Plumbers" asks for a plumber.
    return asked.some(
      (word) =>
        word.length > 2 &&
        own.some((other) => other === word || `${other}s` === word),
    );
  });
  const templatesFirst = templateWords.test(text);
  // A template for something else is still a template.
  return {
    templates: found.length > 0 || !templatesFirst ? found : [...templates],
    templatesFirst,
  };
}
