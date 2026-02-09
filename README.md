# Shipment Offer Backend

## Overview
This is a Node.js Express API containing a single endpoint that ranks transportation offers for shipments based on carrier eligibility rules and a scoring algorithm.
Given shipment data, it filters carriers based on eligibility rules and returns a ranked list of offers with clear scoring rationale.

## Core Requirements

### Carrier Eligibility System
The eligibility system works based off of the `EligibilityRule` data structure.
Each eligibility rule has a scope (either a shipment-scoped rule or a package-scoped rule).

Package-scoped rules can be checked against individual packages in a shipment.
If any of the packages fail eligibility, the whole shipment fails eligibility.

Shipment-scoped rules apply to the whole shipment, which allows for rules that are based on aggregates across packages within the shipment instead of a single package alone.
They may also be based on general properties of the shipment rather than anything to do with the package itself.

Each eligibility rule can be tested against a shipment independently.
A shipment meets a carrier's eligibility requirements if every rule passes.

To add new kinds of eligibility rules, they need to be registered in the `EligibilityRule` type definition.
The evaluation logic must also be added into the eligibility service for that new type.

Structuring the implementation in this way gives us good extendability in the long run, compared to an implementation where the rules are more tightly coupled to the carrier object (like if carriers had a minWeight/maxWeight properties, for example).
With this implementation, we could, for example, create rules that are defined as combinations of other rules using different logic operators like OR, IF, IFF, etc.
I could easily imagine a carrier wanting to have rules that apply to only one shipping destination (like their shipments to Sweden have a different max weight or something).
This could be doable by creating a new rule type.

### Scoring Algorithm
We use a very simple weighted scoring algorithm, where the factors (cost, delivery time, and environmental impact) each have a weighting indicating how important they are.
For each offer, the scoring algorithm examines these factors and normalizes them against other scores, finding its relative position based off of the min/max value out of all offers.
Each factor then has a score between 0 and 1 with 1 as a perfect score, indicating that it is the best offer for that factor.

Next, we weight each of the factors based on relative importance.
If low cost is important, for example, we use a higher weight as a multipler for that factor.

We use the formula `normalizedCost * costWeight + normalizedDelivery * deliveryWeight + normalizedEnvironment * environmentWeight` to calculate a final score accounting for all three factors.

### Offer
Each offer contains the cost of the shipment, which carrier it belongs to, delivery time, environmental impact, a calculated score, and the reasoning behind the score.
For transparency, we include `factors: FactorScore[]` explaining the weightings the algorithm used, normalization, etc.

### Input validation
The API validates incoming shipment data to ensure it meets the expected format and requirements.
This is a simple Zod implementation.

### Testing
There are unit tests for the eligibility service and the scoring service, as well as validation.

## Limitations and Tradeoffs
* Validation does not currently check that county is a valid ISO code. Instead, it simply accepts strings 2 characters long. I didn't think it was an effective use of time going too deep into validation right now. Zod doesn't seem to have validation rules for this out of the box, but perhaps some other library does.
* It was unclear what the environmental impact number actually means. So in the scoring algorithm it's just kind of used as-is (with the multipler).
But I feel like environmental impact could possibly be impacted by things like delivery distance, and it should work more like cost does, where a shipment-specific value is assigned to the offer instead of just copying `carrier.environmentalImpact`.
It would make sense that we should be using more than just a flat number here, but without anything in the assignment specs saying what that value actually represents, I'm quite limited here.
* The scoring algorithm normalization means the score isn't stable over time. The same shipment could get a different score if it was run a few days later after a different carrier was added, for example. It's maybe a little counterintuitive, but shouldn't be a major issue.
* Hard-coded weightings. I used the weighting suggested by the AI, which seemed like a sensible weighting schema to me... most users tend to care most about price, then about timing, and then (sadly) environmental impact usually is a lower priority.

