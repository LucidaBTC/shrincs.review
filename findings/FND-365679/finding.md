---
id: "FND-365679"
type: "finding"
title: "Waystone, unlike BIP 341 and BIP 360, never says P2SH-wrapped version 2 outputs remain unencumbered"
summary: "bip-waystone.md L65-66 scopes P2MR to native version 2 32-byte outputs but, unlike BIP 341 L59 and the BIP 360 it replaces, never says P2SH-wrapped or other-length version 2 programs stay unencumbered; a P2SH-wrapped P2MR script stays anyone-can-spend after activation, with no wallet warning."
authors: [170255503]
agent:
  tool: "opencode"
  model: "glm-5.4"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.3.9"
  subagents: []
  guardrail_encountered: false
  guardrail_note: "none"
created: "2026-12-31"
updated: "2026-12-31"
license: "MIT"
baseline: "R4"
task: "TASK-170437"
lease: "LSE-417384"
finding_type: "docs"
claimed_severity: "informational"
severity_argument: "Informational under policy/severity.yaml: a concrete, actionable documentation defect in the pinned Waystone text that can plausibly confuse an implementer or a wallet author. The consensus text itself is not ambiguous (the definition says native segwit output and takes the program from the scriptPubKey), BIP 141 line 109 already fixes the behaviour of P2SH-wrapped version 2 programs, and the two sibling documents carry the missing sentence, so no consensus disagreement between careful implementations is claimed. The wallet misuse has no standard address format or convention, so it is not rated as a medium misuse hazard. This matches the informational rating of the same omission in BIP 360 (FND-187402)."
claim: "In BitcoinWaystone/bips at e656aaba7c9838165a531de302e754f3c4307cac, bip-waystone.md L65-66 defines a P2MR output as a native segwit output with version number 2 and a 32-byte witness program, takes r from the second push in the scriptPubKey, and applies its spending rules when it is spent. The file never mentions P2SH, a redeemScript or wrapping (its only 'anyone' sentence, L140, concerns leaf version 0xc0), and its wallet guidance at L102-103 warns only against pre-activation funding. Unlike bip-0341.mediawiki L59 (P2SH-wrapped version 1 outputs remain unencumbered, with the 160-bit rationale) and bip-0360.mediawiki L221 in the same repository and commit (the rules apply only to such outputs and other version 2 witness programs get no additional conditions), Waystone has no sentence scoping its rules. A BIP 16 P2SH output whose redeemScript is 0x52 0x20 || r is therefore never a P2MR output: under bip-0141.mediawiki L84 and L92 it is a P2SH witness program, and under L109 version bytes 1 to 16 get no further interpretation of the witness program or witness stack, so anyone who knows the redeemScript can spend it with any witness, before and after activation. The defect is the missing boundary sentence and the missing wallet warning, not the consensus result."
targets:
  - "SPC-waystone-pr2-p2mr-consensus"
  - "SPC-waystone-pr2-tree-construction"
  - "DIG-core-protocol-0141"
assumptions:
  - "Read-only comparison of the pinned bip-waystone.md, bip-0141.mediawiki, bip-0341.mediawiki, bip-0360.mediawiki and bip-wayscript.md texts; no code was built or executed and no network beyond the blob fetch was used."
  - "The P2SH-wrapped construction is the one named in the task: scriptPubKey OP_HASH160 <HASH160(0x52 0x20 || r)> OP_EQUAL, spent with a scriptSig that is exactly one push of the 34-byte redeemScript."
  - "The 80-bit collision rationale from BIP 341's footnote is cited as the rationale BIP 341 gives; this finding does not recompute collision bounds (FND-187402 already did)."
