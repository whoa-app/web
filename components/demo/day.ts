/** What a day is made of. Each one is a file in `days/` with its own media in `public/`. */

export type Swipe = "whoa" | "pass";

/** `src` has no ending: `-900.webp` and `-1440.webp` are added to it. */
export type Picture = {
  src: string;
  ratio: [number, number];
  alt: string;
  /** The part to keep when only a narrow strip is shown, as an object-position. */
  focus: string;
  /** A tiny version, shown until the real one arrives. */
  tiny: string;
};

type Titled = { kind: string; light: string; bold: string; detail?: string };

/**
 * `reveal` is how a guess is answered: `zoom` starts close in and pulls back, `colour` starts in black and white.
 * `effect` is what happens to a photo someone adds. `choices` are asked about it afterwards, each with its own answer.
 */
export type Card =
  | (Titled & { type: "site"; picture: Picture; url: string; action: string; note: string })
  | (Titled & { type: "guess"; picture: Picture; reveal: "zoom" | "colour"; choices: string[]; answer: string; done: Done & { note?: string }; note: string })
  | (Titled & { type: "video"; picture: Picture; video: { mp4: string; webm: string }; after: Done & { picture: Picture; show: string; hide: string } })
  | { type: "poll"; kind: string; question: string; options: [Option, Option]; measure: string }
  | (Titled & { type: "turn"; picture: Picture; effect: "lake" | "light"; done: Done; choices?: (Done & { label: string })[] });

/** What the words turn into. */
type Done = { light: string; bold: string; detail?: string };

/** `id` is what gets saved. `lead` and `bold` are the option's half of the question. `share` is an example percentage: nobody has voted yet, and `measure` has to say so. `fact` is real, about what the picture shows, and appears after a pick. `dark` is for a picture that is black behind the words already. */
export type Option = { id: string; lead?: string; bold: string; share: number; fact: string; picture: Picture; dark?: boolean };

export type Day = {
  /** Also its address: whoa.social/<id>. */
  id: string;
  theme: string;
  line: string;
  /** How the theme's letters arrive. */
  letters: "rise" | "drift";
  /** Something to do before the five. Each is a component, listed in `demo.tsx`. */
  opening?: "lift" | "hello";
  /** Shown on the homepage before it's opened. */
  cover: string;
  /** For search and shared links. `image` is 1200 by 630. */
  share: { description: string; image: string; alt: string };
  cards: Card[];
};
