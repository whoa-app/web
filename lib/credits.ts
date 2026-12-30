export type Licence = "CC0" | "Public domain" | "Pexels licence" | "CC BY-SA 3.0";
/** `by` is left out where the source didn't give a name. */
export type Credit = { title: string; by?: string; url: string; licence: Licence; note: string };

export const CREDITS: Credit[] = [
  { title: "Mountains by lake Tovel (Unsplash).jpg", by: "Pietro De Grandi", url: "https://commons.wikimedia.org/wiki/File:Mountains_by_lake_Tovel_(Unsplash).jpg", licence: "CC0", note: "placed inside a pupil" },
  { title: "Eye Contact (Unsplash).jpg", by: "Jordan Whitfield", url: "https://commons.wikimedia.org/wiki/File:Eye_Contact_(Unsplash).jpg", licence: "CC0", note: "recoloured, with a reflection added in the pupil" },
  { title: "New York City, circa 1932.jpg", by: "Samuel H. Gottscho, Library of Congress", url: "https://commons.wikimedia.org/wiki/File:New_York_City,_circa_1932.jpg", licence: "Public domain", note: "" },
  { title: "Brooklyn Bridge at sunset", url: "https://www.pexels.com/video/19415217/", licence: "Pexels licence", note: "a still from the video, warmed" },
  { title: "Manhattan at night", url: "https://www.pexels.com/photo/4338617/", licence: "Pexels licence", note: "" },
  { title: "Dubai skyscrapers in fog", by: "Lloyd Alozie", url: "https://www.pexels.com/photo/aerial-view-of-dubai-skyscrapers-in-fog-35035650/", licence: "Pexels licence", note: "cropped" },
  { title: "Lightning over Chicago", url: "https://www.pexels.com/photo/photo-of-chicago-cityscape-at-night-while-lightning-strikes-high-rise-building-2314361/", licence: "Pexels licence", note: "cropped" },
  { title: "Shibam Wadi Hadhramaut Yemen", by: "Jialiang Gao, www.peace-on-earth.org", url: "https://commons.wikimedia.org/wiki/File:Shibam_Wadi_Hadhramaut_Yemen.jpg", licence: "CC BY-SA 3.0", note: "cropped to the central towers and resized. The cropped version is shared under the same licence" },
  { title: "A Trip Down Market Street, 1906", by: "the Miles Brothers, Library of Congress", url: "https://commons.wikimedia.org/wiki/File:A_Trip_Down_Market_Street_(Library_of_Congress_Print).webm", licence: "Public domain", note: "12 seconds of it, cropped, cleaned up a little and looped" },
  { title: "San Francisco in ruins, 1906", by: "George R. Lawrence", url: "https://commons.wikimedia.org/wiki/File:San_Francisco_in_ruin_edit2.jpg", licence: "Public domain", note: "" },
  { title: "San Francisco at dusk", url: "https://www.pexels.com/photo/30865482/", licence: "Pexels licence", note: "cropped" },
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
  { claim: "Each starling keeps track of six or seven others, on average", from: [{ name: "Ballerini and others, PNAS, 2008", url: "https://doi.org/10.1073/pnas.0711437105" }] },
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
  { claim: "You can watch the sun set twice from the Burj Khalifa", from: [{ name: "ABC News Australia", url: "https://www.abc.net.au/news/2011-08-08/burj-khalifa-residents-told-to-fast-longer-during-ramadan/2828816" }, { name: "RNZ", url: "https://www.rnz.co.nz/news/world/81937/height-calculations-included-in-ramadan-rules" }, { name: "India Today", url: "https://www.indiatoday.in/information/story/burj-khalifa-sunset-why-sun-sets-later-on-upper-floors-2931761-2026-06-22" }] },
  { claim: "Every building in New York, in over 720,000 tax photographs", from: [{ name: "NYC Municipal Archives", url: "https://a860-collectionguides.nyc.gov/repositories/2/resources/64/collection_organization" }] },
  { claim: "Shibam’s towers are mud brick, up to seven storeys, from the 16th century", from: [{ name: "UNESCO", url: "https://whc.unesco.org/en/list/192" }] },
  { claim: "Market Street was filmed four days before the 1906 earthquake", from: [{ name: "Library of Congress", url: "https://www.loc.gov/item//00694408" }] },
  { claim: "San Francisco burned for three days", from: [{ name: "US National Archives", url: "https://www.archives.gov/legislative/features/sf" }] },
];