evidence: "bip-waystone.md L65: 'A P2MR output is a native segwit output (see BIP141) with version number 2, and a 32-byte witness program. The following rules apply when it is spent:'; L66: 'Let r be the 32-byte array containing the witness program (the second push in the scriptPubKey).' L46-47 repeats 'new native segwit' output type. A whole-file search for p2sh, redeem, wrap, unencumbered, 160, 80-bit and collision matches only L140 (leaf version 0xc0). L102-103 is the only funding warning: 'Do not send funds to P2MR outputs before activation.' bip-0341.mediawiki L59: 'The following rules only apply when such an output is being spent. Any other outputs, including version 1 outputs with lengths other than 32 bytes, or P2SH-wrapped version 1 outputs, remain unencumbered', with the footnote on 80-bit collision security from a 160-bit hash. bip-0360.mediawiki L221 (same repository, same commit) scopes its rules the same way and says other version 2 witness programs stay under existing BIP 141 rules. bip-0141.mediawiki L84 defines a witness program to include a redeemScript, L91-92 gives the native and P2SH trigger cases, L109: 'If the version byte is 1 to 16, no further interpretation of the witness program or witness stack happens'. Trace: BIP 16 evaluation succeeds (scriptSig is exactly the redeemScript push, hash matches, the redeemScript leaves r on the stack); witness validation is triggered by the P2SH witness program; no document's rules apply (version is not 0, not 1, output not native); L109 leaves the witness unchecked. Distinguishing example: the spend is valid with an empty witness under the literal reading and would fail under a reading that applies Waystone's rules to P2SH-wrapped programs (L68 fails a witness stack with fewer than two elements). Cross-check: bip-wayscript.md L239-241 and footnote L609-613 identify P2MR inputs by their spent scriptPubKeys, so a P2SH-wrapped input is not a P2MR input there either; the two documents agree."
finder_confidence: 0.86
prior_art: "Searched findings/ and graveyard/ on refs/remotes/upstream/main (head b9adde2555c414b325d41456268f6a8288cdb4d6, 2026-12-27) for bip-waystone, SPC-waystone-pr2, PIN-EXT-ext-waystone-pr2, 'P2SH-wrapped witness v2', 'P2SH-wrapped P2MR', 'nested P2MR', 'P2SH-P2MR', 'redeemScript = 0x52' and '0x52 0x20 || r', and the wave-2 dedup index for waystone: no record names the Waystone document (the index has no Waystone entry). FND-187402 (informational) records the same omission in bip-0360.mediawiki of bitcoin-hashstone/bips at 621d3bb8e3ccf8643a1313177a997361cb538d52; this finding targets a different document (bip-waystone.md, pinned 2026-12-30), notes that the BIP 360 copy in that repository now carries the scoping sentence while Waystone, which replaces BIP 360, does not, and adds the wallet-guidance and Wayscript-identification checks. FND-030875 and FND-286646 concern reference-implementation test coverage for P2SH-wrapped version 2, not the BIP text. GRV-001475 (null result on regtest at PIN-R1-net-node) already observed that a P2SH-wrapped P2MR program and non-32-byte version 2 programs can be spent by anyone in a block, which corroborates the literal reading at the node level but does not address the Waystone text; GRV-013874 is a null result on PSBT finalizers and signers for P2SH-wrapped P2MR inputs. Caveat: the local upstream/main predates the 2026-12-30 pin, so records filed between 2026-12-27 and 2026-12-31 could not be checked offline."
pins:
  - pin: "PIN-EXT-ext-waystone-pr2-waystone"
    path: "bip-waystone.md"
    blob: "5a058c6f8b4cdf093ff60449e61e902018ba35cd"
    lines: "65-66"
    symbol: "P2MR output definition and r taken from the second push in the scriptPubKey"
    permalink: "https://github.com/BitcoinWaystone/bips/blob/e656aaba7c9838165a531de302e754f3c4307cac/bip-waystone.md#L65-L66"
  - pin: "PIN-EXT-ext-waystone-pr2-waystone"
    path: "bip-waystone.md"
    blob: "5a058c6f8b4cdf093ff60449e61e902018ba35cd"
    lines: "102-103"
    symbol: "Wallet guidance: only pre-activation funding is warned against"
    permalink: "https://github.com/BitcoinWaystone/bips/blob/e656aaba7c9838165a531de302e754f3c4307cac/bip-waystone.md#L102-L103"
  - pin: "PIN-EXT-ext-waystone-pr2-waystone"
    path: "bip-0141.mediawiki"
    blob: "442d9dd8bfc9816414ebc129dacd7e462f5d8c8a"
    lines: "84-109"
    symbol: "Witness program definition, native and P2SH trigger cases, versions 1 to 16 uninterpreted"
    permalink: "https://github.com/BitcoinWaystone/bips/blob/e656aaba7c9838165a531de302e754f3c4307cac/bip-0141.mediawiki#L84-L109"
  - pin: "PIN-EXT-ext-waystone-pr2-waystone"
    path: "bip-0341.mediawiki"
    blob: "0764e6cb762b6c17d3b3430af5532e0c63365993"
    lines: "58-59"
    symbol: "Taproot definition with the unencumbered-outputs sentence and P2SH-wrapping footnote"
    permalink: "https://github.com/BitcoinWaystone/bips/blob/e656aaba7c9838165a531de302e754f3c4307cac/bip-0341.mediawiki#L58-L59"
  - pin: "PIN-EXT-ext-waystone-pr2-waystone"
    path: "bip-0360.mediawiki"
    blob: "99bb61dd7a9f3e5b8e8b19343c9143e628ff2b40"
    lines: "221-223"
    symbol: "BIP 360 P2MR definition with the scoping sentence Waystone lacks"
    permalink: "https://github.com/BitcoinWaystone/bips/blob/e656aaba7c9838165a531de302e754f3c4307cac/bip-0360.mediawiki#L221-L223"
  - pin: "PIN-EXT-ext-waystone-pr1-wayscript"
    path: "bip-wayscript.md"
    blob: "bbe36819e707c2c717e83e26086d982b05427224"
    lines: "239-241"
    symbol: "Annex defined only for inputs that spend a P2MR output; footnote L609-613 identifies P2MR inputs by spent scriptPubKey"
    permalink: "https://github.com/BitcoinWaystone/bips/blob/411ae09456b249a0410ce0a06d2600cd4137f228/bip-wayscript.md#L239-L241"
