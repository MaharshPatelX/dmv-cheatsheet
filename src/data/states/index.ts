export interface StateInfo {
  slug: string;
  name: string;
  abbr: string;
}

export const STATES: StateInfo[] = [
  { slug: "alabama", name: "Alabama", abbr: "AL" },
  { slug: "alaska", name: "Alaska", abbr: "AK" },
  { slug: "arizona", name: "Arizona", abbr: "AZ" },
  { slug: "arkansas", name: "Arkansas", abbr: "AR" },
  { slug: "california", name: "California", abbr: "CA" },
  { slug: "colorado", name: "Colorado", abbr: "CO" },
  { slug: "connecticut", name: "Connecticut", abbr: "CT" },
  { slug: "delaware", name: "Delaware", abbr: "DE" },
  { slug: "florida", name: "Florida", abbr: "FL" },
  { slug: "georgia", name: "Georgia", abbr: "GA" },
  { slug: "hawaii", name: "Hawaii", abbr: "HI" },
  { slug: "idaho", name: "Idaho", abbr: "ID" },
  { slug: "illinois", name: "Illinois", abbr: "IL" },
  { slug: "indiana", name: "Indiana", abbr: "IN" },
  { slug: "iowa", name: "Iowa", abbr: "IA" },
  { slug: "kansas", name: "Kansas", abbr: "KS" },
  { slug: "kentucky", name: "Kentucky", abbr: "KY" },
  { slug: "louisiana", name: "Louisiana", abbr: "LA" },
  { slug: "maine", name: "Maine", abbr: "ME" },
  { slug: "maryland", name: "Maryland", abbr: "MD" },
  { slug: "massachusetts", name: "Massachusetts", abbr: "MA" },
  { slug: "michigan", name: "Michigan", abbr: "MI" },
  { slug: "minnesota", name: "Minnesota", abbr: "MN" },
  { slug: "mississippi", name: "Mississippi", abbr: "MS" },
  { slug: "missouri", name: "Missouri", abbr: "MO" },
  { slug: "montana", name: "Montana", abbr: "MT" },
  { slug: "nebraska", name: "Nebraska", abbr: "NE" },
  { slug: "nevada", name: "Nevada", abbr: "NV" },
  { slug: "new-hampshire", name: "New Hampshire", abbr: "NH" },
  { slug: "new-jersey", name: "New Jersey", abbr: "NJ" },
  { slug: "new-mexico", name: "New Mexico", abbr: "NM" },
  { slug: "new-york", name: "New York", abbr: "NY" },
  { slug: "north-carolina", name: "North Carolina", abbr: "NC" },
  { slug: "north-dakota", name: "North Dakota", abbr: "ND" },
  { slug: "ohio", name: "Ohio", abbr: "OH" },
  { slug: "oklahoma", name: "Oklahoma", abbr: "OK" },
  { slug: "oregon", name: "Oregon", abbr: "OR" },
  { slug: "pennsylvania", name: "Pennsylvania", abbr: "PA" },
  { slug: "rhode-island", name: "Rhode Island", abbr: "RI" },
  { slug: "south-carolina", name: "South Carolina", abbr: "SC" },
  { slug: "south-dakota", name: "South Dakota", abbr: "SD" },
  { slug: "tennessee", name: "Tennessee", abbr: "TN" },
  { slug: "texas", name: "Texas", abbr: "TX" },
  { slug: "utah", name: "Utah", abbr: "UT" },
  { slug: "vermont", name: "Vermont", abbr: "VT" },
  { slug: "virginia", name: "Virginia", abbr: "VA" },
  { slug: "washington", name: "Washington", abbr: "WA" },
  { slug: "washington-dc", name: "Washington DC", abbr: "DC" },
  { slug: "west-virginia", name: "West Virginia", abbr: "WV" },
  { slug: "wisconsin", name: "Wisconsin", abbr: "WI" },
  { slug: "wyoming", name: "Wyoming", abbr: "WY" },
];

const stateModules: Record<string, () => Promise<{ default: unknown }>> = {
  "alabama": () => import("./alabama.json"),
  "alaska": () => import("./alaska.json"),
  "arizona": () => import("./arizona.json"),
  "arkansas": () => import("./arkansas.json"),
  "california": () => import("./california.json"),
  "colorado": () => import("./colorado.json"),
  "connecticut": () => import("./connecticut.json"),
  "delaware": () => import("./delaware.json"),
  "florida": () => import("./florida.json"),
  "georgia": () => import("./georgia.json"),
  "hawaii": () => import("./hawaii.json"),
  "idaho": () => import("./idaho.json"),
  "illinois": () => import("./illinois.json"),
  "indiana": () => import("./indiana.json"),
  "iowa": () => import("./iowa.json"),
  "kansas": () => import("./kansas.json"),
  "kentucky": () => import("./kentucky.json"),
  "louisiana": () => import("./louisiana.json"),
  "maine": () => import("./maine.json"),
  "maryland": () => import("./maryland.json"),
  "massachusetts": () => import("./massachusetts.json"),
  "michigan": () => import("./michigan.json"),
  "minnesota": () => import("./minnesota.json"),
  "mississippi": () => import("./mississippi.json"),
  "missouri": () => import("./missouri.json"),
  "montana": () => import("./montana.json"),
  "nebraska": () => import("./nebraska.json"),
  "nevada": () => import("./nevada.json"),
  "new-hampshire": () => import("./new-hampshire.json"),
  "new-jersey": () => import("./new-jersey.json"),
  "new-mexico": () => import("./new-mexico.json"),
  "new-york": () => import("./new-york.json"),
  "north-carolina": () => import("./north-carolina.json"),
  "north-dakota": () => import("./north-dakota.json"),
  "ohio": () => import("./ohio.json"),
  "oklahoma": () => import("./oklahoma.json"),
  "oregon": () => import("./oregon.json"),
  "pennsylvania": () => import("./pennsylvania.json"),
  "rhode-island": () => import("./rhode-island.json"),
  "south-carolina": () => import("./south-carolina.json"),
  "south-dakota": () => import("./south-dakota.json"),
  "tennessee": () => import("./tennessee.json"),
  "texas": () => import("./texas.json"),
  "utah": () => import("./utah.json"),
  "vermont": () => import("./vermont.json"),
  "virginia": () => import("./virginia.json"),
  "washington": () => import("./washington.json"),
  "washington-dc": () => import("./washington-dc.json"),
  "west-virginia": () => import("./west-virginia.json"),
  "wisconsin": () => import("./wisconsin.json"),
  "wyoming": () => import("./wyoming.json"),
};

export interface MCQQuestion {
  id: number;
  question: string;
  answer: string;
  options: string[];
  correct: number;
  explanation: string;
}

export async function loadStateQuestions(slug: string): Promise<MCQQuestion[]> {
  const loader = stateModules[slug];
  if (!loader) throw new Error(`Unknown state: ${slug}`);
  const mod = await loader();
  return mod.default as MCQQuestion[];
}

export const DEFAULT_STATE = "texas";
