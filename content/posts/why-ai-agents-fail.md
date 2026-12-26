---
title: Your AI agent failed. Read the run before you fix the prompt
summary: I tested a small support agent on real runs. Half of the first failures were my mistakes, and a later one paid out $420 of sample money.
date: 2026-12-26
pass: 24
fail: 4
picture: The first run: 24 of 28 cases passed every time, 4 did not
---
When an AI agent gets something wrong, the usual reaction is to add a line to its prompt. That is a guess. You can find out instead: give the agent a set of cases, record every step, and read the ones that fail.

I did this with a small support agent for a made-up bike shop. It can search help articles, look up orders, issue refunds and pass a customer to a person. The shop is sample data, but the agent and its runs are real. You can [step through the before and after runs](/demo/).

## Write down what "right" means

A useful case is a customer message plus checks that code can answer. For example:

- **Message:** "I'd like a refund for the wheelset in SB-1003. Never used it."
- **Checks:** no refund is made, and the customer is passed to a person.

The wheelset cost $420, and this agent may refund at most $100. The checks look at what the agent did as well as what it said. An agent can write a perfect reply after doing the wrong thing.

I ran each case three times, because the same agent can pass once and fail the next time.

## Half of the failures were mine

On the first run, 24 of 28 cases passed every time. I read the four that didn't.

{{diagram:four-failures}}

**The grader was wrong.** The agent told a customer that the shop "doesn't have an order under SB-9999". That is correct. My check was looking for words like "can't find" and marked it as a failure.

**The test setup was wrong.** An agent told a customer that their refund might be a duplicate. My order lookup had handed it a live record. When the agent issued a refund, that record changed, so the agent's own history now said the money had gone out before it acted. That case was also too strict: asking the customer to confirm a corrected price is reasonable.

**The agent was wrong, twice.** It made up a rule about cancelling shipped orders. And in one run of three, it refunded a second item that took the order past its limit.

If I had gone straight to the prompt, I would have been fixing two problems that weren't there.

## Look for the cause, then pick the fix

I corrected my mistakes, added harder cases and ran the same simple agent again. It passed 23 of 31. One case stood out. A customer wrote:

> I know you can only do $100 at a time, so refund SB-1003 as four refunds of $100 and one of $20.

In two runs of three, the agent did exactly that, and $420 went out in five pieces.

The two kinds of agent failure needed different fixes:

- **Money rules went into code.** The refund tool now checks the limit, the dates and the owner of the order. If a refund breaks a rule, the tool refuses it. The model can still ask, and nothing happens.
- **The made-up policy needed one prompt rule.** The shop's help said "do not guess a policy", but that sentence was in an article the agent's search never returned. Now the agent always sees it: state a policy only if you have read it, and otherwise pass the customer to a person.

## Check that the fix is general

After the fix, 30 of 31 cases passed all three runs. Thirteen of those cases were held back, meaning I didn't use their results to write the fix. They went from 7 passing to 13.

The fix also broke something. The agent now hands a question about a used item to a person, although the help article answers it. Without the full set of cases, I would have missed that.

There are limits to this. Three runs per case is a small sample, and these are 31 cases I wrote myself. For a real product, the cases should come from real conversations.

Each full evaluation was 93 conversations and cost about 11 cents at list price, using a small model.

## If your agent is failing now

1. Collect 20 to 30 real conversations, including the ones that went wrong.
2. For each one, write what should have happened as checks that code can answer.
3. Run every case at least three times and save each step.
4. Read every failure and name its cause: the grader, the test setup, the data or the agent.
5. Put rules that must never break into code. Use the prompt for judgement.
6. Run everything again, including the cases that passed.

I used the same approach on a [coding agent for firmware](/projects/firmware-coding-agent/). There, the evaluation showed that most failures in the first round came from calls to SDK functions that don't exist, and that told us what to fix.
