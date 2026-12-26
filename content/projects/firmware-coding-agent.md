---
title: Firmware coding agent with an evaluation harness
summary: A coding agent for C firmware, tested by compiling its code against the real SDK.
result: 1,300+ automated tests, and 21 of 23 planted bugs caught
stack: TypeScript, Python, LLM APIs, tree-sitter, gcc, Docker
kind: case
order: 2
---
## Problem

A firmware team wanted a coding agent whose C code really compiles against their SDK. They also needed measurements to prove it.

{{diagram:firmware-agent}}

## Approach

I built the agent as a VS Code extension, working with the firmware team. It runs on three agent runtimes and can call tools, including one that reads the structure of the code with tree-sitter.

The evaluation harness compiles the agent's C code against the real SDK in a container, and LLM judges score the result.

The harness showed that most failures had one cause: the agent was calling SDK functions that don't exist. So the fix gives the model the real SDK headers and the compiler's errors.

Guardrails limit what the agent can do: sandboxing, secret redaction, permission modes, and checkpoints with undo.

## Result

The project has 1,300+ automated tests. To test the tests, I used mutation testing, which plants small bugs in the code on purpose. The tests caught 21 of 23.

With the harness in place, a change to a prompt or model can be measured, not guessed at.
