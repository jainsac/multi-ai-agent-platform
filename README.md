# Multi-AI Agent Platform (AI Project OS)

A project-centric workspace for coordinating specialist agents across model providers.

## Current MVP scope
- Project context and task submission UI.
- Specialist selection for planning, research, engineering and business analysis.
- Parallel specialist calls followed by independent critique and lead synthesis.
- Provider adapters for OpenAI, Anthropic, Gemini, Perplexity and xAI.
- Provider connection status endpoint.
- Server-side environment-variable configuration.

## Important integration boundaries
- Microsoft 365 Copilot is not a generic model API. It requires a separate Microsoft identity/Graph/Copilot integration and is not active in this MVP.
- Supabase persistence and binary Office artifact generation are not yet connected in this repository.
- No provider will run until its API key and model are configured in Vercel.
- Specialist routing is a first implementation; production hardening, retries, rate limits, auth, tenant isolation, observability and automated tests remain.

## Local setup
1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` and configure at least one provider key and model.
3. Run `npm run dev`.
4. Open the local app and submit a task.

Never expose provider secrets in client-side code. Configure them as server-side Vercel environment variables.
