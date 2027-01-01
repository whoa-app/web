import type { DiagramName } from "@/components/demo/diagrams";

/** What a day is made of. Each one is a file in `days/` with its own media in `public/`. */

/** `next` is the arrow: it moves on without saying either. */
export type Swipe = "whoa" | "pass" | "next";

/** What someone did on a card, so it's still there when they come back to it. */
export type Kept = string | number | boolean | null;

/** `src` has no ending: `-900.webp` and `-1440.webp` are added to it. */
export type Picture = {
  src: string;
  ratio: [number, number];
  alt: string;
  /** The part to keep when only a narrow strip is shown, as an object-position. */
  focus: string;
  /** A tiny version, shown until the real one arrives. */
  tiny: string;
  /** Has to be seen whole, so on a phone on its side it stands beside the words. "high" also moves it up on a short phone. */
  aside?: boolean | "high";
};

/** Why it happens: what it seemed and what it is, then the cause, beside a drawing of the part that's hard to picture. The last line is set larger, so it's the one worth remembering. `label` is its button: two to four words that fit this card only, and on a card that's always open they can't give anything away. */
export type Why = { label?: string; ask: string; diagram: DiagramName; lines: string[] };

/** A page someone can open to go deeper. `title` is what it answers or shows, `by` is who made it, and `why` is what makes it worth opening, in a few words. It has to support what the card says, and someone has to have read it. On a card that's always open, `title` can't give the answer away. */
export type Source = { title: string; by: string; why: string; url: string };

type Titled = { kind: string; light: string; bold: string; detail?: string; why?: Why };

/**
 * `reveal` is how a guess is answered: `zoom` starts close in and pulls back, `colour` starts in black and white.
 * `dots` is drawn live, and the picture is only for the end. `plain` leaves the picture as it is. A guess with no `answer` has no right one.
 * `look` is one place seen from two spots, and `pair` is one picture shown twice, side by side.
 * `drawing` is one picture across both sides of a poll. Only then can the poll have a `why` of its own: otherwise it goes on the side it explains.
 * `talk` asks something with no right answer. `hint` is what the empty box says. Only the question is ever sent, and only by the visitor.
 * `steps` takes our own picture through a change, one tap at a time, and `effect` is the change. `note` says how true to life it is.
 * On a `turn`, `effect` is what happens to a photo someone adds. `choices` are asked about it afterwards, each with its own answer.
 */
export type Card = { /** Two or three, easiest first. */ sources: Source[] } & (
  | (Titled & { type: "site"; picture: Picture; url: string; action: string; note: string })
  | (Titled & { type: "guess"; picture: Picture; reveal: "zoom" | "colour" | "dots" | "plain"; choices: string[]; answer?: string; done: Done & { note?: string }; note: string })
  | (Titled & { type: "video"; picture: Picture; video: { mp4: string; webm: string }; after: Done & { picture: Picture } & Switch })
  | (Titled & { type: "look"; picture: Picture; after: Done & { picture: Picture } & Switch })
  | (Titled & { type: "pair"; picture: Picture; after: Done & Switch })
  | (Titled & { type: "talk"; picture: Picture; hint: string })
  | (Titled & { type: "steps"; picture: Picture; effect: "sink"; steps: (Done & { label: string })[]; note: string })
  | ({ type: "poll"; kind: string; question: string; options: [Option, Option]; measure: string } & ({ drawing: Picture; why?: Why } | { drawing?: undefined; why?: undefined }))
  | (Titled & { type: "turn"; picture: Picture; effect: "lake" | "light" | "near"; done: Done; choices?: (Done & { label: string; why?: Why })[] })
);

/** The button that turns a card over, and back. */
type Switch = { show: string; hide: string };

/** What the words turn into. */
type Done = { light: string; bold: string; detail?: string };

/** `id` is what gets saved. `lead` and `bold` are the option's half of the question. `share` is an example percentage: nobody has voted yet, and `measure`, shown beside each one, has to say so. `fact` is real, about what the picture shows, and appears after a pick. `why` explains that side only, and its button goes under that side's fact. `dark` is for a picture that is black behind the words already. */
export type Option = { id: string; lead?: string; bold: string; share: number; fact: string; why?: Why; picture: Picture; dark?: boolean };

export type Day = {
  /** Also its address: whoa.social/<id>. */
  id: string;
  /** When it opens, at midnight wherever the visitor is: "2027-01-01". */
  date: string;
  theme: string;
  line: string;
  /** How the theme's letters arrive. It comes from the theme, so a new day brings its own. Kept in `titles.tsx`. */
  letters: "rise" | "float" | "tilt" | "swell" | "pluck";
  /** Something to do before the cards. Each is a component, listed in `demo.tsx`. */
  opening?: "lift" | "hello" | "squares" | "ball" | "string";
  /** Shown on the homepage before it's opened. */
  cover: string;
  /** For search and shared links. `image` is 1200 by 630. */
  share: { description: string; image: string; alt: string };
  cards: Card[];
};
