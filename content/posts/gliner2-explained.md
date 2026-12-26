---
title: GLiNER2 explained: small, quick, and you choose the labels
summary: A research paper describes a small model that finds names and sorts texts without a large language model. Here is what it does and where it falls short.
date: 2026-12-27
color: mint
next: /posts/why-ai-agents-fail/
nextTitle: Your AI agent failed. Read the run before you fix the prompt
---
<div class="short">

## In short

Many jobs for AI are small: find the names in this email, or decide if this message is a complaint. A large language model can do that, but it is like sending a truck to deliver a letter.

**GLiNER2** is a small, free model for these jobs. You tell it in plain words what to look for, and it marks those parts of the text. It can run on an ordinary computer, so the text doesn't have to leave your building.

In the paper's own tests it comes close to GPT-4o at finding names. At sorting texts it is clearly behind.

</div>

*This post explains other people's work: [GLiNER2: An Efficient Multi-Task Information Extraction System with Schema-Driven Interface](https://arxiv.org/abs/2507.18546) by Urchade Zaratiana and colleagues at Fastino AI, July 2025. All the numbers are from their paper. I haven't tested the model myself. The words and drawings here are mine.*

## The problem

Businesses have a lot of text and need small facts from it. Who is writing? Which product? By when?

There are two usual ways to get them, and both have a catch:

- **Train a model for exactly those facts.** It is fast and cheap to run. But you need many marked examples first, and more of them for every new kind of fact.
- **Ask a large language model.** It needs no training. But you pay for each request, you wait longer, and the text goes to another company's server.

## The idea: you choose the labels

A **label** is the name of what you want to find, such as "person" or "date". Older models know a fixed set. With GLiNER2, you write the labels yourself each time you use it. Pick some:

{{try:labels}}

This is called **zero-shot**: the model works with labels it wasn't trained on.

## How it works, step by step

{{diagram:gliner-idea}}

1. The text and your labels go into the model together.
2. The model reads them at the same time, so it sees each word next to each label.
3. It compares every short piece of text with every label and gives each pair a score.
4. Pairs with a high enough score are your answer.

It never writes new text. It only points at words that are already there, so it can't make up a name. It can still mark the wrong word.

The same model can do three jobs, also in one go:

- **Find** names, dates, products and so on.
- **Sort** a whole text, for example as a complaint or a question.
- **Fill in a form** with several fields that belong together, such as a product with its price.

<details class="tech"><summary><b>Technical detail</b> Size, training and limits</summary><div class="inside">

- **Size:** 205 million parameters, the numbers a model learns. Large language models have many billions.
- **Text length:** up to 2,048 tokens, or pieces of words. That is a few pages.
- **Scoring:** each **span**, a run of neighbouring words, is compared with each label. A score above 0.5 counts as a match.
- **Training:** 254,334 examples. 135,698 are real texts that GPT-4o marked, and 118,636 are texts that GPT-4o wrote.
- **Licence:** the [code is on GitHub](https://github.com/fastino-ai/GLiNER2) under Apache 2.0, which allows commercial use.

</div></details>

## What the paper measured

{{diagram:gliner-scores}}

**F1** is one number for two questions: how much of what it marked was right, and how much of what it should have marked did it find? 1 is perfect and 0 is useless.

**Finding names.** GLiNER2 (0.590) is close to GPT-4o (0.599). An older and simpler member of the same family, GLiNER-M, does slightly better than both (0.615). So if names are all you need, the older one is worth a look.

**Sorting texts.** GPT-4o is well ahead (0.84 against 0.72). GLiNER2 is the best of the small ones.

**Speed.** With 20 labels, GLiNER2 took 163 milliseconds and GPT-4o took 425. That isn't a fair race. GLiNER2 ran on a local processor, and GPT-4o was reached over the internet. DeBERTa, another small model, took almost 7 seconds, because it reads the text again for each label.

<details class="tech"><summary><b>Technical detail</b> The tests behind the numbers</summary><div class="inside">

- **Names:** the average over CrossNER, a public set of texts from several subjects such as politics and science. GLiNER-M 0.615, GPT-4o 0.599, GLiNER2 0.590.
- **Sorting:** the average over several public sets. GPT-4o 0.84, GLiNER2 0.72, DeBERTa-v3 0.69, GLiClass 0.63.
- **Speed with 20 labels:** GLiClass 140 ms, GLiNER2 163 ms, GPT-4o 425 ms, DeBERTa 6,758 ms.

</div></details>

## What it doesn't show

- **Filling in forms wasn't tested.** The paper describes it and gives no score.
- **The authors tested their own model.** That is normal for a first paper. Independent tests are better.
- **A score of 0.59 is not "done".** On texts like these, a person would still have to check the results.
- **Your texts are different.** Invoices, chats and medical notes don't look like public test sets.

## When I would try it

**It could fit** if you have a lot of short texts, simple labels, and data that must stay on your own machines.

**It probably doesn't fit** if the answer needs reasoning ("is this contract risky?"), if the facts are spread over long documents, or if you only have a few hundred texts. Then a large model is less work.

**How to find out:**

1. Take 50 of your own texts.
2. Mark by hand what the model should find.
3. Run GLiNER2 and a large model on the same 50.
4. Compare the mistakes, not only the scores, and then the cost.
