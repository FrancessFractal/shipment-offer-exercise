# Shipment Offer Backend

## Overview
This is a Node.js Express API containing a single endpoint that ranks transportation offers for shipments based on carrier eligibility rules and a scoring algorithm.
Given shipment data, it filters carriers based on eligibility rules and returns a ranked list of offers with clear scoring rationale.

## Core Requirements

### Carrier Eligibility System
The endpoint should filter out carriers that don't meet eligibility rules.
If ANY package in the shipment violates a carrier's rules, that carrier is ineligible.

[//]: # (TODO: Replace the following with a "Design & Extensibility" section here explaining "How you structured the carrier catalog for extensibility.")
Important: Design for easy addition of new carriers and rules

### Scoring Algorithm
[//]: # (TODO: This was copy-paste from the assignment. We should replace this entire section with documentation explaining the scoring algorithm and rationale.)
Design and implement a scoring system that ranks eligible carriers. Consider factors like:
* Cost vs environmental impact vs delivery time trade-offs
* Or your own approach

Important: Your scoring logic should be explainable. The API response must include reasoning for why offers are ranked as they are.

### Offer
Each offer must contain the cost of the shipment, which carrier it belongs to, delivery time, environmental impact, a calculated score, and the reasoning behind the score.

### Input validation
The API should validate incoming shipment data to ensure it meets the expected format and requirements.

### Testing
There should be unit tests for the most critical code paths.
Full coverage is not required.

## Quality & Standards
[//]: # (TODO: this part is copy/paste from the "What We're Evaluating" section of the assignment.)
1. Code quality: Clear structure, readable code, sensible abstractions
2. Business logic: Sound eligibility checking and scoring implementation
3. API design: Sensible endpoint design and error handling
4. Testing approach: Meaningful tests that verify core logic.
5. Database design: Understanding of MongoDB data modeling in README (see below)
6. Engineering judgment: Good trade-offs for a 2-3 hour scope
7. Documentation: Clear explanation of your decisions

## Limitations and Tradeoffs
[//]: # (TODO: document any key trade-offs you made given time constraints)

### What's Next
[//]: # (TODO: What you would add/improve with more time.)

## MongoDB Data Modeling
The initial implementation will not have a database or any kind of persistence, and will simply work from a hard-coded carriers list, `carriers.ts`.
However, we should make plans to migrate towards MongoDB in the near future.

### Schema Design
[//]: # (TODO: Document structure for shipments, offers, and carriers)

### Indexing Strategy
[//]: # (TODO: What indexes would you create and why?)

## Dependencies
* **express** - needed to run an http server

[//]: # (TODO: I'm expected to document and justify any dependencies we add. We should keep dependencies minimal.)

## How to Run
Run `nvm use` to ensure you are using the right version of node/npm.

Then, to run locally, use `npm run dev`

## Author
**Magdalena Parks** wrote this in association with a take-home programming assignment for a job opportunity, using AI as described below.

### AI Usage
[//]: # (TODO: the assignment requested that I document my AI usage - in these sections below, and in the AI_PROMPTS.md file)

#### Tools Used
[//]: # (TODO: I will fill this in as I go)

#### My Workflow
When working with AI, I sometime like to go with a documentation-first approach, which is what I did here.
Including a well-written README provides the AI with relevant context which can improve their performance significantly.

For that reason, my very first step was to carefully read through the assignment specs and manually copy over any relevant information into the readme as I went.
I copy-pasted some parts, but in others I reworded/reframed it as a description as if the endpoint was already built rather than a set of instructions, serving as final documentation that would be included in a PR.
I left TODOs throughout the readme as placeholders for any remaining sections/information that would need updating before finalizing my work, as well as sections the assignment specs specifically asked me to include in the readme.
This serves not only as a reminder for myself to go back later and finish things off, but also to give the AI a picture of where our focus should be.

[//]: # (TODO: I will continue filling this in as I go)

#### How I Validated the AIs Work
[//]: # (TODO: I will fill this in as I go)

#### Independent Decisions
[//]: # (TODO: I will fill this in as I go.)
