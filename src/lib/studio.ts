/** Sample data for the replay and the graph on the data assistant's page. The bike-hire company, its tables, notes and numbers are all made up. */
export type Kind = "word" | "saved" | "table" | "column";
/** `at` is the place in the wide drawing, `phone` in the narrow one: percent from the left and from the top. */
export type Thing = { id: string; kind: Kind; name: string; about: string; at: [number, number]; phone: [number, number] };
export type Step = { title: string; ask: string; got: string[]; sql?: boolean; touches: string[] };
export type Chat = { title: string; question: string; steps: Step[]; answer: string; basis: string; solid: boolean };

export const kinds: Record<Kind, string> = { word: "Business word", saved: "Saved note", table: "Table", column: "Column" };

export const things: Thing[] = [
  { id: "busy", kind: "word", name: "Busy station", about: "The station where the most rentals start in a period.", at: [12, 14], phone: [25, 6] },
  { id: "rental", kind: "word", name: "Rental", about: "One customer taking one bike and bringing it back.", at: [12, 42], phone: [25, 18] },
  { id: "member", kind: "word", name: "Member", about: "A customer with a paid plan. Not everyone who has an account.", at: [12, 78], phone: [25, 30] },
  { id: "howto", kind: "saved", name: "How to count rentals", about: "Count rows by start station. Leave out tests and van moves.", at: [38, 10], phone: [25, 48] },
  { id: "vans", kind: "saved", name: "Van moves look like rentals", about: "When staff move bikes by van, the system writes a row with kind = 'van'. It is not a rental.", at: [38, 35], phone: [25, 62] },
  { id: "tests", kind: "saved", name: "Leave out test rentals", about: "Rows with kind = 'test' come from the app team.", at: [38, 60], phone: [25, 76] },
  { id: "paid", kind: "saved", name: "Members have a paid plan", about: "Count customers whose plan is not empty. An account alone is not a membership.", at: [38, 86], phone: [25, 90] },
  { id: "stations", kind: "table", name: "stations", about: "One row for each place where bikes are kept.", at: [64, 14], phone: [75, 6] },
  { id: "rentals", kind: "table", name: "rentals", about: "One row each time a bike leaves a station, for any reason.", at: [64, 46], phone: [75, 32] },
  { id: "customers", kind: "table", name: "customers", about: "One row for each account.", at: [64, 82], phone: [75, 76] },
  { id: "station-name", kind: "column", name: "station name", about: "The name on the sign, such as Harbour Square.", at: [89, 8], phone: [75, 19] },
  { id: "started", kind: "column", name: "started at", about: "When the bike left the station.", at: [89, 28], phone: [75, 43] },
  { id: "kind", kind: "column", name: "kind", about: "ride, van or test.", at: [89, 48], phone: [75, 54] },
  { id: "returned", kind: "column", name: "returned at", about: "When the bike came back. Empty while it is out.", at: [89, 68], phone: [75, 65] },
  { id: "plan", kind: "column", name: "plan", about: "monthly, yearly or empty.", at: [89, 88], phone: [75, 90] },
];

/** from, how it is connected, to */
export const links: [string, string, string][] = [
  ["busy", "is counted from", "rental"], ["rental", "is stored in", "rentals"], ["member", "is stored in", "customers"],
  ["howto", "is about", "busy"], ["howto", "is about", "rentals"], ["vans", "is about", "rentals"], ["tests", "is about", "rentals"], ["paid", "is about", "member"], ["paid", "is about", "customers"],
  ["rentals", "joins to", "stations"], ["rentals", "joins to", "customers"],
  ["station-name", "is part of", "stations"], ["started", "is part of", "rentals"], ["kind", "is part of", "rentals"], ["returned", "is part of", "rentals"], ["plan", "is part of", "customers"],
];

export const chats: Chat[] = [
  {
    title: "Busiest station",
    question: "Which station was the busiest last Saturday?",
    steps: [
      { title: "Look up the words", ask: "What do “busiest” and “station” mean here?", got: ["Busy station: a business word", "stations: a table"], touches: ["busy", "stations"] },
      { title: "Search the memory", ask: "Is there a note about counting rentals?", got: ["How to count rentals", "Van moves look like rentals", "Leave out test rentals"], touches: ["howto", "vans", "tests"] },
      { title: "Open the notes", ask: "Read the three notes in full.", got: ["Count by start station.", "A row with kind = 'van' is staff moving bikes.", "A row with kind = 'test' is the app team."], touches: ["howto", "vans", "tests"] },
      { title: "Check the table", ask: "Does the table really have those kinds?", got: ["kind: ride, van, test", "The notes still fit the data."], touches: ["rentals", "kind"] },
      { title: "Run a query", ask: "SELECT name, count(*) FROM rentals JOIN stations … WHERE kind = 'ride' AND day = last Saturday GROUP BY name", got: ["Harbour Square: 212", "Old Mill: 187", "Depot Road: 41"], sql: true, touches: ["rentals", "stations", "started", "kind", "station-name"] },
    ],
    answer: "Harbour Square, with 212 rentals. I left out test rows and bikes moved by van. With them, Depot Road would have come first, because the vans load there.",
    basis: "Relies on 3 saved notes and one query",
    solid: true,
  },
  {
    title: "Members in May",
    question: "How many members hired a bike in May?",
    steps: [
      { title: "Look up the words", ask: "What does “member” mean here?", got: ["Member: a customer with a paid plan"], touches: ["member"] },
      { title: "Open a note", ask: "Read the note about members.", got: ["Count customers whose plan is not empty.", "An account alone is not a membership."], touches: ["paid"] },
      { title: "Check the table", ask: "Which column holds the plan?", got: ["plan: monthly, yearly or empty"], touches: ["customers", "plan"] },
      { title: "Run a query", ask: "SELECT count(DISTINCT customer) FROM rentals JOIN customers … WHERE plan IS NOT NULL AND kind = 'ride' AND month = May", got: ["1,284"], sql: true, touches: ["rentals", "customers", "plan", "kind", "started"] },
    ],
    answer: "1,284 members. I counted customers with a paid plan. 3,905 customers with an account hired a bike in May, and most of them have no plan.",
    basis: "Relies on 1 saved note and one query",
    solid: true,
  },
  {
    title: "Late returns",
    question: "How many bikes came back late yesterday?",
    steps: [
      { title: "Look up the words", ask: "What does “late” mean here?", got: ["Nothing found"], touches: [] },
      { title: "Search the memory", ask: "Is there a note about late returns?", got: ["Nothing found"], touches: [] },
      { title: "Check the table", ask: "Which columns could show it?", got: ["started at, returned at", "No column says when a bike is due."], touches: ["rentals", "started", "returned"] },
    ],
    answer: "I can't say. Nothing here tells me when a rental counts as late. If you tell me the rule, a person can approve it as a note and I can use it next time.",
    basis: "Relies on no saved note",
    solid: false,
  },
];