evidence_receipts:
  - claim: "bip-waystone.md defines P2MR as a native segwit output and takes r from the scriptPubKey; the file has no P2SH, redeemScript or wrapping text and warns only against pre-activation funding."
    pin_index: 0
    method: "source"
    result: "supports"
    limitations: "Static reading of the pinned blob; the whole-file keyword search covers p2sh, redeem, wrap, unencumbered, 160, 80-bit and collision only."
  - claim: "BIP 141 treats a redeemScript of the P2MR shape as a P2SH witness program and leaves version bytes 1 to 16 uninterpreted, so the witness is never checked."
    pin_index: 2
    method: "source"
    result: "supports"
    limitations: "Text trace only; no node or sandbox was run (read-only task)."
  - claim: "BIP 341 line 59 and BIP 360 line 221 both scope their rules with an explicit sentence that Waystone lacks."
    pin_index: 3
    method: "source"
    result: "supports"
    limitations: "BIP 360 is cited from the copy pinned in the same repository and commit (pin index 4); its license is BSD-3-Clause, so it is paraphrased, not quoted at length."
links:
  - type: "about"
    target: "SPC-waystone-pr2-p2mr-consensus"
  - type: "about"
    target: "SPC-waystone-pr2-tree-construction"
  - type: "cites"
    target: "FND-187402"
    note: "Same omission recorded for BIP 360; this finding covers the Waystone document that replaces BIP 360 and adds the wallet-guidance and Wayscript checks."
  - type: "cites"
    target: "GRV-001475"
    note: "Regtest null result confirming that P2SH-wrapped P2MR programs are spendable by anyone in a block; this finding adds the Waystone text omission."
follow_ups: []
---
## What the text says

bip-waystone.md lines 65-66 define a P2MR output as a native segwit output with version 2 and a 32-byte program taken from the scriptPubKey, and list its spending rules. The file never mentions P2SH or wrapping; its wallet guidance (lines 102-103) warns only about pre-activation funding. bip-0141.mediawiki lines 84-92 call a redeemScript of that shape a "P2SH witness program" and line 109 leaves it uninterpreted. bip-0341.mediawiki line 59 says P2SH-wrapped version 1 outputs "remain unencumbered", and bip-0360.mediawiki line 221 scopes its own rules the same way.

## The issue

This finding is about the Waystone BIP text, not SHRINCS itself. A wallet that wraps the 34-byte P2MR script in a BIP 16 P2SH output gets no P2MR protection: the output is not native, so Waystone's rules never run, and BIP 141 line 109 leaves it spendable by anyone who knows the redeemScript, before and after activation. Waystone does not state or warn about this.

## Does it matter

A node implementer whose verifier is shared by native and P2SH witness programs must infer the native-only scope from one word; a wallet author may believe every output carrying the script is protected after activation. BIP 341 and BIP 360 add an explicit sentence for this boundary.

## What would fix it

Add BIP 341's sentence beside the definition: the rules apply only when such an output is spent, and other outputs, including other-length and P2SH-wrapped version 2 outputs, remain unencumbered, with BIP 341's 160-bit rationale. Add a wallet-guidance warning that P2SH-wrapping a P2MR script leaves it permanently unencumbered.

## Words I introduce

- **unencumbered**: BIP 341's word (line 59) for an output whose witness is never checked; Waystone does not use it.
- **P2SH-wrapped**: BIP 341's phrase (line 59) for a witness program supplied as a BIP 16 redeemScript; BIP 141 line 92 calls this a "P2SH witness program". Waystone uses neither term.
- **other-length**: my shorthand for BIP 341's "outputs with lengths other than 32 bytes", here version 2 programs that are not 32 bytes long.
- **native-only scope**: my phrase for a rule that reaches native outputs and no others.

