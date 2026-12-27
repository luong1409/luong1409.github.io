---
title: Customer support agent
summary: One chat that answers questions, looks up live data and carries out actions for a SaaS platform's users.
result: 30-40% less work, by the support team's own estimate
stack: Python, LangGraph, LangChain, LangSmith, AWS Bedrock
kind: case
diagram: support-agent
tools: support-stack
toolsText: One program takes each message through the steps it needs, and the Claude model reads it and answers. Every step is recorded, so when an answer is wrong you can see where it went wrong.
order: 1
---
<div class="short">

## In short

A support team was answering the same kinds of questions again and again. I built one chat where the platform's users can ask in their own words. It answers from the help texts, looks up their live data, or carries out an action. If it can't help, a person takes over.

The new design is live with customers. The support team estimates that the assistant cut their work by 30-40%.

</div>

## The problem

The platform is **SaaS**: software that companies rent and use in the browser. Its Customer Success team helps the people who use it, and a lot of that work was repetitive. The goal was to let users get answers and run actions by asking in plain language.

A normal search box doesn't solve this. A question can be about how something *works*, about *your own data*, or a request to *do* something. Each of those needs a different source.

## What I built

An assistant that works as one chat for the whole platform. Behind it is a **router**: the part that decides what each message needs.

| The message needs | Example (sample data) | Where the answer comes from |
|---|---|---|
| An answer | "How do I add a colleague?" | the knowledge base, a collection of help texts |
| A current fact | "How many colleagues have an account?" | live data |
| An action | "Turn off the weekly email." | the platform's own tools |
| A person | "I want to talk about my contract." | the Customer Success team |

## How it works, step by step

1. **Check the message.** Is it a question that this assistant should handle?
2. **Decide what it needs.** One message can ask for two things, so this isn't always a single choice.
3. **Check the plan.** Not every customer has every feature, so the assistant checks if this one does.
4. **Fetch it.** Search the help texts, look up the data or call a tool.
5. **Answer,** or hand the conversation to a person.

<details class="tech"><summary><b>Technical detail</b> How the steps are built</summary><div class="inside">

- The steps are a **graph** in LangGraph: boxes with work to do, and arrows that say what can come next.
- The help texts are searched with **RAG**, retrieval-augmented generation. That means: first find the passages that fit, then let the model write an answer from them.
- Everything that reads data or changes something is a **tool**, a small piece of ordinary code that the model can ask for. Actions run through the platform's own tools.
- LangSmith records the steps, so a wrong answer can be traced back to where it went wrong.

</div></details>

## Choices, and why

**One chat, not three.** Users don't think in "help", "reports" and "settings". They have a question. Sorting is the assistant's job.

**A way out.** An assistant that must always answer will sometimes make something up. Handing over is a normal result here, not a failure.

**Rethinking the design later.** An earlier version was a fixed flow that did one task per message. With each new feature it got more branches, and it became hard to change. I tested four other designs on 43 questions. A main agent with a search specialist got the hard ones right most often, and it was also the slowest. That is the design that went live with customers. [Read how the four designs compared](/posts/one-agent-or-several/).

## The result

The new design went live with customers, and the assistant answers common questions automatically.

The Customer Success team has 30-40% less work. That figure is the team's own estimate.

## What I learned

1. **Easy questions don't tell designs apart.** All four did about equally well on them. The hard questions showed which one to choose.
2. **Models like to please.** If a value doesn't exist, the model may invent one that looks right. Give it a place to say "I'm guessing".
3. **Fewer steps is the first thing to try.** Removing steps that weren't needed made the old flow faster and cheaper, before any new design.

## See the idea working

The [demo on this site](/demo/) is a much smaller support agent on made-up shop data. It shows the same moves: answer, look up, act and hand over. You can read every step it took.
