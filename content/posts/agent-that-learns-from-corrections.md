---
title: An agent that remembers what people taught it
summary: People kept correcting the same mistakes. I tested an agent that turns each correction into a lesson, and a person approves it first.
date: 2026-12-27
color: mint
pass: 22
fail: 2
picture: After learning: 22 of 24 questions right on a first look, up from 4
next: /projects/customer-support-agent/
nextTitle: See the support agent I built
---
*Some details are changed to protect the companies involved, and the examples use sample data. The test results are real.*

<div class="short">

## In short

An assistant helped colleagues with technical questions. When it was wrong, someone corrected it, and the correction was forgotten. I built a version that turns each correction into a short **lesson**. A person approves the lesson, and only then can the assistant use it.

In a test on an invented company, right answers on familiar problems went from 4 to 22 out of 24. On a few real requests the gain was small. So the idea works, and it needs a person to keep the lessons clean.

</div>

## The problem

Imagine a new colleague who forgets every conversation overnight. On Monday you explain that a certain limit belongs to another team. On Thursday they ask you again.

Many AI assistants work like that, including the one in this project. It helped colleagues with technical questions. When it was wrong, someone told it so, and that was the last anyone heard of the correction.

I built a proof of concept to see if the assistant could keep what people teach it, without filling its memory with mistakes.

**The missing fact is in someone's head.** Here is an example in a made-up hotel:

{{diagram:cold-room}}

The assistant can see that the valve is closed. It can't see who is allowed to open it, because nobody wrote that down. A person says it once, in a reply. That is the moment to catch it.

## What I built

- **A memory** with things (a room, a valve, a team), how they are connected, and the lessons that belong to them.
- **An agent that answers.** It uses the memory and a live check of the systems.
- **A writer** that turns a finished conversation into one lesson.
- **A review step** where a person says yes or no.

## How it works, step by step

1. A question comes in. The agent looks in its memory.
2. It checks the live systems to see what is going on now.
3. It looks in its memory **again**, with what it has just seen.
4. It answers and names the lessons it relied on.
5. A person confirms the answer or corrects it.
6. The writer drafts a lesson from that. Code checks it, and a person approves it.

[Step through the hotel example in the interactive diagram](/diagrams/learning-loop.html). It works best on a wide screen.

<details class="tech"><summary><b>Technical detail</b> What is in a lesson</summary><div class="inside">

| Part | In the hotel example | Who fills it in |
|---|---|---|
| Symptom | A room is cold and its valve is closed | the writer |
| Cause | Another team controls the valve | the writer |
| Fix | Ask the pool team to open it | the writer |
| About | the valve | the writer |
| Source | a link to the conversation | code |
| Confirmed? | yes, a person said so | code |
| Approved by | the manager | the reviewer |

The writer uses the same language model, but it can't look anything up. It fills in one form from the question, the answer and the person's reply. It can't set the trust fields itself.

A draft is refused if a part is missing, if it is about something the memory doesn't know, if it has no source, or if it seems to hold a password. The writer is told why and gets up to two more tries.

</div></details>

## Choices, and why

**A person has the last word.** The assistant writes the lesson, and it can't use it until someone approves. Before that, ordinary code looks for missing parts and for secrets that slipped in.

**The lesson is about the problem.** "Room 12" isn't in it. That is why it still helps when room 31 is cold.

**It searches again once it knows more.** "No heat in room 31" and "Room 12 is cold" share almost no words. After reading the heating, the assistant knows about the closed valve, and that leads to the lesson.

**The memory is a map.** It stores things and how they are connected, which is called a knowledge graph. A lesson about a valve can be found from every room behind it.

**Answers show their source.** The reader sees which lesson was used and how far to trust it. Code sets that label, so the assistant can't praise its own work.

**The agent chooses how to search.** I first wrote fixed search rules. In five real cases where an old problem came back, the rules found the earlier lesson once, from the question alone. The agent found it four times, because it reads the question and tries again.