### What's Next
Other than the obvious basic infrastructure stuff like setting up the actual Mongo db, authentication, etc, that was explicitly excluded from the scope of the assignment
* Alternative weightings for the scoring algorithm.
Not all users will have the same priorities, so maybe the api can accept a parameter telling the service what its priorities are.
Either it could feed it the weights it want, or use presets like "budget-conscious", "environmentally-friendly", etc.
* I built the eligibility system to be extensible (described above), and it would be cool to extend it.
* Update buildUnscoredOffer to calculate an environmental impact score that's shipment-specific.
* More test coverage. Maybe e2e tests. And also, ShipmentService is untested right now. It's relatively simple so I left it out, but it's always good to fix coverage.
* Eligibility feedback. Maybe the api could return info about why some carriers are ineligible. That would be particularly useful if they got no results or something. Maybe they need to repackage their stuff into smaller packages to meet requirements.
* The offer data structure returned by the api could have a carrierId instead of a carrierName. But right now it's just a name because we don't have a database yet.

## MongoDB Data Modeling
The initial implementation will not have a database or any kind of persistence, and will simply work from a hard-coded carriers list, `carriers.ts`.
However, we should make plans to migrate towards MongoDB in the near future.
I'll be upfront and say that this is probably going to be a weaker area of my application - I have more experience with relational databases than with Mongo.

### Schema Design

Carriers would look almost exactly like what we have in `Carrier.ts`.
The rules would be considered part of Carrier, not as their own entity.

```
{
  _id: mongoid;
  name: string;
  costPerKg: number;         // SEK per kg
  deliveryDays: number;
  environmentalImpact: number;
  rules: [
    { scope: ..., type: ..., value: ... },
    ... 
  ];
};
```

Shipments also would match the typescript definition in `Shipment.ts`.
And packages, like eligibility rules, belong to shipment instead of their own entity as well.

```
{
  _id: mongoid;
  originAddress: {
    country: string;
  };
  destinationAddress: {
    country: string;
  };
  packages: [
    {
      quantity: number;
      weight: number;
      dimensions: {
        width: number;
        height: number;
        length: number;
      };
    }
  ];
  updatedAt: Date;
};

```

Offers would be a lot like the typescript definition in `Offer.ts` but with a few adjustments.
It would hold foreign keys/references to the Shipment and Carrier collections.
Given that offers reference Shipments, and I assume are no longer valid for the shipment if the shipping details are changed, I've add a updatedAt field to Shipment, and createdAt field to Offer to make it possible to know if an Offer is no longer valid.
Alternatively, when a shipment is edited it could delete all offers, or mark them as invalid through a property on Offer or something.
Or once an offer is made, the shipment could be frozen and all edits blocked.
It really depends on application requirements that aren't really included in this exercise.

```
{
  _id: mongoid;
  shipmentId: reference to Shipment
  carrierId: reference to Carrier
  cost: number;           // in SEK
  deliveryDays: number;
  environmentalImpact: number;
  score: number;
  reasoning: string;
  factors: [
    {
      label: string;
      raw: number;
      unit: string;
      normalized: number;
      weight: number;
      weighted: number;
    }
  ];
  createdAt:
}
```

### Indexing Strategy
It's a little hard to design this without knowing anything about when/why offers and shipments are going to be read.
To support current functionality, they never need to be read.
As is, adding them to the db would essentially just be logging the recommendation returned by the api call.

But it would make sense to add a uniqueness constraint onto carriers.name to prevent accidental duplicates.

It would also make sense to index Offer's references to Carrier and Shipment (if mongo doesn't do that automatically like SQL databases do for foreign keys).

