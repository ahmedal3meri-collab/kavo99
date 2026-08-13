# KAVO — MOTION SPECIFICATION

Tokens: `E-MASS cubic-bezier(.65,0,.35,1)` · `E-REVEAL cubic-bezier(.16,1,.30,1)` · `E-FUNC cubic-bezier(.4,0,.2,1)` · `E-LINEAR` (progress arcs only).
Tiers: FULL / LITE / STATIC. All tiers carry identical content and commerce.

| # | Transition | Trigger | Duration | Easing | Start → End | Interruptible | Reduced motion | LITE / STATIC |
|---|---|---|---|---|---|---|---|---|
| M01 | Entry resolve | first paint | 1200ms | E-REVEAL | KAVO opacity 0,+8px → 1,0 | after 400ms | cut | opacity only / cut |
| M02 | Sealed settle | M01 done | 600ms | E-REVEAL | metadata 0→1, 60ms stagger | yes | cut | cut |
| M03 | Release confirmed | server `state=OPEN` | 900ms | E-MASS | SEALED→OPEN, countdown collapses | no | cut | cut |
| M04 | **Seal 0→100%** | hold on K. | gesture, 1400ms at full hold | E-LINEAR arc / E-MASS leaves | aperture 0→100%, leaves ∓50% | **yes — release pauses and holds, never snaps back** | 3 cuts CLOSED→HAIRLINE→OPEN | clip only / 3 cuts |
| M05 | Seal pause | finger lifts | 200ms | E-FUNC | holds at value, label swaps | yes, resumes from held value | label swap | same |
| M06 | Seal complete | 100% | 400ms | E-MASS | plate 1→0, aperture full bleed | no | cut | cut |
| M07 | Threshold push | M06 done | 1400ms | E-MASS | camera push, garment exposure constant | no | cut | scale / cut |
| M08 | Next/prev piece | swipe ↑↓ or arrows | 700ms | E-MASS | panel ±100%Y, identifiers cross-fade | yes, re-targets | cut | translate / cut |
| M09 | Open piece | drag seam or button | gesture / 800ms | E-MASS | seam opens to record | yes | cut | cut |
| M10 | Record change | tap cell / swipe | 320ms | E-REVEAL | direct image replacement. No zoom, no pan | yes | instant | instant |
| M11 | **Commerce boundary** | SELECT SIZE | 500ms | E-FUNC | ground Jet→Paper, sound fades 400ms and does not return | no | cut | cut |
| M12 | Size selection | tap row | 140ms | E-FUNC | border Stone 1px → Jet 1.4px | yes | instant | instant |
| M13 | Add to bag | tap | 180ms + network | E-FUNC | label → loading marks → result. No cart fly | no during call | instant | instant |
| M14 | Added entry | M13 resolves | 220ms | E-FUNC | confirmation block 0→1 only | yes | cut | cut |
| M15 | Checkout handoff | tap | 0ms | — | navigate to Shopify checkout URL | — | same | same |
| M16 | INDEX open/close | tap / Esc | 260ms | E-FUNC | panel translateY 100%→0 | yes | cut | cut |
| M17 | Error / offline | failed request | 0ms | — | all architectural motion halts, message in place | overrides everything | same | same |
| M18 | Returning visitor | drop already opened | 400ms | E-REVEAL | straight to CONTINUE DROP, M03–M07 never replay | yes | cut | cut |
| M19 | Language switch | tap | 300ms | E-FUNC | cross-fade to RTL composition. **Garment photography never mirrors** | no | cut | cut |

Global: nothing exceeds 1800ms. Sound is opt-in, never autoplays, terminates permanently at M11.
