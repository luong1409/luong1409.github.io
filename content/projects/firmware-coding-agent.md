---
title: Firmware coding agent with an evaluation harness
summary: A coding agent for C firmware, tested by checking its code against the real SDK headers.
result: 1,300+ automated tests, and a test bench that found the main cause of failures
stack: TypeScript, Python, LLM APIs, gcc, Docker
kind: case
diagram: firmware-agent
order: 2
---
## Problem

A firmware team wanted a coding agent whose C code really compiles against their SDK. They also needed measurements to prove it.

## Approach

I built the agent as a VS Code extension, working with the firmware team. I built and compared three agent runtimes, and the agent can call tools.

The evaluation harness checks the agent's C code in a container. Code that uses the SDK is checked against the real SDK headers, and scripts mark each program pass or fail.

In the first round, the harness showed that most failures had one cause: the agent was calling SDK functions that don't exist. So the fix gives the model the real SDK headers and lets it see the compiler's errors.

Guardrails limit what the agent can do: tool permissions, secret masking, permission modes, and undo for its edits.

## Result

The project has 1,300+ automated tests. To check some of those tests, I planted small bugs in the code on purpose, to see if the tests caught them.

With the harness in place, a change to a prompt or model can be measured, not guessed at.
