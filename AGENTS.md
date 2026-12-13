<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# TROVELLA (Everyday Fine Jewellery) — Strict Project Rules

- **Preserve Core Store, Database & Payment APIs:** Never break or alter the API contracts or logic of `src/store/useStore.ts`, `src/lib/supabase.ts`, `src/app/api/orders/quote/route.ts`, `src/app/api/razorpay/route.ts`, `src/app/api/razorpay/verify/route.ts`, or `src/app/api/send-otp/route.ts`.
- **Luxury Responsive Aesthetic:** Design a luxury, high-trust fine jewellery aesthetic that feels ultra-smooth and comfortable on both mobile (`360px`–`430px`) and desktop (`1280px`–`1440px+`) with zero horizontal overflow.
- **Interaction & Functional Completeness:** Ensure minimum `44x44px` touch targets on mobile, smooth micro-interactions, clear loading/empty/error states, and real working functionality for every button, filter, currency switcher, cart drawer, and checkout modal.
- **Browser Verification Gate:** Always verify changes in the built-in browser at `http://localhost:3000` across both mobile and desktop viewports and fix any console or layout issues before finishing.
