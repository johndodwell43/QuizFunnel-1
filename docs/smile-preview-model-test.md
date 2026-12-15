# Smile preview: model choice

Runs through Vercel AI Gateway with the project's own OIDC token, so no new API key or account.

| Model | Why it's in the list |
| --- | --- |
| `google/gemini-3.1-flash-image` | **Default.** Edits a real photo while leaving everything else alone, holds identity well, and typically returns in ~6–12 s. |
| `google/gemini-2.5-flash-image` | Automatic fallback if the default errors or runs past 28 s. |
| `google/gemini-3-pro-image`, `openai/gpt-image-2`, `bfl/flux-kontext-pro` | Test only, on preview deployments. |

**Status: the side-by-side test has not been run yet.** The gateway refused this session's credential (401), so nothing was generated or billed from here. On a preview deployment `/api/smile` takes `{ "model": "<id>" }` to force one model (ignored in production). To finish the pick, run the same photo through each of the five models and score them on gap filled, shade match, untouched face, and seconds taken. Then put the winner first in `MODELS` in `api/smileCore.js`.

The test photo has to be an AI-generated face or John's own, never a customer's.
