---
title: A short word list changed which translation won
summary: I compared Google Translate with a language model. Google was ahead until both got the same list of company terms.
date: 2026-12-27
color: coral
next: /posts/one-agent-or-several/
nextTitle: One AI agent or several? I tested four designs
---
*Some details are changed to protect the company involved, and the examples use sample data. The test results are real.*

<div class="short">

## In short

A company wanted its web portal and its AI-written reports in Dutch and Vietnamese. I compared Google Translate with a general language model, first as they are, then with a **glossary**: a list of the company's own terms and how to translate them.

Without the list, a judge preferred Google in 4 of 5 cases. With it, the language model won 3 of 5. Google was much faster, and the language model was cheaper.

This was a small test: five cases, and no final decision.

</div>

## The problem

A translation can be correct and still wrong for you. Many words have more than one meaning, and a company has already chosen one.

Try it with a gym that writes to its members in Dutch:

{{try:word-list}}

If one page says "klas" and the next says "les", readers wonder if these are two different things. A word list keeps every page the same.

## What I compared

I started with four options. Two of them, Lokalise and Crowdin, turned out to be tools for *managing* translation work: people type the translations, and the tool offers suggestions. We needed something that does the translating. That left two:

- **Google Translate,** through its paid service for developers.
- **A language model** with an instruction I wrote: translate this text, keep the terms consistent, and leave names of people and products alone.

## How each one uses a word list

**Google Translate has this built in.** You upload a table with the terms in each language, connect it, and it is used from then on.

**The language model needs help.** You could paste the whole list into every request. That gets long, and most of the terms have nothing to do with the text. So it is better to find the few that matter.

{{diagram:glossary-match}}

My first try compared terms by *meaning*. It didn't work well. All the scores were low and close together, so I couldn't say where "similar" ends. It also wasn't clear how many terms to take.

Comparing by *spelling* was simpler, and it gave a clear place to stop. If "class" is in the text and in the list, it is a match. "Classes" is close enough too.

<details class="tech"><summary><b>Technical detail</b> The matching step</summary><div class="inside">

- **By meaning:** each glossary entry was stored as an **embedding**, a list of numbers that stands for its meaning. A search returned the nearest entries. I found no good number of entries to return, and no score at which to cut off.
- **By spelling:** the text is split into single words and pairs of words. Each piece gets a **fuzzy matching** score against every term, from 0 (nothing alike) to 100 (the same). Only terms above 80 are kept.
- The kept terms go into the request as a small table.
- **Model:** Claude Sonnet 3.5.

</div></details>

## The result

{{diagram:glossary-scores}}

**How it was measured.** The reports are long, so comparing them by hand takes a lot of time. A language model acted as the judge. It read both translations, chose one and explained why, so a person could check its reasons.

The other differences were larger:

| | Google Translate | Language model |
|---|---|---|
| Time | up to 2 seconds | 30 seconds to 1 minute |
| Time when the service is busy | | over 6 minutes |
| Cost of one translation | over $0.07 | over $0.03 |

"Busy" here means that the limit on requests per minute was reached. Prices are from May 2025.

## What this doesn't prove

- **Five cases is very little.** One case more or less changes the winner.
- **The judge was a language model too.** It may prefer text written by a model.
- **It shows a preference, not quality.** The judge found the two about equally good, with small differences. A preference doesn't say that the losing text was wrong.
- **No decision was made.** The test ended with an open question: when to use which one? If the company chose one later, it wasn't recorded.
- **No record of a check by native speakers.** My notes don't say if anyone who speaks Dutch or Vietnamese read the translations.

I also looked at automatic scores for translation. I chose one called COMET, which compares a translation with one made by a person. There is no score from it in my notes, so I can't report one.

## What I learned

1. **Give the tool your words before you compare tools.** Without the list, I would have picked a different winner.
2. **Try the simple method.** Comparing letters solved what comparing meanings couldn't, because the terms in a word list are mostly used as they are written.
3. **Match the tool to the text.** Two seconds suits a page that someone is waiting for. A minute is fine for a report made overnight.
4. **Let a person check the judge.** Ask it for reasons, and read them.
