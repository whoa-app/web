/** The sample day. A new theme needs a new version of this file and its media in `public/`, nothing else. */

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

export type Card =
  | (Titled & { type: "site"; picture: Picture; url: string; action: string; note: string })
  | (Titled & { type: "photo"; picture: Picture })
  | (Titled & { type: "video"; picture: Picture; video: { mp4: string; webm: string } })
  | { type: "poll"; kind: string; question: string; options: [Option, Option] }
  | (Titled & { type: "turn"; picture: Picture; done: { light: string; bold: string } });

/** `id` is what gets saved. `lead` and `bold` are the option's half of the question. */
export type Option = { id: string; lead: string; bold: string; picture: Picture };

const picture = {
  manhattan: {
    src: "/skyline/manhattan-1932",
    ratio: [900, 1600],
    alt: "Black and white view over Manhattan in 1932, with the Chrysler Building rising above the rooftops",
    focus: "50% 40%",
    tiny: "data:image/webp;base64,UklGRiABAABXRUJQVlA4IBQBAAAQCQCdASogADkAPm0ukkakIiGhLBVbMIANiWkAw7G2RW8lljtUpSJYhG4KTJ3oED/xOSX6hOY9+R+SYCCJRyvnA6M5nXrtDvUDWCj78vRMTgAA/vyStwkt04svS5XfJXKWz/KUaR5DBxhNJOgJuwjRLTOoTTJWg0NAVZKJTZry5x8aCC0peJmGbz+zxvp+mj755u1LeLWO8q3uzJeotOnZqa1Bpv+GPlj2/+pwyK7oKR+hDdru8uZc8duEytfodA6HhevsAAh7LRu4QJaC1JRl93ljCjcyvItQaAOX/bDCdOCmHrS4OD6DGlVHRKfzFIKCv+rP87YEZN6sDKNMrmmNbp8mycUyQ3K5oQpVDuEQrr4UAAA=",
  },
  bridge: {
    src: "/skyline/bridge",
    ratio: [900, 1600],
    alt: "The Brooklyn Bridge and One World Trade Center against an orange sunset, with people on a bench by the river",
    focus: "47% 50%",
    tiny: "data:image/webp;base64,UklGRiwBAABXRUJQVlA4ICABAACQCACdASogADkAPm0ukkYkIqGhLBVcyIANiUATplCQdfiL9gEVwQXluWU233TCbCYzjKtDTKC8GpnPjpwDoALNwF5FPUwnRI7R26UCAAD+xTzHdDrewhEObbmf/hZrgFsMbCvf1zukuyRdjzID0X8fs7nBVjv9dqclQbUUy3wcg3vDmZw7yvy+nGMDPZ3vrCNFQmqXWZ6NJ1sKgdBP3Pj7+4fJtm6+E/6QQavcarbRsFRcZqwsL2+AWjMrrs1GIORgyxHQa4YIdV+W5+51pTZFWTmW0MXHrY1i/+ZLZjwxH5FsNZ/1dEKT6JcUoNvvaktMSBEm0uXcqcRat0Xun++ypxpuXy12NsQFSNEKy+4HZPIcz1AOpi6Lt6pYyrAJAAA=",
  },
  tower: {
    src: "/skyline/tower",
    ratio: [900, 1600],
    alt: "Willis Tower at night, lit up above a layer of fog",
    focus: "50% 40%",
    tiny: "data:image/webp;base64,UklGRtgAAABXRUJQVlA4IMwAAACQBwCdASogADkAPl0kjUWjoiEd/bQAOAXEsZaUgZJuc4AAeSZd2PKDlRC9oFuPDHKOWZFdtewu+/+sHplGcpE6x0OjfagA/v5JsaEFnP4EcG9VavgQZTO9NixzLbcbo9RJgdoUe0FM/aM+EdvkbAWjn480XFe3+vhfGfnjbz0VTkWfYoRRMSg6nJjsYosfRr4TJSulZ5/cQ3I2tyCzJj0/fvJH2c+6rH5P5dyhb2qfvLm7OeJ5Qxy5oLKeisQAFj60LBuaaV9mhsJQAAA=",
  },
  sunrise: {
    src: "/skyline/sunrise",
    ratio: [900, 1292],
    alt: "Chicago at sunrise, its towers catching the first light by the lake",
    focus: "80% 50%",
    tiny: "data:image/webp;base64,UklGRsoAAABXRUJQVlA4IL4AAAAQBwCdASogAC4APmEmj0WkIiGdXMwAQAYEsYBOmUJDA8wFCXLGUDdCKVdmNV5y8R52xc1sUompfsIbqPdkuaeoAAD+8gPgW0zX193i46zyDQnu5+2b9KPT9c67FbzgALX4IHcIZdrecBJWaMfhEOl+teOjE4TKgy2SQF+gRLPBRepcqVBonkwTfWrXudVbZamSqJhWUuV794V6iIAfQcBhBmqeX6gFESMDvQ0Iv1FZC+VOZ+j2HykNuNFctcAA",
  },
  lights: {
    src: "/skyline/lights",
    ratio: [900, 1292],
    alt: "Manhattan at night, thousands of windows lit around the Empire State Building",
    focus: "38% 50%",
    tiny: "data:image/webp;base64,UklGRuIAAABXRUJQVlA4INYAAAAQBwCdASogAC4APm0wkkakIyGhKqoAgA2JQBYj6G+voeCAa0QnQxt3WEBk2up6d9JTYTQJmYZTbJZCKP81EiZCAAD++nMx45c6Ay88uiPlI0k6/s7Psrtd8twvRccA74wOI51Z3xENAprhiW0AVNqmaR9avkY85TFuNlLmSd3F3OAxW3/kkFpaaBHpJFEovewsvB2PrScMsu1tYyTfiQR0AkFs8y/ArmzOYuEHcCzQ5Ly0CTqR3Knp7zGpApy/pSlXdjjiGqqbKGy7jb+wNny5SsuwgAAA",
  },
  dusk: {
    src: "/skyline/dusk",
    ratio: [900, 1600],
    alt: "",
    focus: "50% 50%",
    tiny: "data:image/webp;base64,UklGRsIAAABXRUJQVlA4ILYAAADQBwCdASogADkAPm0yk0akIyGhLBVbMIANiWUAr7ewUVmnsBvTFhzww5vvkuox8ocgygQU9GclxWkvrO89ops4XTOF9GgLAAD+69h0D0zzZUvzXJD81wf9YkxKb5B52oK7lSgRGMwojr3FvOMZTCOtttgfgevbtWBBeb0YNK+pqmSEgoaYsqdkZx1uxBI3OY3sXt82ju68Sw9p+5csExfp6ahVJJib03ttNkAIAo/6p4PIBOAAAA==",
  },
} satisfies Record<string, Picture>;