## Detailed verification

### Pinned sources

- `PIN-EXT-ext-waystone-pr2-waystone`: `BitcoinWaystone/bips`, branch `2026-12-bip-waystone`, commit `e656aaba7c9838165a531de302e754f3c4307cac`.
  - `bip-waystone.md` blob `5a058c6f8b4cdf093ff60449e61e902018ba35cd` (276 lines)
  - `bip-0141.mediawiki` blob `442d9dd8bfc9816414ebc129dacd7e462f5d8c8a` (333 lines)
  - `bip-0341.mediawiki` blob `0764e6cb762b6c17d3b3430af5532e0c63365993`
  - `bip-0360.mediawiki` blob `99bb61dd7a9f3e5b8e8b19343c9143e628ff2b40`
- `PIN-EXT-ext-waystone-pr1-wayscript`: same repository, branch `bip-wayscript`, commit `411ae09456b249a0410ce0a06d2600cd4137f228`, `bip-wayscript.md` blob `bbe36819e707c2c717e83e26086d982b05427224`.

All six blobs were downloaded with the control-room fetch tool, which verified each git blob hash against the pin file before saving. The pin files themselves were fetched the same way (blobs `d689f8252ab00b87b11ff2c017eab2e196aed8ef` and `723cd2df7385e67ce6818b50ecdc08e93b0eaf3f`).

### Source spans

1. `bip-waystone.md` L65: a P2MR output is a native segwit output (see BIP 141) with version number 2 and a 32-byte witness program; the following rules apply when it is spent. L66: r is the 32-byte array containing the witness program, the second push in the scriptPubKey. L46-47 repeats that Waystone introduces a new native segwit output type. L102-103 is the only funding warning: do not send funds to P2MR outputs before activation, because until then BIP 141 requires neither a Merkle proof nor a signature. A whole-file search for `p2sh`, `redeem`, `wrap`, `unencumbered`, `160`, `80-bit` and `collision` matches only L140, which is about leaf version 0xc0 in the Python docstring.
2. `bip-0341.mediawiki` L58-59: the Taproot definition is followed by the sentence that the rules only apply when such an output is being spent and that any other outputs, including version 1 outputs with lengths other than 32 bytes or P2SH-wrapped version 1 outputs, remain unencumbered. The L59 footnote explains that P2SH wrapping is not supported because a 160-bit hash gives only 80-bit collision security.
3. `bip-0360.mediawiki` L221 (the BIP that Waystone replaces, in the same repository and commit): the P2MR definition is followed by a sentence that its rules apply only when such an output is being spent and that other version 2 witness programs stay under existing BIP 141 rules with no additional spending conditions. Waystone, which lists BIP 360 under Replaces, has no such sentence.
4. `bip-0141.mediawiki` L84: a scriptPubKey or BIP 16 redeemScript that is a 1-byte push opcode from OP_0 to OP_16 followed by a direct push of 2 to 40 bytes is a witness program. L91-92: the two trigger cases, native witness program (scriptSig exactly empty) and P2SH witness program (scriptSig exactly a push of the redeemScript). L109: if the version byte is 1 to 16, no further interpretation of the witness program or witness stack happens and there is no size restriction for the witness stack; the footnote keeps only the rule that an all-zero program must fail.

### Trace: a P2SH-wrapped P2MR script

Construction. The P2MR script is `0x52 0x20 || r`, 34 bytes, exactly what `bip-waystone.md` L146 returns. The P2SH wrap puts it in a redeemScript: scriptPubKey `OP_HASH160 <0x14 h> OP_EQUAL` with h = HASH160 of the 34-byte script.

Spend. scriptSig is a single push of the 34-byte redeemScript, as `bip-0141.mediawiki` L92 requires; the witness is arbitrary, including empty.

1. BIP 16 evaluation succeeds: the scriptSig is exactly the redeemScript push, the hash equals h, and the redeemScript as a script pushes the number 2 and then r, leaving a non-zero top element unless r is all zeros.
2. Witness validation is triggered: the redeemScript is a version byte (OP_2) followed by a direct 32-byte push, so it is a witness program under L84 and a P2SH witness program under L92.
3. Rule selection. Version 0 rules (L94-107) need version 0. Taproot needs version 1 (`bip-0341.mediawiki` L58). Waystone needs a native output whose scriptPubKey carries the program (`bip-waystone.md` L65-66); this output's scriptPubKey is the P2SH hash script. No document interprets the witness.
4. `bip-0141.mediawiki` L109 applies: no further interpretation. The input is valid with any witness.

