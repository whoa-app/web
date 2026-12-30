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
  | (Titled & { type: "guess"; picture: Picture; choices: string[]; answer: string; done: Done; note: string })
  | (Titled & { type: "video"; picture: Picture; video: { mp4: string; webm: string }; after: Done & { picture: Picture; show: string; hide: string } })
  | { type: "poll"; kind: string; question: string; options: [Option, Option]; measure: string }
  | (Titled & { type: "turn"; picture: Picture; done: Done });

/** What the words turn into. */
type Done = { light: string; bold: string; detail?: string };

/** `id` is what gets saved. `lead` and `bold` are the option's half of the question. `share` is an example percentage: nobody has voted yet, and `measure` has to say so. `fact` is real, about what the picture shows, and appears after a pick. */
export type Option = { id: string; lead?: string; bold: string; share: number; fact: string; picture: Picture };

const picture = {
  manhattan: {
    src: "/skyline/manhattan-1932",
    ratio: [900, 1600],
    alt: "Black and white view over Manhattan in 1932, with the Chrysler Building rising above the rooftops",
    focus: "50% 40%",
    tiny: "data:image/webp;base64,UklGRiABAABXRUJQVlA4IBQBAAAQCQCdASogADkAPm0ukkakIiGhLBVbMIANiWkAw7G2RW8lljtUpSJYhG4KTJ3oED/xOSX6hOY9+R+SYCCJRyvnA6M5nXrtDvUDWCj78vRMTgAA/vyStwkt04svS5XfJXKWz/KUaR5DBxhNJOgJuwjRLTOoTTJWg0NAVZKJTZry5x8aCC0peJmGbz+zxvp+mj755u1LeLWO8q3uzJeotOnZqa1Bpv+GPlj2/+pwyK7oKR+hDdru8uZc8duEytfodA6HhevsAAh7LRu4QJaC1JRl93ljCjcyvItQaAOX/bDCdOCmHrS4OD6DGlVHRKfzFIKCv+rP87YEZN6sDKNMrmmNbp8mycUyQ3K5oQpVDuEQrr4UAAA=",
  },
  shibam: {
    src: "/skyline/shibam",
    ratio: [900, 1599],
    alt: "Hundreds of tall, narrow tower houses packed together on a desert plain, with cliffs behind them",
    focus: "42% 55%",
    tiny: "data:image/webp;base64,UklGRlIBAABXRUJQVlA4IEYBAABQBwCdASogADkAPxF4sFEsJ6SisBv4AYAiCUAWYAFJSNW3sp6z3fNE0z1P6P0q4ULpBJsHBIr6kUfuvpPW8GpCorZgAP7x8nbnnXQX/o/IS7DrthDD3y+VLuU8m2cqlRp0uLRruKZzgeK85oHJ6eAQzsGrhC4PziI/YW0Eib2hXonnKg34nj5CXnJlCIkeuC6CGzaO5g+gawLkRxpBKJOOWY1irODa83IMtblhVWNVz9WEbF46WxfKEPhK7pCvGCOGaIn/VLpSqWTuFT2wSiDXfXOvYCUimc2D0WdM2wyqEvnovEGLOIwxXBf9VY+8/yFXp5KXmKUCLd6EkYSuKgPvoa3xP2evtDTJH9KUD435bLuKDwLVsUyab+rL1aVcWAvFYsXKmTsvirRZhSKR3s8ci+HgsRHelT/aJ4E4Og/ZFnP2VLJ0AA==",
  },
  market: {
    src: "/skyline/market",
    ratio: [900, 1599],
    alt: "A busy city street in 1906, with a streetcar, horse carts and a clock tower far ahead",
    focus: "55% 40%",
    tiny: "data:image/webp;base64,UklGRtIAAABXRUJQVlA4IMYAAAAQBwCdASogADkAPwlqsFArpaSisBgN+XAhCWkABE3BD2cY/+D0zlu3kVQ0WuZMvM9knZhakqFy6vbsFiwGLV92qAD+3zpvneGEFYvkKyIQOpx4v71dhlR9uPtqZuvB9+JPVe4nFm+g54szTLMuBQK7tjfR13rWOvI0MbX8PXhm35QPxiteFlqR2uckk3PXqZx8LGXBRn+SATDJhrfPZghipn0jRfaWQOtCSXvhOO6nXW5uZq95tOgwZE5jO2qZGcEG08gAAAA=",
  },
  ruins: {
    src: "/skyline/ruins",
    ratio: [900, 1600],
    alt: "The same city from the air six weeks later: block after block burned out, around the street and its clock tower",
    focus: "50% 40%",
    tiny: "data:image/webp;base64,UklGRhQBAABXRUJQVlA4IAgBAACQBwCdASogADkAPxF4tFGsJyUirAmZgCIJaQAUd7W601a6GYzak1e1NxhQG93LFou1ip2CfFQ7v5w+aFkspAof7VpQIAAA/q/FLyRu39KRlxHciH969y0GQcZG9DHe1BIqy4bp1z+Dp6rvvxSlBAII65PPdR8AgELZc3J5AjhyaI8JYoUKCb/ma20hOBn/6UP9IjIsp/hsFSSyDQU+75UDHxwrSD7lCRMflj03jDRb/yMn0kiP7XX+D1Op/bk0tFU6w9ni/ivghbeeNzGRYTyMMU+NTpJjjZ3p0Kud1q6W+1gd6VunATKwhaeJ6/l3KYNG8yNr8kp3g8CPnpkbb6ANxOrvK9UAAAA=",
  },
  clouds: {
    src: "/skyline/clouds",
    ratio: [900, 1292],
    alt: "Dubai’s towers standing up through a sea of cloud, with the Burj Khalifa behind them",
    focus: "55% 45%",
    tiny: "data:image/webp;base64,UklGRtgAAABXRUJQVlA4IMwAAABQBgCdASogAC4APtFWqU6oJCQiKrgKAQAaCWUAxNg4RcoEzU7KItM3bCUxuZngxHr7KCZ0wEH7a6cs1gD6ZuC7qR9sSbNVXtO+p+8c/dnaIYyfBsjW59uYzPEdo3ZIkcXMVjZ/GpoyO3GH2GjP+9Jk0IuuihHw29igwBy9Lqrz3V7Y0LKzu0MGQwEOYbqId9yIB2Yg6JtbH7fuYUYBKPPt8FsYxSQCN6OBWi9SCXZFyqQwNNrY93RjcgSxdK6ZfT76VHg02s5QJ5XXgAA=",
  },
  storm: {
    src: "/skyline/storm",
    ratio: [900, 1292],
    alt: "Lightning striking the top of a tower on Chicago’s skyline at night",
    focus: "45% 30%",
    tiny: "data:image/webp;base64,UklGRsgAAABXRUJQVlA4ILwAAABQBgCdASogAC4APslSoUunpKMhsBqtUPAZCWUAtRumhcn+uMB76LGZJ7QAiQt/HXp0U19ZcfGiVNOnUAD+7yn6ROilZ0B/1t7VLBeEuk1OEwbq/P0qU4P2K/e7ALwbDQCLPUc4NLSG/OcSkBcwiaWOraAJzi36S7u3fprYuEQU68GZbG/YEFObfvJ+i/93Hu4ipKqjzojZuDvUWFWImA8ab+kEAYxWu9sdc4iyCLdzUhz8qyOmp9gqByAAAA==",
  },
  dusk: {
    src: "/skyline/dusk",
    ratio: [900, 1600],
    alt: "San Francisco’s towers against an orange evening sky",
    focus: "35% 40%",
    tiny: "data:image/webp;base64,UklGRrABAABXRUJQVlA4IKQBAAAwCQCdASogADkAPtFap02oJSOiLBqpmQAaCWMAwoHf+4vlmY++QuRfzcTmyXd3l1UxbSL+nGPYolIlb5QYQCBky2rN/SRQ49DM0miX/H4UoPAAAP5ZC53weH8dqMwBcBM7Tw5giwE7OJ9tycSHzhVpGpeTOj87DajDNhZHkaJ+irtsH3GwZjdmIlAmYmsffI5Ahenx56g6mYPhSTtDOG2NnZ9Nt0J7a+H5ihp/M2ugDm7voC5tc9wiVu+xCpr/b/ROW6mGWDimUQCibhegSSGecWi2AHdTAJpNP+etFcT28vfdXXGi9Dp66ZYb9kUvhma65IZaWBLBsp9lryn2XtfDnxnJwY4J52r777vA9+G8R1Ya3mMYgBEF7vt4o+hrbJ3m0Q/lT7Y5HJsyzlfD39lWjHf52znyTiO16Rj9quP1FvXkiEzZbnyqpAk4Op87bz/cPFsxutZAFBrj5JjlPE6ca+J/XooT8JXlfz6jnttp05PVwsPEvhyJmGDKhAZx+6c0cbd+Tw5S6BAj3Oa0YxbxJ0+Oi2VQhEFjSZAFAoGu5/DAAAA=",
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
      light: "Every building in",
      bold: "1940 New\u00a0York.",
      detail: "Photographed one by one, for tax records. More than 720,000 pictures, all on one map.",
      url: "https://1940s.nyc/",
      action: "Open 1940s.nyc",
      note: "Preview: Manhattan in 1932, by Samuel Gottscho",
      picture: picture.manhattan,
    },
    {
      type: "guess",
      kind: "A guess",
      light: "What are these towers",
      bold: "made of?",
      choices: ["Concrete", "Stone", "Mud"],
      answer: "Mud",
      done: {
        light: "They’re made of",
        bold: "mud.",
        detail: "Shibam, Yemen. Built in the 16th century, up to seven storeys high. They call it the Manhattan of the desert.",
      },
      note: "Photo: Jialiang Gao, CC BY-SA 3.0",
      picture: picture.shibam,
    },
    {
      type: "video",
      kind: "A video",
      light: "This street had",
      bold: "four days left.",
      detail: "San Francisco, 14 April 1906, filmed from a cable car.",
      picture: picture.market,
      video: { mp4: "/skyline/market.mp4", webm: "/skyline/market.webm" },
      after: {
        light: "Then it was",
        bold: "gone.",
        detail: "An earthquake, then three days of fire. The same street and clock tower six weeks later, from a kite.",
        show: "See what happened",
        hide: "Back to the street",
        picture: picture.ruins,
      },
    },
    {
      type: "poll",
      kind: "A poll",
      question: "An hour at the top. Which view?",
      options: [
        { id: "clouds", lead: "Above", bold: "the clouds", share: 57, fact: "That’s desert fog. The UAE gets up to 50 nights of it a year.", picture: picture.clouds },
        { id: "storm", lead: "or inside", bold: "the storm", share: 43, fact: "Lightning hit this Chicago tower 38 times in 2023.", picture: picture.storm },
      ],
      measure: "Example result, not real votes.",
    },
    {
      type: "turn",
      kind: "Your turn",
      light: "Which skyline",
      bold: "stopped you?",
      detail: "The one in front of you, or one from your photos.",
      done: { light: "Your skyline,", bold: "doubled." },
      picture: picture.dusk,
    },
  ],
};
