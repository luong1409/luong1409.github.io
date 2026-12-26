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
## Problem

A marketing team needed to reach the right decision-makers at its target companies. Finding them by hand took hours of research.

## Approach

I built a pipeline that does the research in steps:

1. Gather contacts across many companies.
2. Read each person's role and the company's structure with an LLM, to find the people who decide.
3. Keep only those who fit the marketing team's criteria.
4. Validate each contact and fill in missing details.

## Result

The team gets a list of decision-makers that already fits its criteria. Filling in missing details raised lead coverage and made outreach more effective.
