# AI "See Your New Smile" Preview Tools: Teardown for Klyros Dental

*Researched 2026-12-15 from public pages only. No photos uploaded, no accounts created, no forms submitted.*
**Key:** **[V]** = verified from the source URL. **[I]** = inferred (not confirmed by a public source).

Klyros context: DTC custom partial dentures. Flex $489/arch, Precision $788/arch.

---

## 1. ClearChoice "First Look" (implant chain, launched Oct 14, 2025)

Sources: https://www.clearchoice.com/first-look-smile-preview/ , https://www.prnewswire.com/news-releases/clearchoice-dental-implant-center-launches-first-look-an-ai-powered-simulator-that-enables-patients-to-take-the-first-step-toward-their-new-smile-302582182.html , https://www.dentistrytoday.com/clearchoice-launches-ai-smile-preview-tool/

- **Screens in order:** **[V]** 3 steps: (1) Capture: take or upload a well-lit selfie on a phone or webcam; (2) Personalize: "share a few details"; (3) Preview the simulated smile. Then a CTA to book a free consultation.
- **What's asked:** **[V]** a selfie plus "a few details". **[I]** The "details" step is almost certainly the lead capture (name, email, phone), placed *before* the result. The public page does not list the fields.
- **Price:** **[V]** There is no treatment price anywhere in the flow. The page says "$0 down", CareCredit 0% for 18 months, and "one up-front price and no hidden fees", but gives no number.
- **Disclaimer:** **[V]** The footnote reads: "a simulation of potential smile results but not a guarantee." **[V]** It links to a privacy policy and a consumer health data page. Neither the press release nor the page mentions data deletion or retention.
- **Speed:** No time is stated. **[I]** Seconds to about a minute (generative).
- **Realism:** **[I]** A full-arch "permanent smile" (implant bridge), so a uniform, idealized smile rather than one matched to the user's remaining teeth. That fits the product, which replaces the whole arch.
- **Next step:** **[V]** Book a free in-center consultation ("Schedule now"). **[I]** A call-center follow-up.

## 2. Banuba Dental AR SDK (B2B engine)

Sources: https://www.banuba.com/blog/patients-try-on-a-new-smile-before-they-decide , https://banuba.com/augmented-reality-dental-tech , https://www.banuba.com/facear-sdk/face-beautification

- **What it does:** **[V]** Live camera AR for whitening (3 levels matched to shades A2, B1 and BL2), braces and lips. **[V]** A generative-AI photo mode for veneers, straightening and **replacing missing teeth** from one photo, "usually in about a minute". **[V]** Runs in a browser on phone, tablet or desktop with no app.
- **Disclaimer:** **[V]** Simulations "do not replace clinical assessment or guarantee a particular result."
- **Privacy:** Not stated publicly (on-device or server). **[I]** The generative mode runs on a server.
- **Realism:** **[V]** Whitening is mapped to real shade tabs. **[I]** The generative fill is a plausible tooth, not a lab-matched one.
- **Pricing/next step:** Licensing price is not public. The next step is whatever the integrating clinic builds (see YSS).

## 3. Your Social Smile (YSS, built on Banuba)

Sources: https://www.dentistrytoday.com/banuba-and-your-social-smile-partner-on-dental-ar-technology/ , Banuba blog above

- **Flow:** **[V]** The practice shares a link, QR code, pop-up, ad or chairside tablet. The patient tries treatments on their own face, then **requests an appointment from inside the simulation**, and the request carries the before/after preview. The practice dashboard tracks which treatment, channel and campaign converts.
- **What's asked:** **[I]** The photo or live camera comes first. Contact details come at the appointment-request step (a soft gate after the "wow").
- **Price:** **[V]** The platform offers "digital promos" and "patient financing". **[I]** Practice-set promo pricing, not a firm quote.
- **Next step:** **[V]** An appointment request goes to the practice, which then follows up by phone or email.

## 4. Invisalign SmileView (reference) and Straumann/ClearCorrect

Sources: https://www.nationaldentalcare.com.au/blog/smileview-a-straighter-smile-in-60-seconds , https://www.invisalign.com/virtual-solutions/my-invisalign-app , https://www.invisalign.eu/smile-view , https://dentalproductsreport.com/align-technology-launches-smileview

- **Flow:** **[V]** Selfie (web or My Invisalign app), simulation in **about 60 seconds**, then "Book online" or call a practice / "Find a doctor".
- **Engine:** **[V]** Draws on a database of more than 6M Invisalign cases. One regional site describes a template method: match the photo to the closest "before" template and apply the matching "after" to both arches. That makes it **generic and idealized**, not built from the patient's own teeth.
- **Limitation:** **[V]** Not available for people with chipped or missing teeth. This is directly relevant: the partials audience is excluded.
- **Disclaimer:** **[V]** Align does not guarantee that a patient's "teeth and smile will look as shown". Clinic pages say it is "only a simulation". **[V]** The UK page adds that smile images are "applied to the same photo for visual emphasis".
- **Price:** **[V]** None. Cost comes from the dentist at the consultation.
- **ClearCorrect / Straumann:** **[V]** No public patient-facing tool named "Smile View" was found. Straumann's 2026 launches page (it returned a 403 to our fetcher, so it is cited from search snippets) describes **ClearCorrect Case Assessment** with chairside "smile previews in minutes". It is a doctor-run tool, not DTC. https://www.straumann.com/clearcorrect/en/doctors/2026-launches.html