<details class="tech"><summary><b>Technical detail</b> When a map beats a list of notes</summary><div class="inside">

I also asked 25 questions about made-up systems, with the same knowledge stored in different ways. Simple keyword search over plain notes passed 15. The agent with the map passed 24.

The difference came from two kinds of question:

- **"What else is affected if this breaks?"** The answer is spread over many links. The map got 3 of 3 and the plain notes got 0 of 3.
- **Old knowledge that looks current.** The map marks a lesson as out of date. It got 4 of 4, against 0 of 4.

For a single fact, all of them did equally well. If that is all you need, plain notes are enough.

</div></details>

## What it is built with

The agent asks the model what to do, and looks in its memory for lessons that fit. The memory is a small program with files on disk, so there is no database to run. Every step is recorded, which is how I could see why an answer was wrong.

{{diagram:learns-stack}}

## How I tested it

You can only score an answer if you know the right one. With real questions, that is often unclear. So the main test used an invented company, where I knew every fact from the start.

The assistant read 20 solved conversations and could save lessons from them. After that it answered 38 new questions. In 24 of them, a lesson should help. In 8, a lesson looks useful but is wrong. The other 6 were about something it had never been taught.

**Who decided what was right?** A language model compared each answer with the one written down beforehand. As a second check, a simple script looked for the fact that only the team knows, such as who controls the valve. On the familiar problems it found that fact in 10 of 24 answers before learning and in 22 of 24 after.

## The result

{{diagram:learning-scores}}

On problems of a kind it had seen, the agent went from 4 to 22 right answers out of 24. With the same questions cut down to a few words, the way people type, it went from 2 to 19.

These scores are for a quick first look. When the agent could investigate fully, it started higher and gained less: from 13 to 21 of 24.

The other two groups matter as much. Lessons didn't help with new problems, and look-alikes got slightly worse, by one question. With groups this small, one question could be chance.

**A memory with no lessons didn't help.** With only general facts in it, the agent got 2 of 24. The gain came from the lessons, not from having a memory.

<details class="tech"><summary><b>Technical detail</b> Can you trust an answer that names a lesson?</summary><div class="inside">

I counted this for 96 answers about real cases and questions written from them:

- **Answers that relied on a saved lesson:** 42 of 47 were right.
- **Answers that relied on none:** 37 of 49 were right.

So naming the source is a useful hint. But only 3 answers got the highest trust label, and none of them was right. That is too few to judge, and enough to be careful with a label like "high".

</div></details>

## What was wrong with the lessons

I read all 19 lessons that the agent wrote from real conversations. They read well, and every one had passed the automatic checks. Still:

- At least 4 included a fix that nobody had confirmed. The agent had added its own ideas.
- At least 3 were attached to the wrong thing, so they could turn up in the wrong place.
- 3 said that a person had confirmed something when nobody had. That was my mistake: the text I gave the writer said so.

Code can check that a lesson is complete. It can't check that it is true. Someone who knows the systems would have seen most of these at once.

## What this doesn't prove

- **The test is generous.** An AI model wrote the invented facts, conversations and questions, and each version was tested once. Read the scores as the best case.
- **Real requests gained little.** I also tried a handful of real requests from after the learning period. The scores hardly moved. That is too few to judge, but it is a reason to keep testing.
- **Approval was simulated.** A script pressed "approve". The memory ended up with duplicates and one invented fact, which is what a person is there to catch.
- **It was a proof of concept.** My notes don't say if the team used it afterwards.

## If you want an agent that learns

1. Catch the lesson when a problem is solved, while someone still knows the answer.
2. Let the agent search its memory again once it has looked at the problem.
3. Put a person between "the agent wrote it" and "agents can use it".
4. Test look-alikes as well. A memory that is used in the wrong place does harm.
5. Keep the source with each lesson, so someone can check it later.
