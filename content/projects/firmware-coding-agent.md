---
title: Firmware coding agent with an evaluation harness
summary: An AI assistant that writes C code for small devices, and a test bench that shows how often the code is right.
result: 31 of 34 programs right after the fix, up from 24
stack: TypeScript, VS Code, OpenCode, Python, GCC, Docker
kind: case
order: 2
---
*Some details are changed or left out to protect the company involved. The test results are real.*

<div class="short">

## In short

I built a coding assistant for people who write software for small devices, and a test bench that checks its code. The test bench showed one main cause for the failures: the assistant called functions that don't exist. After the fix, that kind of failure was gone from the best version, and 31 of 34 programs were right instead of 24.

</div>

## The problem

Firmware is the software inside a device, such as a tracker or a smart meter. The people who write it use a kit from the hardware maker, called an **SDK**. It is a long list of ready-made functions: read a sensor, send a message, go to sleep.

General AI models know little about a kit like that. When they don't know a function's name, they make one up. The code looks fine, and it doesn't work.

So a developer can't trust the code by reading it. Someone has to check every call against the real SDK.

## What I built

The assistant sits in the developer's editor. The test bench checks its code. The test bench matters most. It showed what went wrong most often, and later that the fix had worked.

{{diagram:firmware-stack}}

**The extension** adds the assistant to VS Code, a popular code editor. It shows the chat, the changes and the questions the agent asks before it acts.

**The agent engine** runs the loop: ask the model, use a tool, look at the result, repeat. A tool is anything the agent can do, such as read a file or build the project.

**The company's server** provides the language model, and says which tools each user may use.

**The test bench** is separate. Users never get it.

## How one request travels, step by step

{{diagram:firmware-request}}

A simple question may need no tools. A larger one goes around the loop several times. Most of the waiting is for the model, not for the tools.

Two checks come before every tool. The first asks if this user may use it at all. If the server gives no clear yes, the answer is no. The second asks if the developer wants to approve it.

<details class="tech"><summary><b>Technical detail</b> Guardrails</summary><div class="inside">

- **Ask first.** Reading and searching need no approval, except for files that usually hold secrets. Other actions wait for a yes, unless the developer chooses a mode that doesn't ask. A planning mode keeps the agent away from the code.
- **Hidden secrets.** Keys and passwords are masked in attached text, approval messages and logs.
- **Undo.** The developer can take back the agent's edits. That can't reverse everything a command does.
- **No by default.** An unknown tool is refused.

</div></details>

## Choices, and why

### Three versions of the engine

A **runtime** is the part that runs the agent's loop. I built three, one after another, behind the same screen:

1. **The server runs the loop.** The extension only does what it is told. Simple to ship, hard to improve from the editor.
2. **The extension runs the loop.** The server still writes the instructions and picks the tools. Answers arrive more smoothly.
3. **The extension owns everything.** It has its own instructions, a lookup for SDK functions and a review of the code it writes. The server only supplies the model and the rules.

A shared set of tests checked that all three followed the same safety rules.

The third version wrote the best code, and it was slower to start answering. Later I replaced all three with one built on OpenCode, an open-source agent engine. Running one engine is less work than running three.

### Finding the way in a large codebase

A **code graph** is a map of code: which functions exist, and which ones call each other. With it, an agent can ask three questions. Where is this function? Who calls it? What does it call?

That is better than searching for text, which finds a word in comments as easily as in code. The map covered the SDK and lived on the server. The current version no longer uses it. The reason wasn't recorded.

## How the test bench works

{{diagram:firmware-eval}}

An **evaluation harness** is a test bench for an AI agent: the same tasks every time, scored the same way. This one has 25 tasks, and 7 of them came from the firmware team.

The tasks are the kind of work that firmware engineers do: read a location, switch a pin, send a text message, wake from sleep. Two are plain C exercises that don't need the SDK. They show if the agent can write C at all. Three start from existing code with something to fix or add.

**About half of the tasks can be run.** Their programs are compiled, which means turned into something a computer can execute. Then most of them talk to a fake device that sends known data, and a script compares the output with the right answer.

**The SDK tasks, the other half, are checked but not run.** They need the real hardware. So the compiler checks every call against the SDK's **header**, the file that lists its real functions. Scripts also look for known mistakes, such as ignoring an error.

**No AI does the scoring.** Fixed scripts give the same verdict on the same program, with a reason.

**It all happens in a container,** a sealed box with no network. Nobody has read that code yet, so it shouldn't reach anything.

<details class="tech"><summary><b>Technical detail</b> How an invented function hides</summary><div class="inside">

In C, a program has to *declare* a function before it calls it: "there is a function with this name". Normally those lines come from the SDK's header.

The agent sometimes wrote the declarations itself. Then the compiler is satisfied, because the program agrees with itself. Nothing shows that the real SDK has no such function.

So the test bench has two separate measures:

- **Calls that the real header doesn't have.** The compiler and a script find them.
- **Programs that declare the SDK's functions themselves.** In the third version these went from 26 of 55 programs to 2 of 44. It wrote fewer programs the second time, so compare the shares: about half before, 1 in 20 after.

Two measures, taken in different ways, pointed to the same change.

</div></details>

## The result

Before the fix, 36 programs failed across the three versions. In 23 of them, the agent had called an SDK function that doesn't exist.

So I let all three versions build against the real SDK header. The third version also got a tool to look up a function, and stricter instructions about compiling its code. Then I ran all 150 again:

- **Invented functions:** 7 of its 10 failures before, 0 of 3 after.
- **Right programs:** 24 of 34 before, 31 of 34 after, counting only tasks with the same number of programs both times.

The other two versions didn't get the lookup tool, and they hardly changed.

**Where the gain came from.** Four tasks went from no right programs to all right. All four had failed because of functions that don't exist.

**What got worse.** One of the plain C exercises, a small store that overwrites its oldest entry, went from right to wrong both times. The 3 failures that were left had nothing to do with the SDK. The agent now knew the names, and it could still write a bug.

The project also has more than 10,000 automated test cases for the extension itself. To test some of those tests, I broke the code on purpose in 24 ways. The tests caught 23, and I added one for the last.

## What this doesn't prove

- **One round before and one after.** That is enough to see 7 of 10 become 0 of 3. It is too little to trust small differences.
- **Several changes at once.** The lookup tool and the new rules arrived together, so I can't say which helped more.
- **No real devices.** SDK programs passed a check of their calls. They weren't run on hardware.
- **An older engine.** These scores are for the third version. No score was recorded for the current engine.

## What I learned

1. **Test the test bench first.** I found more mistakes in my scoring scripts than in the agent's code. Now each script must pass a correct program and catch copies with one thing broken.
2. **A wrong score can look normal.** Once, a folder of test files had moved, and a script kept looking in the old place. It marked 18 right results as wrong before the fix and 18 after it. The comparison still looked reasonable. Now the script stops if a file is missing. Another time, some test data had bad checksums, the numbers that show if a message arrived intact. The careful programs refused it and scored zero. The careless one got full marks.
3. **Run it more than once.** In three identical rounds, 14 of 24 results changed.
4. **Let the agent build its code.** Programs it had built before answering were right far more often. That is a pattern, not proof of the cause.
5. **Count the causes, not only the score.** "77% right" doesn't say what to fix. "Most failures in this round call a function that isn't there" does.
