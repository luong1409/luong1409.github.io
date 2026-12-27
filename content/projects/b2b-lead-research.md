---
title: B2B lead research pipeline
summary: Finds the right decision-makers at target companies and fills in missing contact details.
result: Better lead coverage and more effective outreach
stack: Python, LangGraph, LangChain, LangSmith, AWS Bedrock, n8n
kind: case
diagram: lead-research
tools: leads-stack
toolsText: The pipeline works through four steps, from a long list of contacts to a short list of people worth writing to. The tools below run those steps, give them a language model, and keep a record of what happened.
order: 3
---
<div class="short">

## In short

A marketing team wanted to write to the people who decide, not to a general inbox. Finding those people by hand took hours of research. I built a pipeline, a row of steps that run one after another, that does the reading. The team gets a list of people who fit its criteria, with their missing details filled in.

</div>

## The problem

**B2B** means selling to other companies. A **lead** is a person there who might buy.

The hard part is finding the right one. A company can have thousands of people, and job titles don't help much. "Head of Growth" decides everything in one company and nothing in another. To know, you have to read about the role and about how the company is organised.

Done by hand, this took the marketing team hours of research.

## How it works, step by step

The pipeline has four steps. Each one takes the list from the step before and makes it shorter or better.

1. **Gather contacts** across many companies.
2. **Find who decides.** A language model reads each person's role and the company's structure.
3. **Keep the ones who fit** the marketing team's criteria.
4. **Validate each contact** and fill in missing details.

Here is what that could look like for one made-up company:

| Person (sample data) | What the pipeline concludes |
|---|---|
| Ana, Head of Online Sales | Decides on tools for the web shop. **Keep** |
| Ben, Online Sales Assistant | Works with Ana, doesn't decide. Drop |
| Cleo, Head of Buildings | Decides, but about offices. Drop |
| Dev, Director, no email | Fits. **Keep**, and look for the missing email |

Ben and Cleo show why two checks are needed. One looks at power to decide, the other at the subject.

<details class="tech"><summary><b>Technical detail</b> Why a language model for step 2</summary><div class="inside">

A fixed rule, such as "keep every title that contains Head", would keep Cleo and drop Dev. The rule sees words. A language model reads the title together with what the company does and who reports to whom.

The other steps deal with lists and fields. The model is called through AWS Bedrock, and LangSmith keeps a record of the calls.

</div></details>

## Choices, and why

**Separate steps, not one large request.** The four questions are different: who is there, who decides, who fits, what is missing. With separate steps, each one has a single job, and it is easier to see where a mistake came from.

## The result

The team gets a list of decision-makers that already fits its criteria. Filling in missing details raised lead coverage, the share of target companies with someone to write to. Outreach, the first messages to those people, became more effective.

No figures were recorded for this, so I can't say by how much.
