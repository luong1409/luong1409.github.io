/** Sample data for the knowledge graph on the data assistant's page. The bike-hire company, its tables, words and notes are all made up. */
export const kinds = {
  database: { name: "Database", many: "Databases", about: "A place where one part of the company keeps its tables." },
  table: { name: "Table", many: "Tables", about: "A list with one row for each thing, such as each rental." },
  column: { name: "Column", many: "Columns", about: "One detail that a table keeps about every row." },
  list: { name: "Word list", many: "Word lists", about: "The words one team uses, kept together." },
  word: { name: "Business word", many: "Business words", about: "A word with a special meaning in this company." },
  fact: { name: "Fact", many: "Facts", about: "One true statement about the data." },
  lesson: { name: "Lesson", many: "Lessons", about: "Something that went wrong once, and how to avoid it." },
  howto: { name: "How-to", many: "How-tos", about: "Steps to follow for a kind of question." },
} as const;
export type Kind = keyof typeof kinds;

/** `size` is the number of links. `group` is the database or word list it sits in. `chat` marks a note that was saved from a chat and not yet checked. */
export type Thing = { id: string; kind: Kind; name: string; about: string; group: string; size: number; chat?: boolean };
export type Link = { from: string; how: string; to: string; chat?: boolean };
export type Group = { id: string; name: string; team: string; checked: string; count: number };

type Note = [kind: "fact" | "lesson" | "howto", name: string, about: string, on: string, chat?: "chat"];
type Source = {
  name: string; about: string; team: string; checked: string;
  /** table name: what it is, then "column: what it holds" */
  tables?: Record<string, [about: string, ...columns: string[]]>;
  /** word: what it means, where it is stored, and words it is close to */
  words?: Record<string, [about: string, stored?: string, close?: string]>;
  notes: Note[];
};