export const today: { id: string; theme: string; line: string; cards: Card[] } = {
  id: "skyline",
  theme: "Skyline",
  line: "Five things that make you go whoa.",
  cards: [
    {
      type: "site",
      kind: "A website",
      light: "Walk around",
      bold: "1940s New York",
      detail: "Nearly every building in the city, photographed for tax records.",
      url: "https://1940s.nyc/",
      action: "Open 1940s.nyc",
      note: "Preview: Manhattan in 1932, by Samuel Gottscho",
      picture: picture.manhattan,
    },
    {
      type: "photo",
      kind: "A photo",
      light: "Last light over",
      bold: "Lower Manhattan",
      detail: "The Brooklyn Bridge and One World Trade Center, from the Brooklyn side.",
      picture: picture.bridge,
    },
    {
      type: "video",
      kind: "A video",
      light: "Above the clouds in",
      bold: "Chicago",
      detail: "Willis Tower on a foggy night.",
      picture: picture.tower,
      video: { mp4: "/skyline/tower.mp4", webm: "/skyline/tower.webm" },
    },
    {
      type: "poll",
      kind: "A poll",
      question: "Sunrise skyline or city lights?",
      options: [
        { id: "sunrise", lead: "Sunrise", bold: "skyline", picture: picture.sunrise },
        { id: "lights", lead: "or city", bold: "lights?", picture: picture.lights },
      ],
    },
    {
      type: "turn",
      kind: "Your turn",
      light: "Show us",
      bold: "your skyline.",
      done: { light: "Look at", bold: "your skyline." },
      picture: picture.dusk,
    },
  ],
};
