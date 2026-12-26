---
title: Customer support agent
summary: One chat that answers questions, looks up live data and carries out actions for a SaaS platform's users.
result: 30-40% less work for the Customer Success team
stack: Python, LangGraph, LangChain, LangSmith, AWS Bedrock
kind: case
order: 1
---
## Problem

A SaaS platform's Customer Success team was handling a lot of repetitive work. The goal was to let users get answers and run platform actions by asking in plain language.

{{diagram:support-agent}}

## Approach

I built a multi-agent assistant that works as one chat for the whole platform. A router agent decides what each message needs:

- **An answer** comes from the knowledge base.
- **A current fact** comes from live data.
- **An action** runs through the platform's own tools.

When the assistant can't answer, it hands the conversation to a person.

## Result

The assistant answers common questions automatically. It cut the Customer Success team's workload by 30-40%.

## See the idea working

The [demo on this site](/demo/) is a much smaller support agent on made-up shop data. It shows the same moves: answer, look up, act and hand over. You can read every step it took.
