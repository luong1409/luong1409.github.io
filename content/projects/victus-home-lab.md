---
title: The victus home lab
summary: The Linux machine where I run my own always-on AI agent.
result: A private agent that starts again on its own after a reboot
stack: Linux, systemd, Hermes Agent, 9router, Claude Code, Chrome
kind: lab
diagram: victus
tools: victus-stack
toolsText: I write to the agent in Discord, and it answers from a computer that is always on. A router sits between the agent and four model providers, so I can change the model without changing the agent.
order: 5
---
## What it is for

Victus runs a personal AI agent that I talk to in Discord. It is private, always on, and can use low-cost open models.

## How it works

- **Hermes Agent** is the agent. It runs as a service and connects to Discord.
- **9router** sits between the agent and the models. It gives every model the same OpenAI-compatible interface, so I can switch between OpenAI, Anthropic, DeepSeek and OpenRouter without changing the agent.
- **Claude Code and Chrome automation** run on the same machine for coding and browser tasks.

I reach victus from my Macs and iPad over a private network. The agent and the router accept local connections only.

## What it taught me

The agent once went down because the model router was not managed as a service. An agent is only as reliable as the least looked-after part it depends on, so now both are set up to start on their own.
