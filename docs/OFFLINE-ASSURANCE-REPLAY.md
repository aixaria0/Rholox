# RChain Assurance — offline fixture replay

This test-only workbench preserves the deterministic verification part of the October assurance research. It lets contributors replay a historical verifier on controlled synthetic packages without connecting to a network, creating wallets or submitting actions.

## Run

From Rholox:

```sh
npm run test:assurance-offline
```

This also runs as part of `npm run verify`. No extra runtime package or service is required. The vendor manifest records the canonical source revision; the integrity check verifies the seven exported artifact digests before the fixture test. The fixture test disables fetch and asserts that no network request was attempted.

## Evidence and scope

| Controlled case | Expected verdict |
| --- | --- |
| Complete synthetic fixture with its separately selected literal pin | PASS |
| Incomplete synthetic observation | BLOCKED |
| Conflicting synthetic observation | FAIL |
| Complete fixture without an independent pin | BLOCKED / UNPINNED |
| Complete fixture with a different external pin | FAIL / PIN_MISMATCH |

The pins are fixed expectations for the historical synthetic test data, not real operator approvals. These cases validate the bounded verifier on fixture inputs. They are not evidence of successful network execution.

## Project history

The [Rholox integration proposal #15](https://github.com/aixaria0/Rholox/pull/15) explored a three-component pipeline: Rholox presents the action and observations, Sentinel produces evidence, and RCHAIN-COMPLIER calculates the bounded verdict. The [companion Sentinel proposal #8](https://github.com/aixaria0/rchain-sentinel/pull/8) and [Compiler proposal #42](https://github.com/aixaria0/RCHAIN-COMPLIER/pull/42) remain separate integration work.

The offline fixtures and vendored package are retained from Rholox revision [`ac48f87`](https://github.com/aixaria0/Rholox/tree/ac48f87eb3d43e7b9b5ebfa157c8e31a54c4edc4), with Compiler source pinned to [`1054e49`](https://github.com/aixaria0/RCHAIN-COMPLIER/tree/1054e4919ad2557a57bedf6c8a54ef2d6173747e). They preserve the contract of the historical producer proposal rather than claiming compatibility with the current Sentinel repair-assurance interface.

The [stacked presentation proposal #16](https://github.com/aixaria0/Rholox/pull/16) described the pipeline using a dated case study whose live verdict was BLOCKED. This remains useful design context. The offline replay does not import that page, alter current routing, change transfer behavior or publish a current live verdict.

Full product integration requires separately reviewed compatible producer/verifier revisions, independently selected observer policy and source-pinned integration evidence. Current Rholox signing, submission, read-back and deployed endpoints are unchanged.