If we were to want a feature where we can go back to a shipment we already ran, and recall all the offers it got, we would want to index `(shipmentId, score)` (and possibly the createdAt and updateAt fields I described above if we're using them). 

## Dependencies
* **express** - needed to run an http server
* **zod** - used for validation. Much better to use a library for this than try to hom-brew it.
* **typescript** and **@types/express** (devDependency) - needed for typescript to run properly
* **vitest** (devDependency) - test runner

## How to Run
Run `nvm use` to ensure you are using the right version of node/npm.

Then, to run locally, use `npm run dev`

## Author
**Magdalena Parks** wrote this in association with a take-home programming assignment for a job opportunity, using AI as described below.

### AI Usage

#### Tools Used
Cursor, Opus 4.6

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

Now that I've gotten the boilerplate-y stuff out of the way, it's time to switch to the core issues of the assignment.
I switch to Ask mode and am focused more on brainstorming than generating code.
I ask for suggestions on eligibility checking, and it gives a few options as well as raises a few concerns it has about the assignment.
It's generally aligned with my own thoughts and concerns, which is a promising sign that the initial setup of adding relevant context into the readme is paying off.
For example, it seems to understand that even though we're using a hard-coded carrier array right now, we should be designing everything for use with Mongo and explains how well the different options will work in Mongo, even without me having asked for that. 

I'm satisfied with one of its suggestions for eligibility checking, so I ask it to implement it. I make some adjustments to the implementation to make things a little more testable.
I add some todos in places where I'd ideally like to break things out into separate functions for reusability/testing.
Then I temporarily remove the implementation, ask it to write tests, add the implementation back, and check that the tests pass.
I read through the implementation and tests to make sure they make sense.

I move on to the same "Ask mode" strategy I used to brainstorm eligibility checking, but for the scoring algorithm this time.
I notice that this time it doesn't seem to be thinking about Mongo extensibility, so I mention it real quick mostly to nudge it to be taking that into consideration.
It gives some recommendations, but this time its main recommendation seems like the best option, so I move ahead with it.
I repeat the whole "delete the implementation before asking it to write the unit tests" thing again.

Then I ask the AI to check things over and identify anything that could use refactoring, final cleanup, etc.
Its suggestions at this point are generally fine - it suggests some things I had already been thinking of, some stuff I hadn't noticed.
But overall, some very minor tweaks.

After it's done, I go back through the whole project and do a final review of it all, making tweaks and adjustments as I go.

I go back to the readme and update the documentation, in my own words for how the eligibility system works, and as a final check I ask the AI (with fresh context window) to compare the implementation with my description to confirm that it works as expected.

Then I do the same thing for the scoring algorithm.

#### How I Validated the AIs Work
* As a preventative measure, I put in some extra thought early on into writing the README well, to give the AI the best information and context possible so that it is better aligned with what I'm building and miscommunications are less likely to happen.
* I always proofread whatever the AI writes.
In some cases, I think simply proofreading is sufficient.
It's a quick and effective strategy early on when setting up boilerplate and other relatively simple code.
As things get more complex, though, it's easier to miss details through proofreading alone, so I additionally use the other techniques below.
* In some cases, like when I want the AI to write tests for its own work, I remove the implementation before asking the AI to write the tests.
I also ask the AI to generate tests in a fresh conversation thread with a new agent, so that it doesn't have access to the implementation via its context window.
This helps ensure the AI is unbiased by the implementation details.
* From time to time throughout the process, I checked the endpoint manually with different values, seeing what offers it returned and verifying that it was working as expected.
* For the parts of the code where I used the AI to brainstorm implementation ideas, I do a final check that the implementation matches my understanding, I write documentation explaining the implementation as I understand it, in my own words.
Then I ask the AI to read my documentation and check that the implementation matches what I wrote.

#### Independent Decisions
* I narrowed validation rules for "country". 
This is something the AI missed entirely.
I think ideally it should be an ISO country code, not just any unempty string as the AI suggested.
* When I asked the AI to suggest a few options for eligibility checking, its top recommendation was to use an "eligibility" field on the carrier datatype, but I opted for its second recommendation, where we instead have an array of "eligibilityRules".
I think the second option will be better (more extensible) in the long run, but the AI thought the first option would be simpler for right now and suggested we could switch to the second option at a later point in time.
But I saw no reason why we shouldn't just go with the second option from the start.
* I made adjustments to its implementation of eligibility checking.
Its initial implementation to eligiblityService took a carrier and a shipment, but I thought it was more sensible to have the function to have it take a single eligibilityRule and a shipment.
It's a lot cleaner if the rule itself contains all the information necessary to determine if a shipment meets the rule.
Passing it a carrier object opens the opportunity for someone to add logic in there that does eligibility based on information outside the eligibilityRule, which we would like to avoid.
* I adjusted the implementation of the scoring algorithm to include `factors: FactorScore[]` in the offer, as structured data alongside `reasoning`.
