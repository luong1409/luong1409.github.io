---
title: Agent evaluation demo
summary: A working support agent on sample data, with every test run open to read.
result: 23 of 31 cases passed at first, 30 after the fix
stack: TypeScript, Next.js, React, Postgres (PGlite), Zod
kind: showcase
diagram: showcase
tools: demo-stack
toolsText: You type a message in the page. The server checks it and hands it to the agent, which asks the Claude model what to do next. The 31 test cases go through the same agent, so the test shows how it really behaves.
order: 4
interactive: showcase-architecture
---
## What it shows

This project covers the three parts of an AI product: a frontend, a backend, and an agent with an evaluation run. The shop, its customers and its orders are made up. The agent's runs are real.

## How it works

The live page sends a message to the backend. The backend checks the request, runs the agent and streams each step back as it happens. Finished runs are saved in Postgres.

The agent works in a loop. A model picks one action, a tool carries it out, and the result goes back to the model. The $100 refund limit is enforced by the tool itself, so no message can talk the agent past it.

The evaluation runs 31 test cases through the same agent, three times each. Plain code checks the results, so grading costs nothing and gives the same answer every time.

## The stack, and why

- **TypeScript everywhere.** The page, the backend and the agent share the same types, so a change in one shows up as an error in the others.
- **Next.js and React.** One project holds the page and the streaming backend. The same framework exports this blog as plain files.
- **Postgres through PGlite.** It is real Postgres running inside the app, so there is nothing to install. The SQL can move to a hosted database as it is.
- **Zod.** Every request and every model reply is checked before anything acts on it.
- **No agent framework.** The loop is about 30 lines, which makes each step easy to read and test.

## How the pieces fit together

{{diagram:system-overview}}

This blog is a set of static files. It replays recorded runs, so it needs no server and no API key. Live runs happen only in the ShowCase project, on a computer that runs it.

[Step through the recorded runs](/demo/), read [what the failures taught me](/posts/why-ai-agents-fail/), or open the [interactive map of the whole system](/diagrams/system-overview.html) (best on a wide screen).
