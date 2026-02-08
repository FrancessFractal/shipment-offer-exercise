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
* **zod** - used for validation. Much better to use a library for this than try to hom-brew it.

[//]: # (TODO: I'm expected to document and justify any dependencies we add. We should keep dependencies minimal.)

## How to Run
Run `nvm use` to ensure you are using the right version of node/npm.

Then, to run locally, use `npm run dev`

## Author
**Magdalena Parks** wrote this in association with a take-home programming assignment for a job opportunity, using AI as described below.

### AI Usage
[//]: # (TODO: the assignment requested that I document my AI usage - in these sections below, and in the AI_PROMPTS.md file)

#### Tools Used
Cursor, Opus 4.6

[//]: # (TODO: I will fill this in as I go)

#### My Workflow
When working with AI, I sometime like to go with a documentation-first approach, which is what I did here.
Including a well-written README provides the AI with relevant context which can improve their performance significantly.

For that reason, my very first step was to carefully read through the assignment specs and manually copy over any relevant information into the readme as I went.
I copy-pasted some parts, but in others I reworded/reframed it as a description as if the endpoint was already built rather than a set of instructions, serving as final documentation that would be included in a PR.
I left TODOs throughout the readme as placeholders for any remaining sections/information that would need updating before finalizing my work, as well as sections the assignment specs specifically asked me to include in the readme.
This serves not only as a reminder for myself to go back later and finish things off, but also to give the AI a picture of where our focus should be.

My first request to the AI was to set up some boilerplate just to quickly add some structure to the codebase, adding a controller, service, etc. I proofread the output and was satisfied with the result.
The AI was a little over-eager and created type definitions for Carrier and Offer sooner than I had intended.
But the type definitions it created were reasonable (at least as a starting point), so I asked it to convert the carriers comment block into an array of Carrier objects.
I proofread the output, comparing it against the specification pdf.

My next priority was setting up validation.
This is something worth using a dependency for, but I have no strong preferences for which validation package to use as long as it's a well-designed and well-supported package.
The AI went with Zod, which is a solid choice, and set it up as middleware - also a good choice.
I proofread the changes and the validation checks it added looked reasonable.
The only major issue I saw was that the AI used some deprecated imports from zod, so I asked it to update them.
A minor issue is that it allows most strings for country, when perhaps it would be better to limit it to ISO country codes.
I leave myself a todo to check back on later and move on.

Next, I wanted to quickly generate some tests for the validation rules we just added.
To keep the AI unbiased, I temporarily removed the schema definition so that it will generate the tests without any bias introduced from the implementation/context window.
I proofread the generated tests, and all seem like sensible validation rules.
After I add the schema definition back, all tests pass, so I'm satisfied with the result.

Now I've gotten the boilerplate-y stuff out of the way it's time to switch to the core issues of the assignment.
I switch to Ask mode and am focused more on brainstorming than generating code.
I ask for suggestions on eligibility checking and it gives a few options, as well as raises a few concerns it has about the assignment.
It's generally aligned with my own thoughts and concerns, which is a promising sign that intial setup of adding relevant context into the readme is paying off.
For example, it seems to understand that even though we're using a hard-coded carrier array right now, we should be designing everything for use with Mongo and explains how well the different options will work in Mongo, even without me having asked for that. 

I'm satisfied with one of its suggestions for eligibility checking, so I ask it to implement it. I make some adjustments to the implementation to make things a little more testable.
I add some todos in places where I'd ideally like to break things out into separate functions for reusability/testing.
Then I temporarily remove the implemenation, ask it to write tests, add the implementation back, and check that the tests pass.
I read through the implementation and tests to make sure they make sense.

I move on to the same "Ask mode" strategy I used to brainstorm eligibility checking, but for the scoring algorithm this time.
I notice that this time it doesn't seem to be thinking about Mongo extensibility, so I mention it real quick mostly to nudge it to be taking that into consideration.
It gives some recommendations, but this time its main recommendation seems like the best option, so I move ahead with it.
I do the whole "delete the implemenation before asking it to write the unit tests" thing again.

[//]: # (TODO: I will continue filling this in as I go)

#### How I Validated the AIs Work
* In some cases, I simply proofread the changes. Quick and effective early on when setting up boilerplate and other relatively simple code.
* In other cases, when I want the AI to write tests for its own work, I remove the implementation before asking the AI to write the tests. I also ask the AI to generate tests in a separate thread, so that it doesn't have access to the implementation via its context window. This helps ensure the AI is unbiased by the implementation details.
* From time to time throughout the process, I checked the endpoint manually with different values, seeing what offers it returned and verifying that it was working as expected.

[//]: # (TODO: I will fill this in as I go)

#### Independent Decisions
* Consider narrowing validation for "country". This is something the AI missed entirely.
* I asked the AI to suggest a few options for eligibility checking.
Its top recommendation was to use an "eligibility" field on the carrier datatype, but I opted for its second recommendation, where we instead have an array of "eligibilityRules".
The second option will be better (more extensible) in the long run, but the AI thought the first option would be simpler for right now and we could switch to the second option at a later point in time.
But I saw no reason why we shouldn't just go with the second option from the start.
* I made adjustments to its implementation of eligibility checking. Its initial implementation to eligiblityService took a carrier and a shipment, but I thought it was more sensible to have the function to have it take a single eligibilityRule and a shipment.
* I adjusted the implementation of the scoring algorithm to include `factors: FactorScore[]` in the offer, as structured data alongside reasoning.

[//]: # (TODO: I will fill this in as I go.)
