import type { Day, Picture } from "@/components/demo/day";

const picture = {
  hammers: {
    src: "/music/hammers", ratio: [900, 1600], alt: "A row of small wooden hammers beneath strings", focus: "50% 25%", aside: true,
    tiny: "data:image/webp;base64,UklGRq4AAABXRUJQVlA4IKIAAACwBACdASoYACsAP1WaxVkxqygjpWzKMCqJYwDKAdwAP1pivdR52JsILyToKhIAAP4w5efHuCEwJ0afLpARXAdE2RMm6IRHFIEEd3QBqvQx4AMRBQ1UiZxASuTmEJmF8dKbdlhyIgAOkkwg4NddWkHT1+LSwoNqngw9Xx3KT9+q4P/W2x1i9m+v2s9D7TUtpXf8qpPJ/CLLYYf22/IB5eVkuAA=",
  },
  piano: {
    src: "/music/piano", ratio: [900, 1600], alt: "Cristofori’s wooden grand piano, with its lid raised", focus: "50% 25%", aside: true,
    tiny: "data:image/webp;base64,UklGRooAAABXRUJQVlA4IH4AAABwBgCdASoqAEsAPzmYwlkvKyejqJgJceAnCWcA1XwWrzphLEU2uUX+mibkBxc2EB8ajt0FtPILSPo7CjAA/RvxUpeIYlfYIBx1pwLGor5/Q9xDegk2hK+FjtTt4MdnY+qkAlRyOi5SJLJCzJs9uCC3QaQN7WL54KkOpfIAAAA=",
  },
  theremin: {
    src: "/music/theremin", ratio: [900, 1600], alt: "Two musicians on a stage, one with her hands held beside a box", focus: "50% 24%", aside: true,
    tiny: "data:image/webp;base64,UklGRoAAAABXRUJQVlA4IHQAAAAQBACdASoYACsAP1WgxluxqyekJWsyMCqJZQDOsAVZgHDv1z3qCwGMAADww2r70Slwke+EcZ+YfuVrh789+BN0dkPcP2EVLDgQLdbUDsT6cAyXavIuy7iragzPkYajxOhU0V8FKxv2yXKkB040p0GyJhVwAA==",
  },
  sea: {
    src: "/music/sea", ratio: [900, 1292], alt: "People sitting by the sea on stone steps at sunset in Zadar", focus: "50% 30%",
    tiny: "data:image/webp;base64,UklGRmIAAABXRUJQVlA4IFYAAAAQBACdASoYACsAP02awVWwrKejMBqqqhApiWcAACu5HJvrvqgXOoAcgAD3kI/5MpL8Lq2vMRX5SXzMLp/6XQsDUxzaEY/y4t11O5uUxfdDR/yOgbwAAA==",
  },
  cave: {
    src: "/music/cave", ratio: [900, 1292], alt: "An organ keyboard in a cave filled with hanging stone formations", focus: "50% 30%",
    tiny: "data:image/webp;base64,UklGRnwAAABXRUJQVlA4IHAAAADQBACdASoYACsAP0mUvFWwKyYjNVgIAgApCWUAygAfoh9d+GQns0HeKyHEJSs3AAD+6Qw/M/5mERrCOrt+TgEYy7uGy9LcrlSTKJYLDgv5Y6A7fPHHDWrHhb183iebZEYJYnw/4JOzIIK0BH/DgwAA",
  },
  jazz: {
    src: "/music/jazz", ratio: [900, 1600], alt: "Ben Webster playing a saxophone at the Famous Door in New York", focus: "50% 25%",
    tiny: "data:image/webp;base64,UklGRn4AAABXRUJQVlA4IHIAAACQBQCdASoYACsAP1WQxlexqSijsBVaqjAqiWkAAB8k0n6sya3aV9zPY4nbfobSaKN1CPR8AAD9ZsGo3VBpq8CA4Y663eDfBfhrk16JE3P0bb3XQG16S1qHUk4/j1MKZ+hBYmq8c+0tX3+jL3ePumAAAAA=",
  },
  guitar: {
    src: "/music/guitar", ratio: [900, 1600], alt: "A hand holding down the strings of an acoustic guitar", focus: "50% 25%",
    tiny: "data:image/webp;base64,UklGRo4AAABXRUJQVlA4IIIAAAAwBQCdASoYACsAP1WWxlexqqijqrgMAjAqiWoAyrQLND7ICAgDBxBuiCXyx/BMTX3sAAD+6Lprf0mvgtKBrRJ4ztlBWlBqMDCR9kZsshkjwv9193+oZoz5nMKE4/ZtPun78bD8Ak0WOSZhijBnaBibnBPGiuXaGh+la10EM557LQAA",
  },
  glass: {
    src: "/music/glass", ratio: [900, 1600], alt: "Glass bowls lined up inside a wooden musical instrument", focus: "50% 25%", aside: true,
    tiny: "data:image/webp;base64,UklGRmgAAABXRUJQVlA4IFwAAADQBACdASoYACsAP1WSwFaxqiajtVQIAjAqiWkAABRZFkqi45PGSJxdDzHpHFDlAAD3HuWelNdqTTCmkzY/8pRd4YDruWxWVehryIrkxn1MLHbpaMaBeMcWfOgAAA==",
  },
} satisfies Record<string, Picture>;

