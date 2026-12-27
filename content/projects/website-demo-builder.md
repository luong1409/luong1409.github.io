---
title: Website demo builder for sales
summary: Shows a customer what a component would look like in their own web page, during the sales meeting.
result: Finds the right place in over 95% of the pages that load properly
stack: Python, Playwright, Claude, Beautiful Soup
kind: more
tools: builder-stack
toolsText: A real browser opens the page and takes a picture. The Claude model reads the picture. Ordinary code does the rest, because finding and changing text in a page is exact work.
order: 7
---
*Some details are changed to protect the companies involved, and the pages shown here are made up. The test results are real.*

<div class="short">

## In short

It is easier to buy something when you can see it in your own shop. The tool starts from the address of the customer's web page. It makes a copy, takes out the component that is there now, and puts the company's own one in its place. The customer's real website isn't touched. The sales team uses it in demo meetings with customers.

An AI model looks at a picture of the page, like a person would. Ordinary code then changes the page.

</div>

## The problem

The company sells a component that goes inside other companies' web pages. In a sales meeting, a standard demo page doesn't say much. The customer wants to know how it looks on *their* page, with their colors and their text.

Building that by hand for each meeting takes a developer. And every website is built in its own way, so a fixed recipe such as "it is always the third box" doesn't work.

## What I built

I tested the idea in two short rounds, each less than a week, in April and May 2025. The tool has to do three things in a copy of the page:

1. **Find** the old component, if there is one.
2. **Remove** it, with its icon and small print.
3. **Insert** the new one in a sensible place, under the main button.

## How it works, step by step

{{diagram:builder-steps}}

**It looks before it reads.** A web page's code can be thousands of lines long, and the names in it often mean nothing. In a picture, the box is easy to see. So the model gets a picture and a description of what to look for, and writes down the words inside the box.

**It checks its own reading.** The first answer sometimes includes a line from outside the box. A second request removes whatever doesn't belong. This matters, because a wrong line here means deleting the wrong part of the page.

**Code finds the words in the page.** The words from the picture lead to the exact place in the page's code.

**Then it works out how big the box is.** The words are only the smallest part. The icon and the frame around them have to go too.

{{diagram:builder-parent}}

The model also writes down the line above the box and the line below it. The smallest block that holds all three is too big. One step down from there, towards the box, is the right size.

**Last, it inserts the new one.** The model reads the label of the main button. Code finds that button and puts the new component under it.

<details class="tech"><summary><b>Technical detail</b> From words to an element</summary><div class="inside">

- **Picture sizes:** one for a desktop screen and one for a phone.
- **Model:** Claude Sonnet 3.7. I chose it over 3.5 because it was better at "what is above or below this".
- **Several matches:** the words are often split over small elements, or appear twice. Nearby matches are grouped. The group with the longest text and the highest place on the page wins.
- **Address of an element:** the result is an XPath or a CSS selector, two standard ways to point at one element in a page.
- **Removing:** Playwright, a tool that controls a browser, runs a small script that deletes the element and saves the page.
- **Buttons with the same label:** invisible ones are dropped, then those in the header and footer.
- **Inserting:** Beautiful Soup, a Python library for editing web pages, places the new code after the button.

</div></details>

<details class="tech"><summary><b>Technical detail</b> Keeping only the header and footer</summary><div class="inside">

The first round tried something simpler: keep the customer's header and footer, and put a demo page in between.

- **Look for the standard tags.** Many pages mark these parts as `<header>` and `<footer>`. That is quick and reliable.
- **If there are none, measure.** Take the outline of every element and keep the three biggest that don't overlap. They are usually the header, the body and the footer.
- **Ask a model.** It copes with odd pages, but it is slower, it varies, and a full page is too long for it. The code has to be shortened or cut up first.
- **Redraw them from a picture.** I tried this with a model too. The colors and buttons didn't match, so I left it.

</div></details>

## Choices, and why

**A picture for the model, code for the changes.** The model is good at seeing which box is which. Code is good at changing exactly one thing. Each does the part it is good at.

**A second look, not a longer instruction.** Asking the model to read first and clean up afterwards is a simple way to catch words from outside the box.

**One route dropped for lack of time.** I also designed a small model that sorts all blocks into "maybe" and "no", so that the large model checks only a few. It needs a set of sorted examples to train on, and there was no time to make one. It wasn't tested, so I can't say if it would have been better.

## The result

{{diagram:builder-results}}

**Finding works best.** What goes wrong comes later, and it has little to do with the AI:

- After removing, some websites put the old component back. A script on the page builds it again each time the page opens.
- After inserting, some websites take the new component out again, or it is there but can't be seen.

**What the numbers don't tell you.** They count only pages that loaded properly. If the page doesn't load, there is no good picture and nothing works. The notes from the test don't say how many websites were used, so treat the numbers as a first impression. How long one demo takes to make wasn't recorded either.

## What I learned

1. **Look at the page like a visitor does.** The picture was a better guide than the code.
2. **The hard part comes after the AI.** Websites change themselves while they load. That needs a developer who knows how web pages behave, not a better prompt.
3. **Measure each step separately.** "It works 75% of the time" hides that finding is nearly solved and inserting isn't.
