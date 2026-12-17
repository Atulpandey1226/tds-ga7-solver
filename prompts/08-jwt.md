# Q8 Triage eight JWTs ({{EMAIL}})

**Answer:** `{{A8}}`

The solver generated your 8 tokens with GA7's own code, then verified each one independently: HS256 signature with your key, `alg`, `exp` required and in the future, `nbf`, `iss` and `aud`, at the fixed time 2026-12-15T10:00:00Z with zero tolerance. Both methods agree.

## Prompt to verify it yourself (any model)
> Here are 8 JWTs, an HS256 key, the issuer and the audience from my GA7 page [paste them]. For each token, decode the header and payload, verify the HS256 signature with the key, and report exactly one of: valid, expired, not_yet_valid, wrong_audience, wrong_issuer, bad_signature, alg_none, missing_exp. Use now = 1797328800 (2026-12-15T10:00:00Z), zero clock tolerance. Write and run code (Python PyJWT or Node crypto); don't guess.