const sources: Source[] = [
  {
    name: "Ride data", about: "Everything about bikes leaving and coming back.", team: "the station team", checked: "May",
    tables: {
      rentals: ["One row each time a bike leaves a station, for any reason.", "rental number: A different number for every row.", "started at: When the bike left the station.", "returned at: When the bike came back. Empty while it is out.", "start station: Where the bike was taken.", "end station: Where the bike was brought back.", "bike: Which bike it was.", "customer: Who took it. Empty when staff moved the bike.", "kind: ride, van or test.", "minutes: How long the bike was out.", "distance: Kilometres, as measured by the bike.", "price: What the customer paid for this ride.", "promo code: The code used at checkout, if any."],
      stations: ["One row for each place where bikes are kept.", "station number: The number painted on the post.", "station name: The name on the sign, such as Harbour Square.", "area: The part of town.", "spaces: How many bikes fit.", "opened on: The first day it was in use.", "closed on: The last day. Empty while it is open.", "on a hill: Yes or no."],
      "station hours": ["One row for each station and hour of the day.", "hour: The hour the row is about.", "bikes there: Bikes at the station when the hour began.", "free spaces: Empty spaces when the hour began.", "bikes taken: Bikes that left in that hour.", "bikes brought: Bikes that arrived in that hour."],
      "van trips": ["One row for each trip by the van that moves bikes.", "driver shift: Morning, day or night.", "loaded at: The station where bikes were put in.", "emptied at: The station where bikes were set down.", "bikes moved: How many bikes were in the van."],
      weather: ["One row for each day, for the whole town.", "day: The date.", "rain: Millimetres in the day.", "warmest: The highest temperature of the day.", "wind: The strongest wind of the day."],
    },
    notes: [
      ["lesson", "Van moves look like rentals", "When staff move bikes by van, the system writes a row with kind = 'van'. It is not a rental. An early answer counted them and named the wrong station.", "rentals, rentals.kind, rental"],
      ["lesson", "Leave out test rentals", "Rows with kind = 'test' come from the app team trying things out.", "rentals, rentals.kind"],
      ["howto", "How to count rentals", "Count rows by start station. Keep only kind = 'ride', so tests and van moves are left out.", "rentals, busy-station, rentals.start station"],
      ["fact", "Vans load at Depot Road", "Most van trips begin at Depot Road, so many bikes leave there without a customer.", "van trips.loaded at, van trips"],
      ["fact", "Times are in local time", "All times in this table are the time on the clock in town.", "rentals.started at, rentals.returned at"],
      ["fact", "One row can cross midnight", "A ride that begins on Friday night and ends on Saturday counts for Friday.", "rentals.started at"],
      ["fact", "Distance can be empty", "Older bikes have no distance meter.", "rentals.distance"],
      ["fact", "Closed stations stay in the table", "A station that closed is still there, with a closing date.", "stations, stations.closed on"],
      ["fact", "Station numbers are never reused", "A new station always gets a new number.", "stations.station number"],
      ["lesson", "Two stations share a name", "There are two called Park Gate. Group by station number, not by name.", "stations.station name, stations.station number"],
      ["fact", "Weather is for the whole town", "There is one row a day, so it can't explain a difference between two stations.", "weather"],
      ["fact", "Hours begin on the hour", "The row for 8 covers 8:00 to 8:59.", "station hours.hour"],
      ["fact", "Minutes are rounded up", "A ride of 10 minutes and 5 seconds is saved as 11.", "rentals.minutes", "chat"],
    ],
  },
  {
    name: "Customer data", about: "Accounts, plans and payments.", team: "the member team", checked: "June",
    tables: {
      customers: ["One row for each account.", "customer number: A different number for every account.", "joined on: The day the account was opened.", "plan: monthly, yearly or empty.", "plan ends on: The last day that is paid for.", "home station: The station the customer chose.", "age band: Such as 25 to 34. Never the exact age.", "language: The language of the app.", "gets news: Yes if the customer agreed to receive news."],
      "plan prices": ["One row for each plan on offer.", "type of plan: monthly or yearly.", "monthly cost: The cost for one month.", "free minutes: Minutes included in each ride.", "on sale since: The first day of this price."],
      payments: ["One row each time money moves.", "paid on: The day of the payment.", "amount: In euros. Below zero when money goes back.", "paid for: plan, ride, day pass or deposit.", "method: Card, phone or voucher.", "went through: Yes or no."],
      refunds: ["One row each time a customer gets money back.", "refunded on: The day the money went back.", "euros returned: How much went back.", "reason: A short code picked by the support team."],
      vouchers: ["One row for each gift voucher.", "worth: The value in euros.", "used on: The day it was spent. Empty if it was not."],
    },
    notes: [
      ["fact", "Members have a paid plan", "Count customers whose plan is not empty. An account alone is not a membership.", "member, customers, customers.plan"],
      ["lesson", "An account is not a member", "A first answer counted every account and came out three times too high.", "member, customers"],
      ["howto", "How to count new members", "Take the first plan payment of each customer, and count it on that day.", "new-member, payments, payments.paid for"],
      ["fact", "Failed payments stay in the table", "Keep only rows where the payment went through.", "payments, payments.went through"],
      ["lesson", "Refunds are saved twice", "Each one is in the refunds table and also a payment below zero. Use one of the two.", "refunds, payments.amount"],
      ["fact", "Prices changed in spring", "Look at the first day of a price before you compare two years.", "plan prices, plan prices.on sale since"],
      ["fact", "Ages are kept as bands", "The exact age is never saved.", "customers.age band"],
      ["fact", "Home station is a choice", "It is what the customer picked, and not where they ride most.", "customers.home station"],
      ["fact", "A deposit is not income", "It goes back to the customer.", "payments.paid for, income"],
      ["fact", "Vouchers count when used", "A voucher that was never spent is not income yet.", "vouchers, vouchers.used on", "chat"],
    ],
  },
  {
    name: "Workshop data", about: "The bikes themselves, and the work done on them.", team: "the workshop", checked: "April",
    tables: {
      bikes: ["One row for each bike the company owns.", "bike number: The number on the frame.", "model: City, cargo or electric.", "bought on: The day it was bought.", "condition: ready, in repair, lost or sold.", "last seen at: The last station it was at.", "total distance: Kilometres since it was new."],
      repairs: ["One row for each job in the workshop.", "bike fixed: Which bike it was.", "came in on: The day the bike arrived.", "went out on: The day it was ready again.", "problem: Such as brakes, tyre or chain.", "found by: customer, staff or yearly check.", "hours of work: Time spent on the job."],
      parts: ["One row for each kind of spare part.", "part name: Such as brake pad.", "in stock: How many are on the shelf.", "cost each: The price of one, in euros.", "order when below: The number that triggers a new order."],
      batteries: ["One row for each battery of an electric bike.", "charge: Percent, from the last time it was read.", "times charged: How often it was filled.", "in bike: The bike it sits in."],
    },
    notes: [
      ["howto", "How to count bikes in use", "Count bikes with condition = 'ready'. Leave out lost and sold ones.", "bikes, bikes.condition, bike-in-use"],
      ["fact", "Sold bikes stay in the table", "They keep their history, with condition = 'sold'.", "bikes, bikes.condition"],
      ["lesson", "One bike, two jobs at once", "A bike can have two open jobs. Count bikes, not jobs, when asked how many are being fixed.", "repairs, repairs.bike fixed"],
      ["fact", "A job without an end is still open", "The day it went out stays empty until the bike is ready.", "repairs.went out on"],
      ["fact", "Yearly checks are jobs too", "Leave them out when the question is about faults.", "repairs.found by, fault"],
      ["fact", "Stock is counted on Mondays", "Between two Mondays the number can be off.", "parts.in stock"],
      ["fact", "Charge is read at a station", "While a bike is out, the number is the one from before the ride.", "batteries.charge"],
      ["lesson", "Lost bikes come back", "About to report a loss? Look at the last station first. Some bikes return after weeks.", "lost-bike, bikes.last seen at", "chat"],
    ],
  },
  {
    name: "App data", about: "What people do and say in the app.", team: "the app team", checked: "May",
    tables: {
      "app visits": ["One row each time someone opens the app.", "opened at: The time of the visit.", "phone type: iPhone or Android.", "screen: The first screen that was shown.", "ended in a ride: Yes or no."],
      messages: ["One row for each message to the support team.", "sent at: When the customer wrote.", "answered at: When the team replied.", "topic: Payment, bike, station or other.", "solved: Yes or no."],
      ratings: ["One row for each ride that was rated.", "stars: From 1 to 5.", "comment: What the customer wrote, with names removed.", "rated ride: The ride it is about."],
    },
    notes: [
      ["fact", "Most rides have no rating", "Say how many ratings an average is based on.", "ratings, ratings.stars, happy-ride"],
      ["fact", "Visits include staff phones", "The app team opens the app many times a day.", "app visits"],
      ["lesson", "One problem, many messages", "Customers often write twice. Count customers, not messages.", "messages, complaint"],
      ["fact", "Night messages wait until 8", "Nobody answers at night, so the waiting time looks long.", "messages.answered at, reply-time"],
      ["fact", "Comments have names removed", "The assistant never sees who wrote one.", "ratings.comment"],
    ],
  },
  {
    name: "Riding words", about: "How the company talks about rides.", team: "the station team", checked: "May",
    words: {
      Rental: ["One customer taking one bike and bringing it back.", "rentals"],
      "Ride time": ["Minutes from taking the bike to bringing it back.", "rentals.minutes", "rental"],
      "Round trip": ["A ride that ends where it began.", "rentals.end station", "rental"],
      "Short hop": ["A ride of under ten minutes.", "rentals.minutes", "ride-time"],
      "Rush hour": ["7 to 9 in the morning and 4 to 6 in the afternoon, on workdays.", "station hours.hour"],
      "Rainy day": ["A day with more than 2 millimetres of rain.", "weather.rain"],
      "Night ride": ["A ride that starts between 10 at night and 5 in the morning.", "rentals.started at", "rental"],
    },
    notes: [
      ["fact", "A round trip can be a mistake", "Under two minutes, the customer most likely changed bikes.", "round-trip"],
      ["howto", "How to compare two weeks", "Compare the same weekdays, and say if it rained.", "rental, rainy-day, weather"],
      ["fact", "Holidays have no rush hour", "Leave public holidays out.", "rush-hour"],
    ],
  },
  {
    name: "Station words", about: "How the company talks about stations.", team: "the station team", checked: "March",
    words: {
      "Busy station": ["The station where the most rentals start in a period.", "rentals.start station", "rental"],
      "Full station": ["No free space, so nobody can bring a bike back.", "station hours.free spaces"],
      "Empty station": ["No bike left to take.", "station hours.bikes there", "full-station"],
      "Van move": ["Staff taking bikes from a full station to an empty one.", "van trips", "full-station"],
      "Quiet station": ["Fewer than five rentals a day.", "stations", "busy-station"],
      "Hill station": ["A station people ride down from and rarely up to.", "stations.on a hill", "empty-station"],
    },
    notes: [
      ["fact", "Busy is about starts", "Bikes that arrive don't count.", "busy-station"],
      ["howto", "How to find empty stations", "Count the hours that began with no bike there.", "empty-station, station hours"],
      ["lesson", "A closed station is not quiet", "Leave out stations with a closing date.", "quiet-station, stations.closed on"],
    ],
  },
  {
    name: "Member words", about: "How the company talks about customers.", team: "the member team", checked: "June",
    words: {
      Member: ["A customer with a paid plan. Not everyone who has an account.", "customers.plan"],
      Guest: ["A customer who pays for each ride and has no plan.", "customers", "member"],
      "New member": ["Someone in the first month of a first plan.", "payments.paid on", "member"],
      "Lost member": ["A plan that ended and was not renewed within 30 days.", "customers.plan ends on", "member"],
      Renewal: ["Paying for the next period of the same plan.", "payments", "lost-member"],
      "Active customer": ["Anyone who took a bike in the past month.", "rentals.customer", "member"],
    },
    notes: [
      ["fact", "A pause is not a loss", "Members can pause a plan for up to 60 days.", "lost-member"],
      ["howto", "How to count lost members", "Take plans that ended, wait 30 days, then check for a new payment.", "lost-member, payments.paid on"],
      ["fact", "Guests can become members", "The account number stays the same.", "guest, customers.customer number"],
    ],
  },
  {
    name: "Money words", about: "How the company talks about money.", team: "the money team", checked: "June",
    words: {
      Income: ["Payments that went through, without deposits and with refunds taken off.", "payments.amount"],
      "Day pass": ["One price for all rides in a day.", "payments.paid for", "income"],
      Deposit: ["Money held while a guest has a bike. It goes back.", "payments"],
      "Refund share": ["Money given back, as a part of income.", "refunds.euros returned", "income"],
      "Income per ride": ["Income divided by the number of rentals.", "rentals.price", "income"],
      "Free ride": ["A ride inside the free minutes of a plan.", "plan prices.free minutes", "income-per-ride"],
    },
    notes: [
      ["howto", "How to add up income", "Add payments that went through, leave out deposits, and take off refunds once.", "income, payments, refunds"],
      ["fact", "Tax is included", "All amounts are what the customer paid.", "income, payments.amount"],
      ["lesson", "Free rides have a price of zero", "They pull the average down. Say if they are in or out.", "free-ride, rentals.price"],
    ],
  },
  {
    name: "Bike care words", about: "How the workshop talks about bikes.", team: "the workshop", checked: "April",
    words: {
      "Bike in use": ["A bike that a customer could take today.", "bikes.condition"],
      "Lost bike": ["Not seen at any station for 14 days.", "bikes.last seen at", "bike-in-use"],
      Fault: ["Something broken that stops a ride.", "repairs.problem"],
      "Repair time": ["Days from coming in to going out.", "repairs.came in on", "fault"],
      "Low battery": ["Under 20 percent charge.", "batteries.charge", "bike-in-use"],
    },
    notes: [
      ["fact", "A flat tyre is a fault", "A dirty seat is not.", "fault"],
      ["fact", "Weekends count in repair time", "The workshop is closed then, so Friday jobs look slow.", "repair-time"],
      ["lesson", "Swapped batteries hide problems", "Follow the battery, not the bike.", "low-battery, batteries.in bike", "chat"],
    ],
  },
  {
    name: "Service words", about: "How the support team talks about its work.", team: "the support team", checked: "May",
    words: {
      Complaint: ["A message about something that went wrong.", "messages.topic"],
      "Reply time": ["Minutes until the first answer from a person.", "messages.answered at", "complaint"],
      "Happy ride": ["A ride rated 4 or 5 stars.", "ratings.stars"],
      "Solved first time": ["No second message about the same thing within a week.", "messages.solved", "complaint"],
    },
    notes: [
      ["fact", "Questions are not complaints", "Look at the topic and at what the customer asked for.", "complaint"],
      ["howto", "How to report reply time", "Use the middle value, not the average, and only messages sent in the day.", "reply-time, messages"],
    ],
  },
];

