import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { verifyRevTransferAssurance } from '../vendor/rchain-assurance-v1/rchain-rev-transfer-v1.js'
import { assurancePayloadDigest } from '../vendor/rchain-assurance-v1/rchain-assurance-validation.js'

const source = JSON.parse(readFileSync(new URL('../vendor/rchain-assurance-v1/SOURCE.json', import.meta.url), 'utf8'))
assert.equal(source.revision, '1054e4919ad2557a57bedf6c8a54ef2d6173747e')
const fixtures = new URL('./fixtures/', import.meta.url)
const read = (name) => JSON.parse(readFileSync(new URL(name + '.json', fixtures), 'utf8'))
// These literal expected pins select the exact historical synthetic fixtures, not a live observation or a real operator approval.
const pins = {
  pass: '82559eda502b92a8c466ae5523768e9d8a21f3745e4418903cbfb7afebdfb475',
  blocked: '3a25d85f36980e24c0f1ffe19fdd3b23beeb8137083258a203f9d267137c9680',
  conflict: '9869492823bf34235f3b9614c0eb90906b632fbf6b14947e3706b14ac37f9bf3',
}
const deployId = 'ab'.repeat(70)
const term = 'new return, revVault(`rho:rchain:revVault`), deployerId(`rho:rchain:deployerId`), deployId(`rho:rchain:deployId`), resultCh in {\n    revVault!("transfer", *deployerId, "1111syntheticRecipient", 100, *resultCh) |\n    for (@result <- resultCh) { return!(result) | deployId!(result) }\n  }'
const policy = {
  verifier:'rchain-rev-transfer-assurance/v1',
  action_id:deployId, deploy_id:deployId, claim_id:'rev-transfer:'+deployId,
  network_id:'synthetic-testnet', shard_id:'root', signer:'synthetic-signer',
  term, recipient:'1111syntheticRecipient', amount_drops:100, recipient_balance_before:1000,
  now_ms:1792080001000, max_age_ms:60000, max_future_skew_ms:1000,
  min_observers:2, min_failure_domains:2,
  observers:[
    {observer_id:'synthetic-one',source:'https://synthetic-one.invalid',node_identity:'one',failure_domain:'fixture-one'},
    {observer_id:'synthetic-two',source:'https://synthetic-two.invalid',node_identity:'two',failure_domain:'fixture-two'},
  ],
  producer:'rchain-sentinel',source_revision:'synthetic-fixture-v1',
}
const originalFetch = globalThis.fetch
let networkCalls = 0
globalThis.fetch = async () => { networkCalls++; throw new Error('network disabled in offline fixture replay') }
try {
  async function run(name, override = {}) {
    const input = read(name)
    return verifyRevTransferAssurance(input, {
      ...policy, received_payload_digest:await assurancePayloadDigest(input),
      external_payload_digest:pins[name], ...override,
    })
  }
  const pass = await run('pass')
  assert.equal(pass.status,'PASS',JSON.stringify(pass.reasons))
  assert.equal(pass.payload_trust,'EXTERNALLY_PINNED')
  assert.equal((await run('blocked')).status,'BLOCKED')
  const conflict = await run('conflict')
  assert.equal(conflict.status,'FAIL')
  assert.equal(conflict.agreement,'CONFLICT')
  const unpinned = await run('pass',{external_payload_digest:null})
  assert.equal(unpinned.status,'BLOCKED')
  assert.equal(unpinned.payload_trust,'UNPINNED')
  const mismatched = await run('pass',{external_payload_digest:pins.blocked})
  assert.equal(mismatched.status,'FAIL')
  assert.equal(mismatched.payload_trust,'PIN_MISMATCH')
  assert.equal(networkCalls,0)
  console.log('Offline assurance fixture replay: 5 controlled verdict cases, no network calls.')
} finally {
  globalThis.fetch = originalFetch
}
