# kenta-meterbill-request — RETIRED 2026-05-22

This standalone operator UI was ported into the main Arcadia Dispatch app on
2026-05-22 and now lives at:

  https://arcadia-dispatch.vercel.app/operator

This Vercel project serves a permanent (308) redirect to that URL via
`vercel.json`. The static HTML/CSS/JS files in this repo are dormant — kept
for git-history reference and for the village.png + YatiSans-Variable.ttf
assets (which now live in arcadia-dispatch at
`frontend/src/modules/bill-register/assets/`).

## Why this exists

Original goal (April 2026): give operators a separate URL so they wouldn't
see the full dispatch UI (sales approvals, admin data, etc.). Solved by a
standalone Vercel project + a hand-built notebook UI.

What replaced it (May 2026): the attachable-modules system + capability-
gated routes inside dispatch. Operators visit dispatch.vercel.app/operator
and see only the bill-register surface (gated by `bills.submit`). The full
spec is at:

  https://github.com/paingzawhein/arcadia-ecosystem/blob/main/docs/superpowers/specs/2026-05-22-attachable-modules-design.md

## Eventual deletion

This repo + the kenta-meterbill-request Vercel project can be deleted once
all operators have been migrated to the new URL. The 308 redirect is
permanent — search engines and HTTP clients will cache it. There is no
expected breakage from the deletion beyond losing the redirect itself.
