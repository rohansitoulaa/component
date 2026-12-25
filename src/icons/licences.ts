/* The licence texts the icons need, once each. Every copied file ends with the
   ones it needs, and the licences page shows them. */

const mit = `Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`;

const isc = `Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.`;

export const licenceTexts = {
  MIT: { title: "The MIT License (MIT)", text: mit },
  ISC: { title: "ISC License", text: isc },
};

export type Notice = {
  /** What the notice covers. */
  work: string;
  url: string;
  copyright: string;
  licence: keyof typeof licenceTexts;
};

const lucide: Notice = {
  work: "Lucide",
  url: "https://github.com/lucide-icons/lucide",
  copyright: "Copyright (c) 2026 Lucide Icons and Contributors",
  licence: "ISC",
};
const feather: Notice = {
  work: "Feather",
  url: "https://github.com/feathericons/feather",
  copyright: "Copyright (c) 2013-present Cole Bemis",
  licence: "MIT",
};
const hugeicons: Notice = {
  work: "Hugeicons",
  url: "https://github.com/hugeicons/hugeicons",
  copyright: "Copyright (c) 2025 Hugeicons",
  licence: "MIT",
};
const animateIcons: Notice = {
  work: "AnimateIcons",
  url: "https://github.com/avijit07x/animateicons",
  copyright: "Copyright (c) 2025 Avijit Dey",
  licence: "MIT",
};

/* Some of Kubai's line icons equal a Lucide or Hugeicons drawing. */
const kubaiNotices: Notice[] = [
  {
    work: "Kubai Icons",
    url: "https://github.com/kubai087/kubai-icons",
    copyright: "Copyright (c) 2026 Kubai087 and the Kubai Icons contributors",
    licence: "MIT",
  },
  lucide,
  feather,
  hugeicons,
];

type Style = {
  name: string;
  /**
   * What the names of its components start with, so that the same icon from
   * two libraries can be in one project: BellIcon and AnimateBellIcon.
   */
  prefix: string;
  notices: Notice[];
};

export type Library = {
  name: string;
  url: string;
  styles: Record<string, Style>;
};

/** The libraries, in the order their versions of an icon are shown. */
export const libraries: Record<string, Library> = {
  "lucide-animated": {
    name: "Lucide Animated",
    url: "https://lucide-animated.com",
    styles: {
      "lucide-line": {
        name: "Lucide",
        prefix: "",
        notices: [
          {
            work: "Lucide Animated",
            url: "https://github.com/pqoqubbw/icons",
            copyright: "Copyright (c) 2024-2026 pqoqubbw",
            licence: "MIT",
          },
          lucide,
          feather,
        ],
      },
    },
  },
  animateicons: {
    name: "AnimateIcons",
    url: "https://animateicons.in",
    styles: {
      "lucide-line": {
        name: "Lucide",
        prefix: "Animate",
        notices: [animateIcons, lucide, feather],
      },
      "hugeicons-line": {
        name: "Hugeicons",
        prefix: "AnimateHuge",
        notices: [animateIcons, hugeicons],
      },
    },
  },
  kubai: {
    name: "Kubai",
    url: "https://github.com/kubai087/kubai-icons",
    styles: {
      "kubai-line": {
        name: "Line",
        prefix: "KubaiLine",
        notices: kubaiNotices,
      },
      "kubai-two-tone": {
        name: "Two-tone",
        prefix: "KubaiTwoTone",
        notices: kubaiNotices,
      },
    },
  },
};

export function getNotices(library: string, style: string) {
  const notices = libraries[library]?.styles[style]?.notices;
  if (!notices) throw new Error(`No licence for ${style} of ${library}`);
  return notices;
}

const list = new Intl.ListFormat("en-GB");

/** To read, such as "MIT and ISC". */
export function getLicenceNames(library: string, style: string) {
  const names = getNotices(library, style).map(({ licence }) => licence);
  return list.format(new Set(names));
}

/** Every notice, with each licence text once. */
export function getNoticeText(library: string, style: string) {
  const notices = getNotices(library, style);
  const names = [...new Set(notices.map(({ licence }) => licence))];
  return names
    .map((name) => {
      const { title, text } = licenceTexts[name];
      const holders = notices
        .filter(({ licence }) => licence === name)
        .map(({ work, copyright }) => `${copyright} (${work})`);
      return `${title}\n\n${holders.join("\n")}\n\n${text}`;
    })
    .join("\n\n");
}
