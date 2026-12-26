/* What needs more than a line, on the page that an agent reads. */

const fixed = `Only a list or a word, no code:

- The states: \`statuses\` in \`lib/app.ts\`, two to eight in a fixed order. Each says its label, how it stands in a sentence, what the button to it says, and whether it is finished. The list, the filters, the buttons, "Undo" and the numbers follow.
- The kinds: \`kinds\` in the same file, with words of their own for a state if they need some. An empty list, and nothing asks for a kind.
- Whom a row names, \`who\`: without \`by\` or \`for\` the column, the filter and the line on the page go.
- What the data can't answer: \`leftOut\`.
- What stands in the bar at the bottom of a phone: \`inBar\` on up to three lines of the menu. "Leave a note" and "More" are there by themselves.
- What is said: \`lib/texts.ts\`.

One file, a few lines: what a row shows (\`components/app/note-row.tsx\`), who may do what (\`lib/may.ts\`), what is on the first page (\`getToday\` in \`lib/data/own.ts\`).

Fixed, and code to change:

- One kind of thing. Orders and customers with pages of their own are a second list, a second page and new functions in \`lib/data/api.ts\`.
- A row goes one way. The button leads to the next state, and the select on its page to any. There are no branches, and nobody is asked why.
- The first page is what came in, what is still to do for whoever is signed in, what is left from before, and who works today. Without read marks what is to do comes first.
- A row can have a day or a time it is due, \`due\`. The form for a new one doesn't ask for it.
- The form for a new one asks for the words, the kind, for whom and whether it can wait. Another field goes through \`components/app/note-form.tsx\` and \`lib/changes.ts\`, which checks it.
- The week counts nights and what broke twice (\`lib/data/week.ts\`). For other figures write that page again, or leave it out.
- Three roles and one place at a time.
- In the code it is called a note. Nobody who uses the app sees that, so it can stay.`;

const worked = `An order that goes through four stages and is promised for a day. Four files, without the sentences and the data.

\`lib/app.ts\`:

\`\`\`ts
statuses: [
  { id: "ordered", label: "Ordered", is: "ordered" },
  { id: "cut", label: "Being cut", is: "being cut", button: "Start cutting" },
  { id: "ready", label: "Ready", is: "ready", button: "It’s ready" },
  {
    id: "collected",
    label: "Collected",
    is: "collected",
    button: "They have it",
    back: "They don’t have it",
    isFinished: true,
  },
],
kinds: [],
who: { for: { label: "With", anyone: "Anybody", nobody: "Nobody yet" } },
\`\`\`

The day itself is \`due\`, which every row can have. Give back a day, "2027-06-18", or a moment, "2027-06-14T07:30-07:00". The first page then says "By 18 Jun" or "By 07:30" where the time stood, and sorts by it. What is finished isn't due any more. Without it nothing changes.

\`lib/query.ts\`, so that the list can be sorted by it. \`sort\` in \`NoteQuery\` needs the two names as well:

\`\`\`ts
const sorts = ["-written", "written", "title", "-title", "due", "-due"] as const;
\`\`\`

\`components/app/note-row.tsx\`, a column in \`getColumns\`, and "Promised" instead of "Due" in \`getFacts\`:

\`\`\`tsx
{
  key: "due",
  header: "Promised",
  width: "8rem",
  sortBy: ({ due }) => due ?? "",
  cell: ({ due }) => due && formatDay(due, { short: true }),
},
\`\`\`

\`lib/data/own.ts\`: \`getToday\` answers with what is promised for today in \`notes\`, with what is late in \`still\` and with what this person has to do in \`yours\`. \`getCounts\` counts the same two, and \`getNotes\` sorts by \`due\`. What today is comes from \`getNow()\` and \`getLocalTime(app.timeZone, …)\`, never from the server's own clock.`;

const proof = `Own data on an empty production app passes every search, because nobody is signed in and nothing is shown. So prove it on a build that shows something, in a copy of the folder that is deleted afterwards:

1. Copy the folder without \`.next\` and \`node_modules\`, and run \`npm ci\` in the copy: a link to the other \`node_modules\` stops the build. In the copy only: \`const isLive = () => false;\` in \`lib/data/try-out.ts\`, and \`signIn: "elsewhere"\` in \`lib/setup.ts\`. Never do this in the app itself.
2. \`npm run build\`, then \`npx next start -H 127.0.0.1 -p 4200\` with \`TRY_AS\` as somebody from the first place and data on this computer.
3. Ask for every page, for the same address with the header \`RSC: 1\`, and for every script that the pages name. Keep all the answers.
4. First search them for something that has to be there, such as the title of a row of the first place. If it isn't, the rest proves nothing.
5. Then for what may never be there: every title, name and phone number of the second place, the token, the address of the API, and the fields that \`lib/data/types.ts\` doesn't name.
6. Ask for the page of a row of the second place by its id. It is "not found", and in the words of one that never was.

\`npm run dev\` is no proof: React sends what the server had in hand along for its own tools.`;

export const guides = [
  { title: "What is fixed and what isn’t", text: fixed },
  { title: "A thing with stages and a promised day", text: worked },
  { title: "Prove that nothing private gets out", text: proof },
];
