## Adaptive Brand Scene Director (FIBO Hackathon)

Goal → structured JSON shot recipes → deterministic renders with Bria FIBO. The UI lets you:
- Capture campaign goal, brand colors, tone, region, deliverables.
- Auto-plan a shot list with camera/FOV/lighting/palette/seed controls.
- View the exact JSON recipe per shot (diffable, deterministic).
- Render via FIBO API (or placeholders if keys are missing).

### Quick start
```bash
npm install
npm run dev
# open http://localhost:3000
```

### Environment
Create `.env.local` (values are examples):
```
FIBO_API_BASE=https://api.bria.ai/v1
FIBO_API_KEY=your_api_key_here
```
If these are omitted, the app returns placeholder images but still shows the JSON payload it would send.

### API surface
- `POST /api/plan` — build deterministic shot list from goal/brand inputs.
- `POST /api/render` — send shot recipes to FIBO (or fallback to placeholders).

### What to demo
- Enter a goal → plan → adjust FOV/lens/lighting/palette/seed → render.
- Show JSON boxes to highlight controllability.
- Export images + JSON by saving the page results (or hook up to storage if desired).

### Notes
- Remote images permitted in `next.config.ts` for placeholder and common inference hosts.
- UI is minimal on purpose: it surfaces parameters and JSON clearly for judges.
