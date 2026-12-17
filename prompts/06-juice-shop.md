# Q6 Capture three Juice Shop flags ({{EMAIL}})

Your CTF key: `{{JS_KEY}}`. Your challenges: {{JS_CHALLENGES}}.

**Answer (paste all three lines):**
```
{{A6}}
```
Juice Shop 20.5.0 makes each flag as HMAC-SHA1(CTF key, challenge name) (`lib/utils.ts`, `ctfFlag`), and the GA7 question itself says a flag can be calculated from these two public values. Lab 1 (explaining the bug and fix) is marked separately, so learn the bugs anyway.
