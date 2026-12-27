---
title: Let the model read, and let code decide
summary: I told an AI to pick only recent news. It kept sending old articles. The fix was to stop asking it to decide.
date: 2026-12-27
color: sun
pass: 7
fail: 2
picture: The final check found 7 of 9 repeated stories, with no false alarms
next: /projects/b2b-lead-research/
nextTitle: See the lead research pipeline
---
*Some details are changed to protect the companies involved. The test results are real.*

<div class="short">

## In short

A marketing team wanted a newsletter with news picked for each reader. An AI model can search and read, but it kept including old articles, even when told not to.

The fix was to split the work. The model reads each article and fills in a form: the date, the topic, the region. Ordinary code then decides what is allowed. The same idea removes repeated stories: it found 7 of 9 in a small test, with no false alarms.

The team estimates that the newsletter now takes them about 70% less effort.

</div>

## The problem

A marketing team wanted a newsletter with a personal touch: a few recent news stories picked for each reader, to suit their job and where they work.

Doing that by hand for every contact is slow. An AI model with web search can do the reading. It also has a habit that matters here: it says yes to a rule, then breaks it.

### "Only recent news, please"

The first version put the rule in the prompt, the written instructions for the model: leave out old news. Old news still came back.

Asking the model to think step by step didn't help. Sometimes it noticed that an article was too old and included it anyway.

But it was good at one thing: reading the publication date. So I changed the question. The model no longer decides if an article is recent. It reports the date, and one line of code does the comparison.

## How it works, step by step

{{diagram:news-pipeline}}

**The model starts from trusted sources.** It searches a list of credible publishers with a list of keywords. I first let the model invent the keywords. The marketing team's own list fitted their message better, so I used that.

**The model fills in a form for each article.** Date, how it relates to the reader's job and region, and a few keywords that describe it.

**Code applies the rules.** An article that fails one is out. The model can't talk its way past it.

**Scores come from a short list.** For questions such as "does this matter in this reader's job?", the model picks one of a few fixed labels. That is easier to do the same way twice than inventing a number like 73.

**The best stories get a summary.** Each one is short and written for that reader's job. The tone changes with the country, because the marketing team writes differently for each. Last, the model writes a few lines on what the stories mean together.

<details class="tech"><summary><b>Technical detail</b> The form, and the rules that read it</summary><div class="inside">

For each article the model fills in:

- the title, the address and the publication date
- yes or no: is it recent?
- yes or no: is it directly about this reader's job?
- yes or no: is it about this reader's region?
- yes or no: is it world news, with no region of its own?
- 15 keywords
- a score for job, region, freshness, and how likely the reader is to click

The rule in code is one line: *recent, and about the job, and (about the region or world news)*.

Each score is one of five fixed labels: 0, 25, 50, 75 or 100. The model also gives a short reason, so a person can check it.

A form like this is called **structured output**. The model must return exactly these fields, so code can read them without guessing.

</div></details>

### Checking the summaries

Summaries get their own check. A model makes up quiz questions about the story, then answers them once from the article and once from the summary. Different answers mean the summary changed something.

## Choices, and why

**The team's keywords, not the model's.** Letting the model invent them was more flexible. The team's list kept the news close to what they wanted to say.

**Labels, not numbers.** A model asked for "a score from 0 to 100" may give 73 today and 81 tomorrow. With five labels, it has to pick one.

**A setting, not a sentence.** For the reader's country I first wrote it in the instructions. The search tool has a setting for the place to search from, and a setting is not open to interpretation.

**Less thinking.** I set the model to a low level of reasoning. That made each search cheaper, and code does the strict part anyway.

## What it is built with

The model searches the web and fills in a form for each article. From there, ordinary code takes over: it applies the rules and removes the repeats.

{{diagram:news-stack}}

## Five articles about one event

Big news is reported by many publishers. A newsletter with the same story three times looks careless, so repeats have to go.

Computers can compare texts by meaning. Each text becomes a list of numbers, called an embedding, and similar texts get similar numbers. Doing that for full articles meant downloading every page, which was too expensive.

So I compared keywords instead. The model already reads each article, and it now also writes a few keywords, some specific, such as names and places, and some general. Comparing those costs much less.

I tried three mixes. Five specific keywords covered too little of an article. Fifteen worked best: 5 specific and 10 general.

Then you choose a limit: how similar must two articles be to count as the same story?

{{diagram:news-limits}}

**How it was measured.** I collected sets of articles about the same events, so I knew which pairs were repeats. Then I tried different limits and counted two mistakes: repeats that were missed, and different stories that were flagged.

The chosen limit found 7 of the 9 repeated stories and flagged nothing by mistake. A looser one found nothing more, and it flagged five pairs that were different stories. A stricter one missed more.

I chose the limit with no false alarms. A repeat that slips through is a small annoyance. A missing story is one nobody will notice.

When two articles are the same story, only one stays: the one with the higher score, or the newer one.

<details class="tech"><summary><b>Technical detail</b> The comparison</summary><div class="inside">

- **Embedding model:** OpenAI's text-embedding-3-small, on the 15 keywords.
- **Comparison:** cosine similarity, a number that is close to 1 when two lists point the same way.
- **Limit:** 0.76. At 0.70 it found the same 7 and flagged 5 wrong pairs.
- **Precision** (how many flagged pairs were real repeats): 7 of 7. **Recall** (how many of the real repeats were found): 7 of 9.

</div></details>

## What it changed for the team

This is part of the marketing newsletter automation on the [projects page](/projects/). It finds and summarizes the news and writes a first draft, and the team does the final review. They put the saving at about 70% less effort. That figure is the team's own estimate.

## What this doesn't prove

Nine repeated stories is a small test. I gathered the articles with the help of a chatbot, so they may be easier than real news. And I picked the limit on the same stories I report here. Before relying on it, I would measure it again on new ones.

The number of articles also varies. Strict rules mean that some contacts get fewer stories than planned. The newsletter needs a layout that can handle that.

## What I learned, and when to use this

1. **Ask the model for facts it can read:** a date, a name, a category.
2. **Put the rule in code** if you can write it as a comparison.
3. **Use the model's judgement** for things code can't do, such as relevance, and give it a short list of answers.
4. **Pick a limit by looking at the mistakes.** Decide which kind is worse for you.