export const music: Day = {
  id: "music",
  date: "2027-01-03",
  theme: "Music",
  line: "Not just what you hear.",
  letters: "rise",
  opening: "string",
  cover: "/music/guitar-900.webp",
  share: {
    description: "Shorten a string, watch a player’s hands and choose where the world makes music. A day of whoa to try.",
    image: "/music/share.jpg",
    alt: "whoa. Music, beside a close view of a hand on guitar strings",
  },
  cards: [
    {
      type: "guess",
      reveal: "plain",
      kind: "Guess first",
      light: "Pick a winner.",
      bold: "Which clip worked?",
      detail: "In a study, people guessed from short clips of music finalists. Which worked best?",
      choices: ["Silent video", "Sound only", "Sound and video"],
      answer: "Silent video",
      done: {
        light: "In those clips,",
        bold: "silence won.",
        detail: "People matched the judges’ choices best by watching, without sound. Not a rule for every contest.",
      },
      note: "A study of music finalists · Piano photo: The Met",
      picture: picture.hammers,
      why: {
        ask: "How could silence help?",
        diagram: "musicJudging",
        lines: [
          "People watched six-second clips of close music finalists. Silent video helped them pick the real winners.",
          "In those clips, the players’ movement gave useful clues to the judges’ choices.",
          "A repeat study found limits. With clearer differences in playing quality, hearing helped most.",
          "Sometimes, we judge music with our eyes.",
        ],
      },
    },
    {
      type: "video",
      kind: "Watch closely",
      light: "Watch her hands.",
      bold: "Where are the keys?",
      detail: "Follow the player on the right.",
      picture: picture.theremin,
      video: { mp4: "/music/theremin.mp4", webm: "/music/theremin.webm" },
      after: {
        light: "No touch.",
        bold: "Still music.",
        detail: "Her hands change the theremin’s pitch and volume.",
        show: "Show me",
        hide: "Watch again",
        picture: picture.theremin,
      },
      why: {
        ask: "How can empty air play a note?",
        diagram: "musicTheremin",
        lines: [
          "Her hand and the upright antenna hold a tiny electric charge between them.",
          "Move the hand closer, and that changes the circuit. The note rises.",
          "The other antenna controls volume. Move closer to it, and the sound gets quieter.",
          "The hands never need to touch.",
        ],
      },
    },
    {
      type: "poll",
      kind: "A poll",
      question: "Where would you stop to listen?",
      options: [
        {
          id: "sea", lead: "Beside", bold: "the sea", share: 50,
          fact: "In Zadar, waves push air through pipes hidden under the steps.",
          picture: picture.sea, dark: true,
          why: {
            ask: "How does the sea play?",
            diagram: "musicSea",
            lines: [
              "Under Zadar’s waterfront steps are pipes that make musical notes.",
              "Moving water pushes air through them, like blowing into a whistle.",
              "The pipes were chosen by people. The waves decide when they sound.",
              "The sea is the player.",
            ],
          },
        },
        {
          id: "cave", lead: "Under", bold: "a hill", share: 50,
          fact: "In Luray Caverns, rubber-tipped mallets play the hanging rocks.",
          picture: picture.cave, dark: true,
          why: {
            ask: "How can a cave be an instrument?",
            diagram: "musicCave",
            lines: [
              "This organ has no sounding pipes. Its notes come from hanging rocks.",
              "Press a key, and a wired mallet taps one. The rock vibrates and rings.",
              "The rocks were chosen and tuned for their notes. Today it can also play automatically.",
              "A whole cave becomes the instrument.",
            ],
          },
        },
      ],
      measure: "Not real votes",
    },
    {
      type: "look",
      kind: "Look inside",
      light: "A row of hammers.",
      bold: "Now pull back.",
      detail: "Inside a piano made in 1720.",
      picture: picture.hammers,
      after: {
        light: "“Piano” means",
        bold: "soft.",
        detail: "Its first name meant soft and loud. The player could choose.",
        show: "See the whole piano",
        hide: "Look inside again",
        picture: picture.piano,
      },
      why: {
        ask: "Why name a piano “soft”?",
        diagram: "musicPiano",
        lines: [
          "A harpsichord plucks its strings. Cristofori used hammers instead.",
          "A gentle press makes a softer note. A harder press makes a louder one.",
          "The hammer falls away, leaving the string free to ring.",
          "The name remembers what your fingers could change.",
        ],
      },
    },
    {
      type: "talk",
      kind: "A question",
      light: "Which song",
      bold: "takes you back?",
      detail: "Where does it take you?",
      hint: "A song, a place, a person…",
      picture: picture.jazz,
      why: {
        ask: "Why can a song bring a day back?",
        diagram: "musicMemory",
        lines: [
          "A familiar song can be a cue for a memory from your life.",
          "In a small brain-scan study, music linked to personal memories engaged a region involved in remembering yourself.",
          "The song can help you reach the scene, like a familiar smell.",
          "You may remember more than the tune.",
        ],
      },
    },
    {
      type: "site",
      kind: "Make something",
      light: "Draw a tune.",
      bold: "Then hear it.",
      detail: "Tap a little staircase in Song Maker. Press play, then change one note.",
      url: "https://musiclab.chromeexperiments.com/Song-Maker/",
      action: "Make a little song",
      note: "Google Creative Lab, Yotam Mann + Use All Five · Sound on",
      picture: picture.guitar,
      why: {
        ask: "How can dots become a song?",
        diagram: "musicGrid",
        lines: [
          "Each dot chooses a note and a moment to play it.",
          "Higher rows make higher notes. Across the grid, time moves from left to right.",
          "Press play, and the dots sound in order. No account needed.",
          "You don’t have to read music to make it.",
        ],
      },
    },
    {
      type: "guess",
      reveal: "plain",
      kind: "One last guess",
      light: "Who invented",
      bold: "the glass armonica?",
      choices: ["Isaac Newton", "Benjamin Franklin", "Galileo Galilei"],
      answer: "Benjamin Franklin",
      done: {
        light: "Benjamin Franklin.",
        bold: "Yes, that one.",
        detail: "His glass armonica turned spinning bowls into music in 1761.",
      },
      note: "An 18th-century armonica at The Met, not Franklin’s own",
      picture: picture.glass,
      why: {
        ask: "How do the bowls make music?",
        diagram: "musicGlass",
        lines: [
          "Franklin put glass bowls of different sizes on one rod. A foot pedal made them turn.",
          "Wet fingers rub their rims, making the glass vibrate.",
          "Each bowl’s size and thickness give it a note. Unlike musical glasses, these need no water inside.",
          "A tune played on spinning glass.",
        ],
      },
    },
  ],
};
