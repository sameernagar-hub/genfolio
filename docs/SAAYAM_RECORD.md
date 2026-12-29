# Saayam For All: the record behind the numbers

Counted from the public GitHub record of [saayam-for-all/ai](https://github.com/saayam-for-all/ai) on December 28, 2026 (Pacific). Merge dates are UTC.

- **54** pull requests by teammates reviewed, from **28** contributors
- **36** pull requests by teammates merged, **17** into `dev`
- **16** sent back with requested changes
- **9** feature and fix pull requests of my own merged. A tenth, #365, only merged `dev` into a branch, so it isn't counted.

GitHub doesn't show meetings, planning or mentoring, so this isn't everything. The people who wrote these pull requests deserve the credit for them.

## Merged

| PR | Merged | Into | Title |
|---|---|---|---|
| [#199](https://github.com/saayam-for-all/ai/pull/199) | 2026-09-27 | `dev` | Aarzoo/issue 193/automatic model fallback |
| [#200](https://github.com/saayam-for-all/ai/pull/200) | 2026-10-05 | `feature/volunteer_matching_algorithm` | Fix volunteer matcher blockers and add regression test |
| [#202](https://github.com/saayam-for-all/ai/pull/202) | 2026-10-05 | `dev` | Emergency Contacts: load phone numbers from S3, with a backup copy if S3 fails (saayam-for-all/data#334) |
| [#205](https://github.com/saayam-for-all/ai/pull/205) | 2026-10-07 | `dev` | MCP evaluation spike |
| [#210](https://github.com/saayam-for-all/ai/pull/210) | 2026-10-16 | `feature/issue-191-disaster-detection` | Disaster check: coordinate query for earthquakes from the USGS feed (#191) |
| [#213](https://github.com/saayam-for-all/ai/pull/213) | 2026-10-17 | `dev` | Add model fallback for answer generation |
| [#225](https://github.com/saayam-for-all/ai/pull/225) | 2026-10-29 | `feature/issue-216-volunteer-skills` | Evaluation set and accuracy harness for volunteer skill suggestions (#216) |
| [#248](https://github.com/saayam-for-all/ai/pull/248) | 2026-11-11 | `ai-tech-stack/issue-197/eval-guardrails` | #197 stack 5: Evaluation, observability and guardrails for Predict Category |
| [#239](https://github.com/saayam-for-all/ai/pull/239) | 2026-11-12 | `feature/issue-216-volunteer-skills` | Task C (#216): medical evidence-rule eval cases and session scenario test |
| [#218](https://github.com/saayam-for-all/ai/pull/218) | 2026-11-18 | `feature/issue-191-disaster-detection` | Disaster check part 2: floods from GDACS (#191) |
| [#221](https://github.com/saayam-for-all/ai/pull/221) | 2026-11-18 | `feature/issue-191-disaster-detection` | Disaster check part 6: cache feed answers (#191) |
| [#233](https://github.com/saayam-for-all/ai/pull/233) | 2026-11-18 | `feature/issue-191-disaster-detection` | Disaster check part 3: wildfires from GDACS (#191) |
| [#231](https://github.com/saayam-for-all/ai/pull/231) | 2026-11-19 | `test` | feat: agentic memory implementation for #197 |
| [#222](https://github.com/saayam-for-all/ai/pull/222) | 2026-11-29 | `dev` | Fix #217: Route gardening requests to the correct category |
| [#223](https://github.com/saayam-for-all/ai/pull/223) | 2026-12-01 | `dev` | Follow up for PR #213 - Improve model fallback client reuse and tests |
| [#281](https://github.com/saayam-for-all/ai/pull/281) | 2026-12-01 | `test` | fix: standardize Saayam For All branding in prompts |
| [#294](https://github.com/saayam-for-all/ai/pull/294) | 2026-12-02 | `dev` | (#243) Emergency Contacts: tool contract and "not yet" decision |
| [#296](https://github.com/saayam-for-all/ai/pull/296) | 2026-12-02 | `kevin/issue-191/part-8-polygons` | Disaster check part 7: one time limit per request (#191) |
| [#254](https://github.com/saayam-for-all/ai/pull/254) | 2026-12-02 | `feature/issue-191-disaster-detection` | Disaster check part 5: LLM cross-check on part 4's answer (#191) |
| [#240](https://github.com/saayam-for-all/ai/pull/240) | 2026-12-03 | `test` | Refactor: Centralized Category Taxonomy and Prompts into Config (Issue #160) |
| [#241](https://github.com/saayam-for-all/ai/pull/241) | 2026-12-04 | `dev` | Add AI provider error classification and failover logging issue #195 |
| [#318](https://github.com/saayam-for-all/ai/pull/318) | 2026-12-04 | `dev` | #277: AI_BUSY response when every model is busy |
| [#292](https://github.com/saayam-for-all/ai/pull/292) | 2026-12-04 | `dev` | (#237A) Port lazy provider-key loading from test to dev |
| [#264](https://github.com/saayam-for-all/ai/pull/264) | 2026-12-05 | `dev` | fix: add model request timeouts so fallback stays under API Gateway 29s (#263) |
| [#320](https://github.com/saayam-for-all/ai/pull/320) | 2026-12-06 | `test` | (#277) Take Gemini and the Preview model out of the model chains |
| [#333](https://github.com/saayam-for-all/ai/pull/333) | 2026-12-10 | `dev` | #277: Skip a busy model until its retry-after passes |
| [#256](https://github.com/saayam-for-all/ai/pull/256) | 2026-12-11 | `feature/issue-191-disaster-detection` | Disaster check part 8: smaller flood and wildfire zones (#191) |
| [#238](https://github.com/saayam-for-all/ai/pull/238) | 2026-12-11 | `feature/issue-191-disaster-detection` | Disaster check Part 4: news processing and Part 5 integration (#191) |
| [#347](https://github.com/saayam-for-all/ai/pull/347) | 2026-12-11 | `dev` | #277: Skip a model that can't fit the request in its token budget |
| [#354](https://github.com/saayam-for-all/ai/pull/354) | 2026-12-15 | `dev` | Prompt caching: More Organizations prompt order + cached token logging (#277) |
| [#363](https://github.com/saayam-for-all/ai/pull/363) | 2026-12-15 | `dev` | Keep the Groq SDK's HTTP defaults on the shared client (#277) |
| [#227](https://github.com/saayam-for-all/ai/pull/227) | 2026-12-15 | `dev` | docs(metrics): publish GenAI Cost Model specification and audit (#194) |
| [#371](https://github.com/saayam-for-all/ai/pull/371) | 2026-12-16 | `test` | Faster cold start: Generate Subject on the raw Groq SDK, each handler loads only its own service (#322) |
| [#355](https://github.com/saayam-for-all/ai/pull/355) | 2026-12-16 | `feature/issue-191-disaster-detection` | Disaster check part 10: one monitoring line per request (#191) |
| [#351](https://github.com/saayam-for-all/ai/pull/351) | 2026-12-18 | `test` | (#321) Match elderly triggers and cues as whole words |
| [#393](https://github.com/saayam-for-all/ai/pull/393) | 2026-12-29 | `dev` | Log the status our non-proxy handlers really return (#386) |

## Reviewed

| PR | Changes requested | Title |
|---|---|---|
| [#200](https://github.com/saayam-for-all/ai/pull/200) |  | Fix volunteer matcher blockers and add regression test |
| [#201](https://github.com/saayam-for-all/ai/pull/201) | Yes | Request detail accuracy: fix category routing, prompt contradictions, and crisis escalation (#158) |
| [#202](https://github.com/saayam-for-all/ai/pull/202) |  | Emergency Contacts: load phone numbers from S3, with a backup copy if S3 fails (saayam-for-all/data#334) |
| [#205](https://github.com/saayam-for-all/ai/pull/205) |  | MCP evaluation spike |
| [#208](https://github.com/saayam-for-all/ai/pull/208) |  | Address volunteer matching PR review follow-ups |
| [#209](https://github.com/saayam-for-all/ai/pull/209) |  | Add real-model volunteer matching integration test |
| [#213](https://github.com/saayam-for-all/ai/pull/213) |  | Add model fallback for answer generation |
| [#214](https://github.com/saayam-for-all/ai/pull/214) |  | Set model request timeouts and disable SDK retries |
| [#218](https://github.com/saayam-for-all/ai/pull/218) |  | Disaster check part 2: floods from GDACS (#191) |
| [#221](https://github.com/saayam-for-all/ai/pull/221) |  | Disaster check part 6: cache feed answers (#191) |
| [#222](https://github.com/saayam-for-all/ai/pull/222) |  | Fix #217: Route gardening requests to the correct category |
| [#223](https://github.com/saayam-for-all/ai/pull/223) | Yes | Follow up for PR #213 - Improve model fallback client reuse and tests |
| [#225](https://github.com/saayam-for-all/ai/pull/225) |  | Evaluation set and accuracy harness for volunteer skill suggestions (#216) |
| [#227](https://github.com/saayam-for-all/ai/pull/227) |  | docs(metrics): publish GenAI Cost Model specification and audit (#194) |
| [#229](https://github.com/saayam-for-all/ai/pull/229) |  | Emergency Contacts: log each request, and return how the location was found and a ready-to-show place name (#146) |
| [#230](https://github.com/saayam-for-all/ai/pull/230) |  | docs: draft Episode 4 walkthrough and video index for #196 |
| [#231](https://github.com/saayam-for-all/ai/pull/231) |  | feat: agentic memory implementation for #197 |
| [#233](https://github.com/saayam-for-all/ai/pull/233) |  | Disaster check part 3: wildfires from GDACS (#191) |
| [#234](https://github.com/saayam-for-all/ai/pull/234) | Yes | Stack 3: grounded retrieval for organization search (experiment, proxy data) |
| [#235](https://github.com/saayam-for-all/ai/pull/235) |  | Add contract tests for the payloads AI Chat sends (#219) |
| [#236](https://github.com/saayam-for-all/ai/pull/236) |  | Fix conversation fallback for AI Chat follow-ups (#219) |
| [#238](https://github.com/saayam-for-all/ai/pull/238) | Yes | Disaster check Part 4: news processing and Part 5 integration (#191) |
| [#239](https://github.com/saayam-for-all/ai/pull/239) |  | Task C (#216): medical evidence-rule eval cases and session scenario test |
| [#240](https://github.com/saayam-for-all/ai/pull/240) | Yes | Refactor: Centralized Category Taxonomy and Prompts into Config (Issue #160) |
| [#241](https://github.com/saayam-for-all/ai/pull/241) | Yes | Add AI provider error classification and failover logging issue #195 |
| [#248](https://github.com/saayam-for-all/ai/pull/248) |  | #197 stack 5: Evaluation, observability and guardrails for Predict Category |
| [#250](https://github.com/saayam-for-all/ai/pull/250) |  | GenAI architecture documentation |
| [#253](https://github.com/saayam-for-all/ai/pull/253) |  | (#237A) Load provider keys on first use, not at import  |
| [#254](https://github.com/saayam-for-all/ai/pull/254) | Yes | Disaster check part 5: LLM cross-check on part 4's answer (#191) |
| [#256](https://github.com/saayam-for-all/ai/pull/256) |  | Disaster check part 8: smaller flood and wildfire zones (#191) |
| [#264](https://github.com/saayam-for-all/ai/pull/264) |  | fix: add model request timeouts so fallback stays under API Gateway 29s (#263) |
| [#266](https://github.com/saayam-for-all/ai/pull/266) |  | Volunteer skills: suggest skill categories from a free-text description (#216) |
| [#281](https://github.com/saayam-for-all/ai/pull/281) | Yes | fix: standardize Saayam For All branding in prompts |
| [#292](https://github.com/saayam-for-all/ai/pull/292) |  | (#237A) Port lazy provider-key loading from test to dev |
| [#294](https://github.com/saayam-for-all/ai/pull/294) |  | (#243) Emergency Contacts: tool contract and "not yet" decision |
| [#295](https://github.com/saayam-for-all/ai/pull/295) | Yes | Smoke test every dev Lambda after deploy (#246, Task B) |
| [#296](https://github.com/saayam-for-all/ai/pull/296) |  | Disaster check part 7: one time limit per request (#191) |
| [#318](https://github.com/saayam-for-all/ai/pull/318) |  | #277: AI_BUSY response when every model is busy |
| [#319](https://github.com/saayam-for-all/ai/pull/319) | Yes | fix(predict-category): request deadline and skip timed-out models (#283) |
| [#320](https://github.com/saayam-for-all/ai/pull/320) |  | (#277) Take Gemini and the Preview model out of the model chains |
| [#333](https://github.com/saayam-for-all/ai/pull/333) |  | #277: Skip a busy model until its retry-after passes |
| [#347](https://github.com/saayam-for-all/ai/pull/347) |  | #277: Skip a model that can't fit the request in its token budget |
| [#351](https://github.com/saayam-for-all/ai/pull/351) | Yes | (#321) Match elderly triggers and cues as whole words |
| [#354](https://github.com/saayam-for-all/ai/pull/354) | Yes | Prompt caching: More Organizations prompt order + cached token logging (#277) |
| [#355](https://github.com/saayam-for-all/ai/pull/355) | Yes | Disaster check part 10: one monitoring line per request (#191) |
| [#363](https://github.com/saayam-for-all/ai/pull/363) |  | Keep the Groq SDK's HTTP defaults on the shared client (#277) |
| [#371](https://github.com/saayam-for-all/ai/pull/371) |  | Faster cold start: Generate Subject on the raw Groq SDK, each handler loads only its own service (#322) |
| [#378](https://github.com/saayam-for-all/ai/pull/378) |  | #273: question words for Hindi and Telugu, into dev (#366) |
| [#381](https://github.com/saayam-for-all/ai/pull/381) | Yes | docs: add India emergency number provenance for issue 257 |
| [#393](https://github.com/saayam-for-all/ai/pull/393) |  | Log the status our non-proxy handlers really return (#386) |
| [#396](https://github.com/saayam-for-all/ai/pull/396) |  | #273: deploy the navbar search function, into dev (#395) |
| [#400](https://github.com/saayam-for-all/ai/pull/400) | Yes | feat: use NVIDIA for test model traffic |
| [#401](https://github.com/saayam-for-all/ai/pull/401) | Yes | #273: Navbar search reads the sign-in API Gateway already verified |
| [#405](https://github.com/saayam-for-all/ai/pull/405) |  | #277: #feat: Cache More Organizations search results |

## My own merged pull requests

| PR | Lines added | Title |
|---|---|---|
| [#175](https://github.com/saayam-for-all/ai/pull/175) | 1,068 | Emergency Contacts: resolve within the requested country, never return an empty number, and stop the 502 (#146) |
| [#176](https://github.com/saayam-for-all/ai/pull/176) | 777 | More Information: answer without the database, and fail honestly when it cannot (#169) |
| [#177](https://github.com/saayam-for-all/ai/pull/177) | 705 | Organizations tab: survive a provider outage, and pin the contract orgAggregatorList depends on (#170) |
| [#178](https://github.com/saayam-for-all/ai/pull/178) | 1,436 | Make the test suite runnable, classified and documented, and fix two router defects it found (#171) |
| [#179](https://github.com/saayam-for-all/ai/pull/179) | 19 | Give every test a slice, so the markers #171 promises are true (#171) |
| [#181](https://github.com/saayam-for-all/ai/pull/181) | 641 | Onboarding: guardrails and an architecture map for #163 |
| [#182](https://github.com/saayam-for-all/ai/pull/182) | 366 | Read the request table by its current name after the 2026-08-17 DB pluralization (#169) |
| [#184](https://github.com/saayam-for-all/ai/pull/184) | 1,592 | Build the request lookup from the schema the database actually has (#169) |
| [#185](https://github.com/saayam-for-all/ai/pull/185) | 467 | Ask the model the question the person actually asked (#183) |
