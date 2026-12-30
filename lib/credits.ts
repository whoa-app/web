export type Licence = "CC0" | "Public domain" | "Pexels licence";
/** `by` is left out where the source didn't give a name. */
export type Credit = { title: string; by?: string; url: string; licence: Licence; note: string };

export const CREDITS: Credit[] = [
  { title: "Mountains by lake Tovel (Unsplash).jpg", by: "Pietro De Grandi", url: "https://commons.wikimedia.org/wiki/File:Mountains_by_lake_Tovel_(Unsplash).jpg", licence: "CC0", note: "placed inside a pupil" },
  { title: "Eye Contact (Unsplash).jpg", by: "Jordan Whitfield", url: "https://commons.wikimedia.org/wiki/File:Eye_Contact_(Unsplash).jpg", licence: "CC0", note: "recoloured, with a reflection added in the pupil" },
  { title: "New York City, circa 1932.jpg", by: "Samuel H. Gottscho, Library of Congress", url: "https://commons.wikimedia.org/wiki/File:New_York_City,_circa_1932.jpg", licence: "Public domain", note: "" },
  { title: "Brooklyn Bridge at sunset", url: "https://www.pexels.com/video/19415217/", licence: "Pexels licence", note: "a still from the video, warmed" },
  { title: "A skyscraper above the clouds", url: "https://www.pexels.com/video/7177281/", licence: "Pexels licence", note: "steadied and looped" },
  { title: "Chicago at sunrise", url: "https://www.pexels.com/photo/15383991/", licence: "Pexels licence", note: "" },
  { title: "Manhattan at night", url: "https://www.pexels.com/photo/4338617/", licence: "Pexels licence", note: "" },
  { title: "San Francisco at dusk", url: "https://www.pexels.com/photo/30865482/", licence: "Pexels licence", note: "blurred" },
  { title: "The Blue Marble", by: "NASA, Apollo 17", url: "https://commons.wikimedia.org/wiki/File:The_Blue_Marble_(remastered).jpg", licence: "Public domain", note: "" },
  { title: "Moon, near side", by: "NASA/GSFC/Arizona State University", url: "https://commons.wikimedia.org/wiki/File:Moon_nearside_LRO.jpg", licence: "Public domain", note: "" },
  { title: "Snowflake, about 1905", by: "Wilson Bentley", url: "https://commons.wikimedia.org/wiki/File:Snowflake_-_By_Wilson_Bentley_ca._1905_-_MoPA.jpg", licence: "Public domain", note: "" },
  { title: "Psychedelic Medusa", by: "NOAA Ocean Exploration", url: "https://commons.wikimedia.org/wiki/File:Okeanos_Explorer_PR_and_USVI_Dive_8-_Psychedelic_Medusa-NOAA-1280x720.webm", licence: "Public domain", note: "a still from the video" },
  { title: "An astronaut, untethered", by: "NASA", url: "https://images.nasa.gov/details/S84-27031", licence: "Public domain", note: "" },
  { title: "Jupiter from Juno", by: "NASA/JPL-Caltech/SwRI/MSSS", url: "https://images.nasa.gov/details/PIA21381", licence: "Public domain", note: "" },
  { title: "Cosmic Cliffs, Carina Nebula", by: "NASA, ESA, CSA, STScI", url: "https://images.nasa.gov/details/carina_nebula", licence: "Public domain", note: "" },
  { title: "The Sun behind the Moon", by: "NASA, Artemis II", url: "https://images.nasa.gov/details/art002e016318", licence: "Public domain", note: "" },
  { title: "Bloop, a sound recording", by: "NOAA/PMEL", url: "https://www.pmel.noaa.gov/acoustics/sounds/bloop.html", licence: "Public domain", note: "NOAA had already sped it up 16 times. Low rumble removed, and made louder" },
];

/** Where each claim on the page was checked. */
export const SOURCES: { claim: string; from: { name: string; url: string }[] }[] = [
  { claim: "Earth goes round the Sun at 29.78 km a second", from: [{ name: "NASA", url: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html" }] },
  { claim: "There are more ways to shuffle a deck than atoms on Earth", from: [{ name: "McGill University", url: "https://www.mcgill.ca/oss/article/did-you-know-infographics/there-are-more-ways-arrange-deck-cards-there-are-atoms-earth" }] },
  { claim: "The bar that is all one grey", from: [{ name: "Michael Bach", url: "https://www.michaelbach.de/ot/lum-inducedGrating/" }] },
  { claim: "The sound that never stops rising", from: [{ name: "Roger Shepard, 1964", url: "https://doi.org/10.1121/1.1919362" }] },
  { claim: "The yellow dots that disappear", from: [{ name: "Bonneh and others, Nature, 2001", url: "https://www.nature.com/articles/35079583" }, { name: "Michael Bach", url: "https://www.michaelbach.de/ot/mot-mib/" }] },
  { claim: "Sharks go back 450 million years", from: [{ name: "Natural History Museum", url: "https://www.nhm.ac.uk/discover/shark-evolution-a-450-million-year-timeline.html" }] },
  { claim: "The oldest known forest is 390 million years old", from: [{ name: "University of Cambridge", url: "https://www.esc.cam.ac.uk/news/earths-earliest-forest-revealed-somerset-fossils" }] },
  { claim: "People go back about 300,000 years", from: [{ name: "Smithsonian", url: "https://humanorigins.si.edu/evidence/human-fossils/species/homo-sapiens" }] },
  { claim: "On Venus, a day outlasts a year: 243 Earth days against 225", from: [{ name: "NASA", url: "https://science.nasa.gov/venus/venus-facts/" }] },
  { claim: "The Moon is 30 Earths away", from: [{ name: "NASA", url: "https://science.nasa.gov/moon/facts/" }] },
  { claim: "The sound was ice, heard more than 3,000 km apart", from: [{ name: "NOAA", url: "https://oceanservice.noaa.gov/facts/bloop.html" }, { name: "NOAA/PMEL", url: "https://www.pmel.noaa.gov/acoustics/sounds/bloop.html" }] },
  { claim: "The deepest scuba dive, 332 m", from: [{ name: "Guinness World Records", url: "https://www.guinnessworldrecords.com/world-records/deepest-scuba-dive-male" }] },
  { claim: "The emperor penguin, 564 m", from: [{ name: "Guinness World Records", url: "https://www.guinnessworldrecords.com/world-records/deepest-dive-by-a-bird" }] },
  { claim: "Sunlight fades out by 1,000 m", from: [{ name: "NOAA", url: "https://oceanservice.noaa.gov/facts/light_travel.html" }] },
  { claim: "The beaked whale, 2,992 m", from: [{ name: "PLOS One, 2014", url: "https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0092633" }] },
  { claim: "The deepest fish, 8,336 m", from: [{ name: "University of Western Australia", url: "https://www.uwa.edu.au/news/Article/2023/April/Scientists-break-new-record-after-finding-worlds-deepest-fish" }] },
  { claim: "The plastic bag, 10,898 m", from: [{ name: "Marine Policy, 2018", url: "https://www.sciencedirect.com/science/article/pii/S0308597X17305195" }] },
  { claim: "The ocean’s average depth, 3,682 m, and its deepest, 10,935 m", from: [{ name: "NOAA", url: "https://oceanexplorer.noaa.gov/facts/ocean-depth.html" }] },
];
