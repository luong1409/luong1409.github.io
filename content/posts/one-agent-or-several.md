---
title: One AI agent or several? I tested four designs
summary: A support chatbot had become slow and hard to change. The design that got the hard questions right was also the slowest.
date: 2026-12-27
color: sky
pass: 10
fail: 1
picture: The chosen design: 10 of 11 hard search questions right
next: /posts/why-ai-agents-fail/
nextTitle: How I find out why an agent fails
---
*Some details are changed to protect the companies involved, and the examples use sample data. The test results are real.*

<div class="short">

## In short

A support chatbot had grown slow and hard to change. I built four new versions in a week and asked them the same 43 questions.

On everyday questions they did about equally well. On the 11 hard ones, a pair of agents, a generalist and a search specialist, got 10 right. One agent that did everything got 5. The pair was also the slowest. It is the design that went live with customers.

So more agents aren't better by default. They help when one job is much harder than the rest.

</div>

## The problem

Think of a small office. One person can answer the phone, handle the post and do the accounts. As the work grows, that person starts mixing things up. You can give them a shorter to-do list, or you can hire a specialist.

A chatbot has the same problem. This one answered customers' questions inside a business product. Every new feature had added another fixed rule, until nobody could change it easily. It also gave up when one message asked for two things.

**Why it had grown this way.** The chatbot was a fixed flow, like a paper form with "if yes, go to 7". That is quick and predictable. But a customer can ask anything, and each new kind of question needed another branch.

I built four replacements in a week and gave them all the same questions.

## What I built: four designs

An **agent** is a language model that can use tools: look something up, run a search, call another system. The designs differ in who holds the tools.

- **Fewer steps.** Keep the old flow and remove the steps that aren't needed.
- **One agent.** Give a single agent every tool and let it decide.
- **Two agents, shared notes.** A main agent passes hard work to a specialist. Both see every message.
- **Two agents, own notes.** The same pair, but the main agent sees only the specialist's result.

## The hard part was search, step by step

Everyday questions were simple. The difficult ones asked for a search in plain words. Say a library visitor writes: "Find books by Tolkein in the east branch." The agent has to:

1. Work out which **fields** are meant. Here that is the author and the branch.
2. Look up which **values** each field accepts.
3. Match the visitor's words to those values, typing mistakes included.
4. Say what it couldn't match.

For this it has only two tools: one lists the fields, and one lists the values of a field.

Language models like to please. When a value didn't exist, the agent made one up that looked right. So I gave guesses their own place, where they can't pass as facts:

{{diagram:real-or-guess}}

It fills in both places, with a short note: "This name isn't in the list. Did you mean this one?" Code then uses only the real values.

<details class="tech"><summary><b>Technical detail</b> The form the agent fills in</summary><div class="inside">

One entry for each thing the person asked for (sample data):

```
field:            author
what they typed:  Tolkein
real values:      none
suggestions:      Tolkien
note:             No exact match. One name is very close.
```

The first version of the form had one place for values. Guesses and real values looked the same there. Splitting them was a small change to the form, not to the instructions.

</div></details>

I first tested the search on its own, with two kinds of agent and 20 cases. They got 17 and 18 right. One case apart is too close to call a winner. Both were slower than the old fixed search.

The two kinds were:

- **Act and look.** Take a step, see what comes back, decide the next one. It was a little quicker. Its weak spot was giving up early: it looked in one field, didn't find the value, and never tried the field next to it.
- **Plan first.** Write a plan, carry it out, then check if a new plan is needed. It got one more right and was a little slower.

## The result

**How it was measured.** Every design got the same 32 everyday questions and 11 search questions. I counted the answers that failed, and noted the time and the cost of each one.

I used the simple design with fewer steps as the yardstick. On the everyday questions, the four designs did about equally well. The search questions separated them.

{{diagram:four-designs}}

**One agent with every tool did worst.** It failed 6 of 11. Twice it picked the wrong tool, and in the rest it invented a field or a value.

**The specialist did best.** With its own notes, it failed 1 of 11.

**It costs time and money.** The specialist design was the slowest of the four. It also cost more per question than the trimmed flow.

**The simple fix was good too.** Removing steps made the old flow faster and cheaper. If the questions had all been simple, I would have stopped there.

## How the chosen design works

The two agents with their own notes went live with customers. This is how they work together:

{{diagram:two-agents}}

The main agent keeps the conversation. When it sees a search, it writes a clear task for the specialist. The specialist has only the tools for that job, so there is less to confuse it. Its trial and error stays in its own notes, and only the result goes back.

**Why not let both see everything?** I tried that too. It failed 2 of 11 instead of 1, and the main agent had to read all of the specialist's trial and error with each new message.

<details class="tech"><summary><b>Technical detail</b> The handover between the two</summary><div class="inside">

- The main agent doesn't forward the conversation. It writes a **task**: what to search for, and if this is a follow-up to an earlier question.
- The specialist can give the task back, either because it is done or because it can't do it. The main agent then answers or tries something else.
- In LangGraph, the library I used, the specialist is a graph inside a graph with its own **state**, the notes an agent works from. Only its last message is copied to the main one.
- This depends on the main agent writing good tasks. With the model of that time, Claude Sonnet 3.5, that worked for two or three follow-up questions and then got weaker.

</div></details>

This has a price for the developer. When something goes wrong, you have to look in two places.

## What it is built with

The program connects the agents and passes each question to the model. A search has to fit a fixed form, which keeps real values apart from guesses. Every step is recorded, so a wrong answer can be traced back.

{{diagram:several-stack}}

## What this doesn't prove

Eleven search questions is a small set, so a difference of one question, such as 2 failures against 1, could be chance. The gap between 6 and 1 is easier to trust.

A newer model may handle long conversations better in this design. I haven't tested that here.

I also wrote the designs and tested them myself, on questions that were known in advance. Real customers ask stranger things. The design is live with them now, but this test can't say how well it does there.

My notes don't have a measurement of how often the old chatbot failed the same questions. So the test shows which new design did best, not how much better it is than the old one.

## What I learned, and how to choose

1. **One step, no decisions?** Make it a tool. It doesn't need an agent.
2. **Several steps and choices?** Give it to a specialist with only the tools it needs.
3. **Try removing steps first.** It is the cheapest change, and it may be enough.
4. **Measure the hard questions separately.** An average over all 43 would have hidden the difference.
5. **Decide what a right answer is worth.** Here it cost extra waiting time. For some products that is fine, and for others it isn't.
