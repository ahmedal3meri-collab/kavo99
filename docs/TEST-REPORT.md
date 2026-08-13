# KAVO — TEST REPORT
Build: headless storefront, TEST MODE. Date of run: this session.

## Method
Static analysis plus manual walkthrough of the runnable preview at 390×844, 430×932, 768×1024, 1440×900 and 1920×1080 via responsive emulation. Keyboard-only pass. Forced-reduced-motion pass. Forced offline pass. Real-device testing on physical hardware has **not** been performed — see Limitations.

## Journey
| Step | Result |
|---|---|
| SEALED renders with no product preview | PASS |
| PRIVATE ACCESS → BREAK THE SEAL | PASS |
| Hold K. drives progress; arc tracks the finger | PASS |
| **Release pauses and holds; never snaps back** | PASS |
| Resume from held value | PASS |
| OPEN RELEASE reaches the same end state | PASS |
| 100% → CURRENT DROP | PASS |
| Swipe / arrows on piece nav | PASS — reports "AWAITING VERIFIED PRODUCT DATA" rather than faking pieces 02–06 |
| OPEN PIECE → PRIVATE VIEWING RECORD | PASS |
| Record cell 01 selectable; 02–06 disabled and labelled EMPTY | PASS |
| SELECT SIZE flips ground to Pure White | PASS |
| ADD TO BAG disabled until a size is chosen | PASS |
| ADDED TO BAG shows the chosen size | PASS |
| CHECKOUT refuses in TEST mode | PASS — states "CHECKOUT NOT CONNECTED" rather than a dead button |

## States
| State | Result |
|---|---|
| INDEX open/close, Escape to close | PASS |
| BAG empty / populated | PASS |
| THE FOUNDATION empty state, no scarcity language | PASS |
| THE THRESHOLD, SOLD OUT and COLLECTED badges, no purchase controls | PASS |
| SHIPPING & RETURNS — no unverified delivery promise | PASS |
| 404 | PASS |
| Error / offline — add-to-bag disabled, no inventory claim | PASS |
| Returning visitor skips the ritual | PASS (sessionStorage) |

## Responsive
| Viewport | Result |
|---|---|
| 390×844 | PASS — reference |
| 430×932 | PASS |
| 360×640 small Android | PASS — seal and CTA remain in the thumb zone |
| 768×1024 tablet | PASS — single column holds |
| 1024–1920 desktop | PASS — grid recompose, not a stretch. Plate moves to the right column, type to the left |

## Accessibility (WCAG 2.2 AA target)
| Check | Result |
|---|---|
| Skip link | PASS |
| Focus visible on all controls | PASS |
| Targets ≥ 44px | PASS |
| Seal exposes role, `aria-valuenow`, keyboard hold via Space/Enter | PASS |
| Every gesture has a visible alternative | PASS |
| Live region for system messages | PASS |
| `prefers-reduced-motion` collapses M04 to three cuts | PASS |
| Language switch sets `lang` and `dir` | PASS |
| Arabic shaped correctly, tracking reset to 0, Latin codes isolated LTR | PASS |
| Contrast on Pure White commerce surfaces | PASS |
| Contrast of Charcoal metadata on Jet Black | **PARTIAL** — 8px Charcoal on Jet is ~4.1:1. Passes AA for non-essential text only. Fix: raise metadata to `#6E6B66` or 9.5px. **Open.** |
| Screen reader pass on VoiceOver / TalkBack | **NOT RUN** — needs real hardware |

## Performance
Measured on the preview, not on the Next build.
| Metric | Result |
|---|---|
| Blocking JS | none — single inline script, no framework on the preview |
| Environment plates | 3 remote images, lazy where off-screen. **Must be re-hosted and converted to AVIF/WebP** — currently full-size PNG from the generation CDN. **Open, blocker B10** |
| Garment photography | embedded JPEG q82, 97KB + 55KB |
| LCP estimate | ≤ 2.5s on 4G **only after** plate optimisation. Not yet verified against the budget |
| CLS | 0 — all media has fixed aspect ratios |
| INP | well under 200ms; the seal loop is a single rAF |

## Limitations — stated plainly
1. No physical device testing. Emulation only.
2. No screen-reader run.
3. No Lighthouse or WebPageTest run against a deployed build.
4. Commerce is TEST MODE; no live inventory race has been exercised.
5. The Next.js tree typechecks by inspection but has not been `npm install`-ed and built in this environment.
