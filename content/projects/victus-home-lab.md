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
<div class="short">

## In short

Victus is a computer that is always on. It runs my own AI agent, and I talk to it in a chat app. I can swap the AI model behind it at any time. It is also where I learn what it takes to keep an agent running, which is a different skill from building one.

</div>

## The problem

An AI agent on a laptop stops when the laptop sleeps. An agent in a company's app works all day, but you usually can't choose its model or see how it runs.

I wanted one that is private, always on, and can use low-cost open models. An **open model** is one that anyone may download and run, so you can choose between several providers.

## What I built

- **Hermes Agent** is the agent. It runs as a service and connects to Discord, the chat app where I write to it.
- **9router** sits between the agent and the models.
- **Claude Code and Chrome automation** run on the same machine, for coding and for tasks in a browser.

## How it works, step by step

1. I write a message in Discord.
2. The agent on victus receives it and decides what to do.
3. It asks a model. The question goes to 9router first.
4. 9router passes it to the provider that I chose, and brings the answer back.
5. The agent replies in the same chat.

<details class="tech"><summary><b>Technical detail</b> What the router does</summary><div class="inside">

Each provider has its own way to receive questions. 9router gives them all the same **OpenAI-compatible interface**: one common format, first used by OpenAI and now understood by many tools.

The agent only knows that one format. If I switch from OpenAI to Anthropic, DeepSeek or OpenRouter, I change it in the router. The agent doesn't notice.

</div></details>

<details class="tech"><summary><b>Technical detail</b> What "always on" means</summary><div class="inside">

The agent runs as a **service**: a program that the system starts, not a person. On Linux, **systemd** does that. It starts the program when the computer starts.

Without that, somebody has to log in and start things by hand after every power cut or update.

</div></details>

## Choices, and why

**A router in between.** I can try another model without touching the agent.

**Private by default.** I reach victus from my Macs and iPad over a private network. The agent and the router accept local connections only, so they can't be reached from the open internet.

**A chat app, not a new app.** I talk to the agent in Discord, so there was no screen to build.

## The result

I have a private agent that is always on, with a choice of four model providers. After a reboot, the agent and the router both start by themselves. This is my own setup, so there is no test with numbers behind it.

## What it taught me

**An agent is only as reliable as the part nobody looks after.** The agent once went down because of the model router next to it. The router wasn't managed as a service, so nothing started it again. Now both are set up to start on their own.

The same check helps with any agent. List everything the agent needs to answer one message, and ask for each part: who starts it again?
