import type { Day, Picture } from "@/components/demo/day";

const picture = {
  bow: {
    src: "/music/bow", ratio: [900, 1600], alt: "A pianist in a white dress bowing beside a grand piano", focus: "50% 25%", aside: true,
    tiny: "data:image/webp;base64,UklGRp4AAABXRUJQVlA4IJIAAACQBgCdASoqAEsAPzmSw1mvKaejpnVaqeAnCWkAAJDfpk6975/Cr0WrvXLtOfH3Ee/B/MAjTg0elL/TJAMAAP7utiu2CP9HvGldzDxYVgj57qG855kgdY9txkoKETqb0bZVJpjwP0SJyTIhcJy5lCLG5SDZMH0D2bsw04zS38Eb6qFROUA1zsHfUojZP4AAAAAAAA==",
  },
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
    src: "/music/sea", ratio: [900, 1292], alt: "People sitting on stone steps by the sea at sunset in Zadar", focus: "50% 0%",
    tiny: "data:image/webp;base64,UklGRq4AAABXRUJQVlA4IKIAAABQBgCdASoqADwAPzmMuVUvKaW2MBVaqsAnCWUAwrxWMxAVhfGvEgK9X85yDbeqWKxOlc8LheFa0tl1AAD+52NfQ+OxV9Z4UjQolIvmjoVPEZ34SpCI3ykyRP8xPm5CBvsljxvGt44i7oce3uqjdkey9twlGlCDbWGyiRjpC3/e9sevxTwcvgx8wqSOU1jOBToSYJ29DQPyA+tG4qKf+gAAAAA=",
  },
  cave: {
    src: "/music/cave", ratio: [900, 1292], alt: "An organ keyboard in a cave filled with hanging stone formations", focus: "50% 30%",
    tiny: "data:image/webp;base64,UklGRnwAAABXRUJQVlA4IHAAAADQBACdASoYACsAP0mUvFWwKyYjNVgIAgApCWUAygAfoh9d+GQns0HeKyHEJSs3AAD+6Qw/M/5mERrCOrt+TgEYy7uGy9LcrlSTKJYLDgv5Y6A7fPHHDWrHhb183iebZEYJYnw/4JOzIIK0BH/DgwAA",
  },
  jazz: {
    src: "/music/jazz", ratio: [900, 1600], alt: "Ben Webster playing a saxophone at the Famous Door in New York", focus: "50% 25%",
    tiny: "data:image/webp;base64,UklGRnoBAABXRUJQVlA4IG4BAAAQDACdASoqAEsAPzmSv1qvKSYkJnVaqeAnCWkAAHkTHwrIvnRZ9EJtYL1WQfs1ls4iaaXIC0NPcKb6vEm4tpzpXMCSvxf/cs3j0fvqq+9Saks1H5QiIB4UW8nU/6RvCPZoHGT9+GlbdgAA+dhR8j9KMw5KF3BHvubQNzFSQMbOMzMJ2K4jlG5U0f8ABo3ECWaU1Uq2RyCMA9k9wHRxJKIT65R9rWbJzAHI09QbTUX6ePd+hXLQtR4aEUB2rDdAAx3PYjLSu+DsnPJJh+26UK4q3YqtxPb96B1XPRmugGD6XDdYtBgzaXuVAFrkv0/nkW1XDG+jZhAyj3l6rreGXgKvXfBHYSVpAZdAEJtddhqyDiBdwa4X2+p1Aaq5gD9s4kGjyJ8/BD9P24YiFihIW0iH0uSvpcv1tCPIffXoskcFYX+ee7rwE0XNq2VL7onKlJPKNrjU3OUhnAMyoH3rJVvYnzl/eqwbWI/kOS8roAA=",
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
  letters: "pluck",
  opening: "string",
  cover: "/music/guitar-900.webp",
  share: {
    description: "Shorten a string and hear it change. Hear how a cave plays a tune, then draw one of your own. A day full of whoas to try.",
    image: "/music/share.jpg",
    alt: "whoa. A day of music, beside a hand on guitar strings",
  },
  cards: [
    {
      type: "guess",
      reveal: "plain",
      kind: "Guess first",
      light: "Spot the winning musician.",
      bold: "Which clip helps most?",
      choices: ["Silent video", "Sound only", "Sound and video"],
      answer: "Silent video",
      done: {
        light: "The one with",
        bold: "no sound.",
        detail: "With sound only, people did worse than picking at random. Not every contest works this way.",
      },
      note: "Photo: a contest winner in 1984, not from the study",
      picture: picture.bow,
      why: {
        ask: "How can silence win?",
        diagram: "musicJudging",
        lines: [
          "People got six seconds of each of three top players, then guessed who won the contest.",
          "With silent video, they were right about half the time. With sound only, about a quarter.",
          "It’s like picking a cake by its icing. But when one player was clearly better, a later study found listening worked best.",
          "Sometimes we judge music with our eyes.",
        ],
      },
      sources: [
        { title: "How to win that music contest", by: "NPR", why: "An easy read about the study", url: "https://www.npr.org/sections/health-shots/2013/08/20/213551358/how-to-win-that-music-competition-send-a-video" },
        { title: "Sight over sound", by: "Chia-Jung Tsay, PNAS", why: "The study itself, free to read", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3767512/" },
        { title: "When does it stop working?", by: "Mehr and others, PLOS ONE", why: "The later study that tested its limits", url: "https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0202075" },
      ],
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
        light: "She plays it",
        bold: "without touching.",
        detail: "It’s called a theremin. One hand changes the note, the other changes how loud it is.",
        show: "Show me",
        hide: "Watch it again",
        picture: picture.theremin,
      },
      why: {
        ask: "How can empty air play a note?",
        diagram: "musicTheremin",
        lines: [
          "Inside the box, electricity wobbles very fast. The box turns that wobble into a note.",
          "A hand near the upright antenna changes the wobble, even without touching it.",
          "It’s like walking up to a fire. Closer feels hotter. Here, closer sounds higher.",
          "Her hands play the gap, not the box.",
        ],
      },
      sources: [
        { title: "A short introduction to the theremin", by: "Carolina Eyck", why: "Hear one, from a famous player", url: "https://www.youtube.com/watch?v=-QgTF8p-284" },
        { title: "Play one yourself", by: "Femur Design", why: "A theremin in your browser, with sound", url: "https://femurdesign.com/theremin/" },
        { title: "The science of the theremin", by: "Physics Today", why: "What the electricity is doing", url: "https://physicstoday.aip.org/news/playing-with-electromagnetic-waves-the-science-of-the-theremin" },
      ],
    },
    {
      type: "poll",
      kind: "A poll",
      question: "Where would you stop to listen?",
      options: [
        {
          id: "sea", lead: "Beside", bold: "the sea", share: 46,
          fact: "In Zadar, Croatia, waves push air through pipes hidden under these steps.",
          picture: picture.sea,
          why: {
            ask: "How does the sea play?",
            diagram: "musicSea",
            lines: [
              "Under these steps are 35 pipes, each a different size.",
              "A wave rolls in and pushes air through them. It’s like you blowing across the top of a bottle.",
              "People chose the pipes. The waves decide what plays next.",
              "The sea makes up the tune as it goes.",
            ],
          },
        },
        {
          id: "cave", lead: "Inside", bold: "a cave", share: 54,
          fact: "In Luray Caverns, USA, this organ plays by tapping the hanging rocks.",
          picture: picture.cave,
          why: {
            ask: "How can rocks play a tune?",
            diagram: "musicCave",
            lines: [
              "Press a key, and a small rubber-tipped hammer taps a rock hanging from the ceiling.",
              "The rock rings, like a glass tapped with a spoon.",
              "Its maker spent three years on it, tapping rocks all over the cave to find the right notes.",
              "The whole cave is the instrument.",
            ],
          },
        },
      ],
      measure: "Not real votes",
      sources: [
        { title: "Hear the sea play", by: "Meanderbug", why: "A short video from the steps in Zadar", url: "https://www.youtube.com/watch?v=n86pF-wQKrw" },
        { title: "Hear the cave play", by: "Great Big Story", why: "A short film inside Luray Caverns", url: "https://www.youtube.com/watch?v=vm1_aCjrC5o" },
        { title: "How the rocks were found", by: "Luray Caverns", why: "The story of the man who built it", url: "https://luraycaverns.com/news/the-great-stalacpipe-organ/" },
      ],
    },
    {
      type: "look",
      kind: "Look inside",
      light: "Tiny wooden hammers.",
      bold: "What are they for?",
      detail: "This is 300 years old. Guess, then pull back.",
      picture: picture.hammers,
      after: {
        light: "It’s the oldest",
        bold: "piano left.",
        detail: "Made in 1720. Its first name meant “soft and loud”. We kept only the soft: piano.",
        show: "See the whole thing",
        hide: "Look inside again",
        picture: picture.piano,
      },
      why: {
        ask: "Why call it “soft and loud”?",
        diagram: "musicPiano",
        lines: [
          "The harpsichord came first. It plucked its strings, so pressing harder didn’t make it much louder.",
          "The piano hits its strings with little hammers. Press gently for soft, press hard for loud.",
          "Each hammer hits and drops away at once, like a stick off a drum, so the string can ring.",
          "“Piano” is just Italian for soft.",
        ],
      },
      sources: [
        { title: "Hear this very piano", by: "The Met", why: "A piece from the 1700s, played on it", url: "https://www.youtube.com/watch?v=A2WdjyKQ57A" },
        { title: "The man who invented the piano", by: "The Met", why: "What he changed, and how it got its name", url: "https://www.metmuseum.org/essays/the-piano-the-pianofortes-of-bartolomeo-cristofori-1655-1731" },
        { title: "How the piano was born", by: "Yamaha", why: "An easy read, with drawings", url: "https://www.yamaha.com/en/musical_instrument_guide/piano/structure/" },
      ],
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
          "Music is often playing on big days, like parties, trips and weddings. Your brain can save the two together.",
          "Later, the song works like a bookmark. It opens your life at that page.",
          "In one small study, these songs woke up a part of the brain. We use it to think about ourselves.",
          "You kept more than the tune.",
        ],
      },
      sources: [
        { title: "Why does music bring back memories?", by: "The Conversation", why: "An easy read by a music scientist", url: "https://theconversation.com/why-does-music-bring-back-memories-what-the-science-says-197301" },
        { title: "Songs inside a brain scanner", by: "Petr Janata, Cerebral Cortex", why: "The study itself, free to read", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC2758676/" },
      ],
    },
    {
      type: "site",
      kind: "Make something",
      light: "Draw a tune.",
      bold: "Then hear it.",
      detail: "Tap squares to place notes, then press play. Try a staircase first.",
      url: "https://musiclab.chromeexperiments.com/Song-Maker/",
      action: "Make a little song",
      note: "Song Maker by Google Creative Lab, Yotam Mann and Use All Five",
      picture: picture.guitar,
      why: {
        ask: "How can squares become a song?",
        diagram: "musicGrid",
        lines: [
          "Each square is one note. Higher up sounds higher. Further right plays later.",
          "So a staircase climbs, and a slide falls. It’s like a map of the tune.",
          "Sheet music works the same way: up is higher, right is later.",
          "If you drew a tune, you just wrote music.",
        ],
      },
      sources: [
        { title: "More music to play with", by: "Chrome Music Lab", why: "Strings, rhythms and colours that make sound", url: "https://musiclab.chromeexperiments.com/" },
        { title: "About Song Maker", by: "Google Experiments", why: "Who made it, and what it can do", url: "https://experiments.withgoogle.com/song-maker" },
      ],
    },
    {
      type: "guess",
      reveal: "plain",
      kind: "One last guess",
      light: "Music from spinning glass.",
      bold: "Whose idea?",
      choices: ["Isaac Newton", "Benjamin Franklin", "Galileo Galilei"],
      answer: "Benjamin Franklin",
      done: {
        light: "Benjamin Franklin.",
        bold: "Yes, that one.",
        detail: "He helped found the USA. In 1761, he also built this kind of instrument, played with wet fingers.",
      },
      note: "A glass armonica from the 1700s, at The Met",
      picture: picture.glass,
      why: {
        ask: "How does glass make music?",
        diagram: "musicGlass",
        lines: [
          "Rub a wet finger round the rim of a wine glass and it sings. Your finger makes the glass shake.",
          "Franklin put glass bowls on a rod and spun them with a foot pedal. The bowls moved, so his fingers didn’t have to.",
          "Bowls of different sizes gave different notes, like the keys of a piano. No water inside.",
          "A tune played on spinning glass.",
        ],
      },
      sources: [
        { title: "Hear a glass armonica", by: "Toronto Star", why: "A player shows how it sounds", url: "https://www.youtube.com/watch?v=eEKlRUvk9zc" },
        { title: "Franklin’s glass armonica", by: "The Franklin Institute", why: "How he built it, and who wrote for it", url: "https://fi.edu/en/science-and-education/collection/benjamin-franklins-glass-armonica" },
        { title: "Make a glass sing", by: "Royal Institution", why: "Try it at home with wine glasses", url: "https://www.rigb.org/learning/activities-and-resources/singing-wine-glasses" },
      ],
    },
  ],
};
