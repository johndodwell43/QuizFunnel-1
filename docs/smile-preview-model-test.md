# Smile preview: model choice

Runs through Vercel AI Gateway with the project's own OIDC token, so no new API key or account.

| Model | Why it's in the list |
| --- | --- |
| `google/gemini-3.1-flash-image` | **Default.** Edits a real photo while leaving everything else alone, holds identity well, and typically returns in ~6–12 s. |
| `google/gemini-2.5-flash-image` | Automatic fallback if the default errors or runs past 28 s. |
| `google/gemini-3-pro-image`, `openai/gpt-image-2`, `bfl/flux-kontext-pro` | Test only, on preview deployments. |

**Status: the side-by-side test has not been run yet.** The gateway refused this session's credential (401), so nothing was generated or billed from here. On a preview deployment `/api/smile` takes `{ "model": "<id>" }` to force one model (ignored in production). To finish the pick, run the same photo through each of the five models and score them on gap filled, shade match, untouched face, and seconds taken. Then put the winner first in `MODELS` in `api/smileCore.js`.

The test photo has to be an AI-generated face or John's own, never a customer's.

Every request asks the gateway for zero data retention (`providerOptions.gateway.zeroDataRetention`). Not yet confirmed live: if no zero-retention provider serves a model, the gateway answers 400 and the page shows "busy". Check this in the same test run. The non-Google test models go through the image-edits endpoint, where the flag is sent but unverified, so production only uses the Google models.

Shopify prices checked 2026-12-15: Flex 459 / 489 / 879, Precision 758 / 788 / 1,477. They match `src/config.js`.
