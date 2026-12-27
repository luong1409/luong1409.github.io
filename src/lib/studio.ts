/** Sample data for the replay on the data assistant's page. The questions and numbers are made up. `touches` names things in memory.ts. */
export type Step = { title: string; ask: string; got: string[]; sql?: boolean; touches: string[] };
export type Chat = { title: string; question: string; steps: Step[]; answer: string; basis: string; solid: boolean };

export const chats: Chat[] = [
  {
    title: "Busiest station",
    question: "Which station was the busiest last Saturday?",
    steps: [
      { title: "Look up the words", ask: "What do “busiest” and “station” mean here?", got: ["Busy station: a business word", "stations: a table"], touches: ["busy-station", "stations"] },
      { title: "Search the memory", ask: "Is there a note about counting rentals?", got: ["How to count rentals", "Van moves look like rentals", "Leave out test rentals"], touches: ["how-to-count-rentals", "van-moves-look-like-rentals", "leave-out-test-rentals"] },
      { title: "Open the notes", ask: "Read the three notes in full.", got: ["Count by start station.", "A row with kind = 'van' is staff moving bikes.", "A row with kind = 'test' is the app team."], touches: ["how-to-count-rentals", "van-moves-look-like-rentals", "leave-out-test-rentals"] },
      { title: "Check the table", ask: "Does the table really have those kinds?", got: ["kind: ride, van, test", "The notes still fit the data."], touches: ["rentals", "rentals.kind"] },
      { title: "Run a query", ask: "SELECT name, count(*) FROM rentals JOIN stations … WHERE kind = 'ride' AND day = last Saturday GROUP BY name", got: ["Harbour Square: 212", "Old Mill: 187", "Depot Road: 41"], sql: true, touches: ["rentals", "stations", "rentals.started at", "rentals.kind", "stations.station name"] },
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
      { title: "Open a note", ask: "Read the note about members.", got: ["Count customers whose plan is not empty.", "An account alone is not a membership."], touches: ["members-have-a-paid-plan"] },
      { title: "Check the table", ask: "Which column holds the plan?", got: ["plan: monthly, yearly or empty"], touches: ["customers", "customers.plan"] },
      { title: "Run a query", ask: "SELECT count(DISTINCT customer) FROM rentals JOIN customers … WHERE plan IS NOT NULL AND kind = 'ride' AND month = May", got: ["1,284"], sql: true, touches: ["rentals", "customers", "customers.plan", "rentals.kind", "rentals.started at"] },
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
      { title: "Check the table", ask: "Which columns could show it?", got: ["started at, returned at", "No column says when a bike is due."], touches: ["rentals", "rentals.started at", "rentals.returned at"] },
    ],
    answer: "I can't say. Nothing here tells me when a rental counts as late. If you tell me the rule, a person can approve it as a note and I can use it next time.",
    basis: "Relies on no saved note",
    solid: false,
  },
];