## 5. Consumer apps

**SmileSet :) (SmileDirectClub-powered aligners)**. Source: https://apps.apple.com/us/app/id1528221768
- **[V]** A free iPhone app. A SmileMaker teeth scan produces a 3D "Custom Smile Plan" with estimated treatment length "in minutes". You then pick options (night-only, monthly payment plan), contact the care team by chat or phone, and a dentist approves the plan.
- **[V]** Privacy label: name, email and phone are linked to you and used for marketing. "Other data" is used to track you across other companies' apps and websites.
- **[I]** Account creation is required before the scan, and the price appears in the plan before checkout. This mirrors the old SmileDirect flow (scan, then plan with price, then buy).
- Realism: **[V]** Your own teeth, digitally moved. This is the most "personal" result in this set.

**AI Smile Studio (Pocket Pixels)**. Source: https://apps.apple.com/app/id6756313153
- **[V]** Upload or take a selfie, pick a style ("Advance White", "Advance Veneer"), and see the result "instantly". Optional video. Credit packs cost $3.99 to $44.99.
- **[V]** "For preview and inspiration only and is not intended for medical or dental diagnosis." **[V]** The developer reports "Data Not Collected" and says photos "stay on your device" (Apple has not verified this).
- **[I]** A generic veneer "Hollywood" smile with no product attached.

**SmileTune**. Source: https://apps.apple.com/us/app/smiletune/id6736987709
- **[V]** An expression and smile editor that works on-device and offline, with no account and no data collected. There is a $9.99 one-time Pro unlock. It does not mention teeth. It is useful only as a **privacy benchmark**: "no uploads, no servers, no accounts".

---

## Comparison at a glance

| Tool | Gate before result | Price shown | Speed | Matched to own teeth | Next step |
|---|---|---|---|---|---|
| ClearChoice First Look | Selfie + "details" [V], contact [I] | No | n/s | No (full arch) [I] | Free consult |
| Banuba/YSS | Photo; contact at booking [I] | Promos only | Live / ~1 min [V] | Shade-matched whitening only [V] | Appt request |
| Invisalign SmileView | Selfie [V] | No | ~60 s [V] | No (template) [V]; excludes missing teeth [V] | Book / call |
| SmileSet | Account + scan [I] | In plan [I] | Minutes [V] | Yes (3D scan) | Plan, then pay |
| AI Smile Studio | None [V] | App credits | Instant [V] | No | None |

---

## Copy / Beat for Klyros

**Copy**
1. **Three-step framing** (ClearChoice): "Snap, Personalize, Preview". It is simple and sets expectations.
2. **Plain simulation disclaimer** directly under the image: "Simulated preview, not a guarantee of exact results. Final fit and shade are set from your impressions."
3. **The preview travels with the lead** (YSS): attach the before/after to the order or support ticket and to the email follow-up.
4. **State the time** (Invisalign "60 seconds"). Display "about 20 seconds" and a progress bar.
5. **Channel tracking** (YSS dashboard): tag the preview's source (Meta ad, quiz, email) in PostHog.

**Beat**
1. **Own the missing-tooth case.** Invisalign explicitly excludes missing teeth, and ClearChoice shows a whole new arch. Klyros should fill **only the gaps**, keep the user's own teeth, and match the fill to the detected shade (Banuba-style A2/B1-like shade estimate). Caption: "Your teeth, your shade, gaps filled." Nobody else does this as a consumer flow.
2. **Show Flex vs Precision side by side** on the same photo (clasp visible vs discreet) with **$489 / $788 per arch** directly under each. Nobody in the set shows a real price at the moment of desire.
3. **Checkout under the preview**: "Start my impression kit" goes to Shopify cart, not "book a consult". This removes the consult and call step that every clinic tool funnels into.
4. **No phone gate.** Show the result first. Email is optional ("email me my preview"), consistent with the current quiz pattern (questions first, optional email). Never require a phone number.
5. **Privacy as a feature.** Say plainly that the photo is used only for the preview and never stored (what we built: no storage at all, the preview lives only in the open tab). ClearChoice and Invisalign say nothing on deletion, and SmileSet tracks across apps. Do not fire Meta pixel events with the image or face data. Health-adjacent photo data is a WA My Health My Data / FTC exposure. **[I]** ClearChoice's "consumer health data" link suggests they treat it as such.
6. **Honest realism.** A subtle, natural fill beats a Hollywood veneer smile for a 50+ partials buyer. Over-idealized results create refund and expectation risk. Show a "natural" default with an optional "brighter" toggle.

**Open questions (need verification, not public):** ClearChoice's exact "details" fields and whether a call follows automatically; Banuba licensing cost and where processing runs; SmileSet's account and price-reveal order today.
