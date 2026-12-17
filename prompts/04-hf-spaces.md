# Q4 Static + Gradio Space on Hugging Face ({{EMAIL}})

Values: word `{{HF_WORD}}`, code `{{HF_CODE}}`, operation `{{HF_OP}}`. Files: `{{OUT}}/hf-site/` (static) and `{{OUT}}/hf-app/` (Gradio).

**Known problem (Dec 2026):** Hugging Face now needs a PRO plan ($9/month) for Gradio Spaces. Creating one on a free account fails with `402 Payment Required`. The static Space is still free and passes on its own, but Q4 needs both. Choices: ask the TDS team (staff may accept the static part, another host, or give the mark), or buy one month of PRO and cancel it.

## Prompt for your agent
> Install the Hugging Face CLI (`pip install -U huggingface_hub`) and log in with `hf auth login` (I'll paste a Write token; never print it). My HF username is <USERNAME>. Create public Space `<USERNAME>/{{HF_WORD}}-site` with `hf repos create <USERNAME>/{{HF_WORD}}-site --type space --space-sdk static --no-private --exist-ok` and upload `{{OUT}}/hf-site` with `hf upload <USERNAME>/{{HF_WORD}}-site {{OUT}}/hf-site . --repo-type space`. Then do the same for `<USERNAME>/{{HF_WORD}}-app` with `--space-sdk gradio` and folder `{{OUT}}/hf-app`. If the Gradio create fails with 402, stop and tell me. Otherwise wait until the Space is Running, then test the API: `curl -s -X POST https://<username-lowercase>-{{HF_WORD}}-app.hf.space/gradio_api/call/calc -H 'Content-Type: application/json' -d '{"data":["4,9,15,2"]}'` returns an event_id; `curl -s https://<...>.hf.space/gradio_api/call/calc/<event_id>` must contain `"code": "{{HF_CODE}}"` and `"{{HF_OP}}"` as a whole number. Check that `https://<username-lowercase>-{{HF_WORD}}-site.static.hf.space/` has the meta tag with `{{HF_CODE}}`.

Paste into Q4, one per line:
```
https://huggingface.co/spaces/<USERNAME>/{{HF_WORD}}-site
https://huggingface.co/spaces/<USERNAME>/{{HF_WORD}}-app
```
Open the Gradio Space in your browser until it says Running, then Check and Save.
