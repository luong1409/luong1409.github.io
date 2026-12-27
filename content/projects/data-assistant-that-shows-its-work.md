---
title: A data assistant that shows its work
summary: Ask a question about the company's data in plain words, and see every step behind the answer.
result: 10 of 10 test questions right after its notes were corrected, up from 6. One run each, notes corrected by hand, and a newer query tool in the second set.
stack: Python, LangGraph, Claude, Amazon Bedrock, Amazon Athena, OpenMetadata, D3
kind: more
tools: assistant-stack
toolsText: The agent looks in its memory first, then at the company's tables. The saved test runs worked a little differently: Claude sub-agents took the place of the LangGraph part, with the same instructions and the same lookups.
order: 6
---
*Some details are changed to protect the company involved, and everything you can click here is sample data. The test results are real.*

<div class="short">

## In short

People ask a data question in plain words. The assistant finds out what the words mean in this company, checks the real tables, runs a query and answers. It also shows each step, so you can see why the answer says what it says.

It works because it has a **memory**: a map of the company's tables and words, with short notes from people who know the data. The notes are where the right answers come from.

</div>

## The problem

Data questions sound simple. "How many rentals did we have last week?" But every company has rules that aren't written in the table:

- Some rows are tests.
- Some words mean something special here.
- Two columns look the same, and only one is kept up to date.

A person who has worked there for years knows this. An AI model doesn't. It writes a query that runs without an error and gives a wrong number. Nobody notices, because a wrong number looks like any other number.

## Try it

This is a copy of the idea with invented data, from a bike hire company that doesn't exist. The map shows the assistant's whole memory: its tables, the company's own words, and the notes.

**How to read it.** Each circle of dots is one database or one list of words. Orange lines join two circles, for example a business word and the table it is counted from. Press a dot, search, or hide a group to look around.

Under the map, pick a question and press "Next step". The map lights up what the assistant looked at, step by step. The third question has no answer in the data, and the assistant says so.

{{try:studio}}

## What I built

- **The memory.** It holds the tables and their columns, the company's own words, and the notes. Each is a point on the map, and lines show how they connect.
- **The assistant.** It answers questions with the memory and with read-only access to the data. Read-only means it can look and can't change anything.
- **A page to look inside.** One side replays saved chats step by step. The other shows the whole memory as a graph that you can search, filter and zoom. The copy above puts the two together, so you can follow where the assistant looked.

## How it answers, step by step

1. **Look up the words.** Does "member" mean a table, a business word or both?
2. **Search the notes.** Has someone already explained how to count this?
3. **Open the notes that fit** and read them in full.
4. **Check the live data.** What does the table really contain? Then run a query.
5. **Answer,** and list the notes the answer relies on.

The order matters. If it queried first, it would have a number before it knew what to leave out.

<details class="tech"><summary><b>Technical detail</b> What the memory holds</summary><div class="inside">

The memory is a **knowledge graph**: things, and named links between them.

| Part | Examples |
|---|---|
| Things | databases, tables, columns, lists of terms, business terms, teams |
| Links | is part of, describes, joins to, is related to, looks after |
| Saved notes | **facts** (one statement), **lessons** (what went wrong and how to avoid it), **procedures** (steps to follow) |

The sample map above has the same kinds of things and notes, but no teams as dots. Its links have simpler names, such as "is about" and "points to".

A note is attached to the things it is about. The assistant can reach it from its words or from the table.

Each note also carries where it came from, who approved it, when it was last checked, and a trust level with the reason for it.

The lookups are a small set of tools: find a name, search, open a note, follow links, read the table's description, run a query.

</div></details>

## Choices, and why

**Show every step.** An answer alone asks for blind trust. With the steps, someone who knows the data can spot the wrong turn. The page shows what the assistant did. It can't show what it was thinking, because that wasn't saved.

**Notes for people and for the assistant.** A note is a sentence or two in plain words. The person who knows the rule can read it, correct it and approve it.

**Read-only, with contact details hidden.** The assistant can't change data, and it doesn't see addresses or phone numbers.

**Its own chats teach it nothing by themselves.** It saves a new note only when you ask it to. That note counts only for the person who asked, because nobody else has confirmed it.

## The result

I used ten test questions and ran each one twice: once with the first version of the memory, and once after its notes were corrected.

{{diagram:assistant-scores}}

**How it was measured.** The Claude model compared each answer with the expected one and judged it right, partly right or wrong.

**Don't read this as "always right".** The limits are real:

- Each question was run once per set. The same question can go differently the next time.
- People corrected the notes by hand between the two sets. The assistant didn't learn those rules by itself.
- The second set also had a newer query tool, so I can't say how much of the gain comes from the notes.
- Claude wrote the questions, and it wrote one of the new rules. That is a friendlier test than real users.
- The tables were real, and the rows in them were made up.
- There are no later results. My notes don't say if the ten questions were asked again, or if the team uses the assistant today.

## What I learned

1. **The notes are the product.** A question goes wrong when a rule is missing or wrong in the memory. Correcting a note is quick, and everyone can check it.
2. **A rule that AI wrote needs a person.** One of the new notes was later marked "not confirmed" until somebody checks it, although it had helped in the test.
3. **Replays make review possible.** It is easier to say "that step is wrong" than "that answer feels wrong".

The memory grew out of an earlier test with an assistant that keeps people's corrections. [Read how that one learns, and where it didn't help](/posts/agent-that-learns-from-corrections/).