/** How tables fit together: column, then the table it points to. */
const joins: [string, string][] = [
  ["rentals.start station", "stations"], ["rentals.end station", "stations"], ["rentals.bike", "bikes"], ["rentals.customer", "customers"], ["station hours", "stations"], ["van trips.loaded at", "stations"], ["van trips.emptied at", "stations"],
  ["customers.plan", "plan prices"], ["customers.home station", "stations"], ["payments", "customers"], ["refunds", "payments"], ["vouchers", "payments"], ["repairs.bike fixed", "bikes"], ["batteries.in bike", "bikes"], ["bikes.last seen at", "stations"], ["app visits", "customers"], ["messages", "customers"], ["ratings.rated ride", "rentals"],
];

const slug = (s: string) => s.toLowerCase().replaceAll(",", "").replaceAll(" ", "-");

function build() {
  const things: Thing[] = [], links: Link[] = [];
  for (const s of sources) {
    const group = slug(s.name);
    const add = (id: string, kind: Kind, name: string, about: string, chat?: boolean) => things.push({ id, kind, name, about, group, size: 0, ...(chat && { chat }) });
    add(group, s.tables ? "database" : "list", s.name, s.about);
    for (const [table, [about, ...columns]] of Object.entries(s.tables ?? {})) {
      add(table, "table", table, about);
      links.push({ from: table, how: "is part of", to: group });
      for (const c of columns) {
        const [name, what] = c.split(/: (.*)/) as [string, string];
        add(`${table}.${name}`, "column", name, what);
        links.push({ from: `${table}.${name}`, how: "is part of", to: table });
      }
    }
    for (const [word, [about, stored, close]] of Object.entries(s.words ?? {})) {
      add(slug(word), "word", word, about);
      links.push({ from: slug(word), how: "is listed in", to: group });
      if (stored) links.push({ from: slug(word), how: "is found in", to: stored });
      if (close) links.push({ from: slug(word), how: "is close to", to: close });
    }
    for (const [kind, name, about, on, chat] of s.notes) {
      add(slug(name), kind, name, about, !!chat);
      for (const to of on.split(", ")) links.push({ from: slug(name), how: "is about", to, ...(chat && { chat: true }) });
    }
  }
  for (const [from, to] of joins) links.push({ from, how: "points to", to });
  const byId = new Map(things.map((t) => [t.id, t]));
  if (byId.size !== things.length) throw new Error("Two things in src/lib/memory.ts have the same name");
  for (const { from, to } of links) for (const id of [from, to]) {
    const t = byId.get(id);
    if (!t) throw new Error(`src/lib/memory.ts links to "${id}", which is not there`);
    t.size++;
  }
  const groups: Group[] = sources.map((s) => ({ id: slug(s.name), name: s.name, team: s.team, checked: s.checked, count: things.filter((t) => t.group === slug(s.name)).length }));
  return { things, links, groups, byId };
}

export const { things, links, groups, byId } = build();