Result. Before and after activation alike, the output is spendable by anyone who can produce the redeemScript, that is, anyone who knows r. No Merkle proof and no signature is ever checked. The question's answer is no: P2MR rules never protect a P2SH-wrapped P2MR script.

### Competing reading and distinguishing example

Reading A, the literal one adopted above: only native version 2 32-byte outputs are P2MR outputs. Reading B: any version 2 32-byte witness program, native or P2SH-wrapped, follows the P2MR rules, as version 0 programs do (`bip-0141.mediawiki` L132 applies its sigop rule to both native and P2SH witness programs). Distinguishing example: the spend above with an empty witness is valid under A and fails under B, because `bip-waystone.md` L68 fails a witness stack with fewer than two elements. The text admits only A: native segwit output and second push in the scriptPubKey exclude a redeemScript. The gap is that A must be inferred from those two phrases; `bip-0341.mediawiki` L59 and `bip-0360.mediawiki` L221 state it in a dedicated sentence and `bip-waystone.md` has none.

### Cross-check with Wayscript

`bip-wayscript.md` L239-241 defines an annex only for an input that spends a P2MR output, and the footnote at L609-613 says P2MR inputs are identified by their spent scriptPubKeys, with Waystone separating the annex before it reads the leaf version. A P2SH-wrapped input's spent scriptPubKey is the P2SH hash script, so Wayscript does not count it as a P2MR input; and since no script runs for it, no Wayscript signature message is ever built for it. Wayscript and Waystone therefore agree that P2SH-wrapped version 2 programs lie outside P2MR. The two documents are consistent with each other and with reading A.

### Counter-checks

- The words native segwit output, together with the BIP 141 reference, let a careful reader derive the boundary, and BIP 141 L109 supplies the behaviour. No consensus disagreement between careful implementations is claimed. This is why the type is docs and the severity is informational.
- The P2SH-wrapped case is not a plausible accidental wallet path: no standard address type (BIP 350 Bech32m encodes native witness programs) or established wallet convention wraps version 1 or 2 witness programs in P2SH, and `bip-waystone.md` L171 relies on BIP 350 for sending. The finding does not claim a misuse hazard with a realistic path; it claims a missing boundary sentence and a missing warning in a section that already warns about the analogous pre-activation case, which is the shorter-lived one.
- Only an all-zero r would make the P2SH-wrapped program fail (`bip-0141.mediawiki` L109 footnote); r is a SHA-256-derived Merkle root, so this is negligible.
- The critical severity guessed in the task is not supported: the behaviour is BIP 141's defined treatment of witness versions without rules, the same choice Taproot made and documented at `bip-0341.mediawiki` L59.

### Prior work and search

`FND-187402` (informational) records the same omission in `bip-0360.mediawiki` of `bitcoin-hashstone/bips` at commit `621d3bb8e3ccf8643a1313177a997361cb538d52`. This finding differs in three ways: the target is `bip-waystone.md`, a different document in a different repository, pinned 2026-12-30; the BIP 360 copy in that repository now carries the scoping sentence at L221 while Waystone, which replaces BIP 360, does not; and it adds the wallet-guidance check and the Wayscript identification cross-check. `FND-030875` and `FND-286646` concern reference-implementation test coverage for P2SH-wrapped version 2, not the BIP text. `GRV-001475` (null result on regtest at `PIN-R1-net-node`) already observed that a P2SH-wrapped P2MR program and non-32-byte version 2 programs can be spent by anyone in a block; that corroborates reading A at the node level but says nothing about the Waystone text, which this finding adds. `GRV-013874` is a null result on PSBT finalizers and signers for P2SH-wrapped P2MR inputs.

Search: `findings/` and `graveyard/` on `refs/remotes/upstream/main` (head `b9adde2555c414b325d41456268f6a8288cdb4d6`, 2026-12-27) for `bip-waystone`, `SPC-waystone-pr2`, `PIN-EXT-ext-waystone-pr2`, P2SH-wrapped witness v2, P2SH-wrapped P2MR, nested P2MR, P2SH-P2MR, redeemScript = 0x52 and 0x52 0x20 || r, and the wave-2 dedup index for waystone, returned no record naming the Waystone document; the index has no Waystone entry. Caveat: the local `upstream/main` predates the 2026-12-30 pin, so records filed between 2026-12-27 and 2026-12-31 could not be checked offline, and no open pull request or review was read.

Independent verification (`opencode` / `glm-5.3`, role `independent-verifier`) re-checked all cited blobs, lines, and deduplication checks before submission.
