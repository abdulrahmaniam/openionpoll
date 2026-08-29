OpinionPoll.pk — Marketing Website Implementation Plan

Purpose: This README is the source-of-truth implementation brief for building the public-facing OpinionPoll website.

Important: Work through this document phase by phase, in order. Do not skip ahead. Each phase has a clear completion gate. The existing dashboard application remains a separate product and must not be unnecessarily refactored.

0. Product Identity

Canonical brand

Use exactly:

Brand: OpinionPoll

Primary domain: https://opinionpoll.pk

Application: https://app.opinionpoll.pk

Do not use OpenionPoll, Openion Poll, or inconsistent casing anywhere in new public-facing work.

Product category

OpinionPoll is a survey/poll SaaS platform for organizations that need to:

Create surveys efficiently.

Fully customize the survey experience.

Collect responses.

Analyze those responses intelligently with AI-assisted tools.

Brand personality

The website should feel:

intelligent

credible

modern

technical without being intimidating

calm and precise

privacy-conscious

premium enough for organizations

approachable enough for smaller teams

Avoid:

generic startup gradients everywhere

fake enterprise logos

fake testimonials

invented usage statistics

exaggerated claims

excessive glassmorphism

gimmicky AI imagery

stock-photo-heavy layouts

“government portal” visual language

visual clutter

1. Core Objective

Build a fast, polished, accessible static marketing website for OpinionPoll.

The website must make a first-time visitor understand within seconds:

What OpinionPoll is, who it is for, and why it is useful.

The primary conversion path is:

opinionpoll.pk → product understanding → trust → CTA → app.opinionpoll.pk

The website is not the dashboard.

Do not recreate dashboard functionality on the marketing site.

2. Non-Negotiable Rules

2.1 Truthfulness

Never invent:

customer names

customer logos

testimonials

survey counts

organization counts

response counts

uptime percentages

security certifications

regulatory certifications

partnerships

awards

case studies

When real proof is unavailable, use a capability statement instead.

For example:

Do not write:

Trusted by 500+ organizations.

Write something factual such as:

Built for teams that need better survey creation and response intelligence.

All placeholders must be visibly marked in development and must not accidentally ship as fabricated proof.

2.2 No fake UI claims

Do not present mock data as if it were live product data.

If a visual is a conceptual product illustration, label its role through context or design treatment rather than implying it is a real live dashboard metric.

2.3 Accessibility

Target WCAG 2.2 AA-level implementation quality.

Must include:

keyboard navigation

visible focus states

semantic landmarks

labels for all form controls

accessible icon-only buttons

sufficient color contrast

reduced-motion support

logical heading hierarchy

skip link

meaningful link text

no interaction that depends only on hover

2.4 Performance

Prefer:

semantic HTML

CSS

vanilla JavaScript

inline SVG for simple illustrations/icons

deferred scripts

lazy loading below-the-fold media

minimal dependencies

no unnecessary animation libraries

no framework solely for the landing page

3. Repository Structure

Create a standalone repository:

opinionpoll-website/
├── README.md
├── index.html
├── about.html
├── features.html
├── pricing.html
├── contact.html
├── waitlist.html
├── 404.html
│
├── css/
│   ├── variables.css
│   ├── base.css
│   ├── components.css
│   ├── sections.css
│   └── utilities.css
│
├── js/
│   ├── main.js
│   ├── animations.js
│   ├── waitlist.js
│   └── contact.js
│
├── assets/
│   ├── images/
│   │   ├── logo.svg
│   │   ├── logo-white.svg
│   │   ├── og-image.png
│   │   ├── hero-illustration.svg
│   │   └── features/
│   └── icons/
│       └── favicon.svg
│
├── robots.txt
└── sitemap.xml

If a production optimization process is later added, keep the source files readable and maintainable.

4. Phase 1 — Establish the Design System

Goal

Create the visual foundation before building pages.

Brand colors

Start from the existing OpinionPoll visual language:

:root {
  --brand-primary: #66FCF1;
  --brand-secondary: #45A29E;
  --brand-accent: #C5C6C7;

  --surface-bg: #E8EEF2;
  --surface-card: #FFFFFF;
  --surface-text: #0B0C10;
  --surface-muted: #475569;
  --surface-border: #C5C6C7;

  --surface-bg-dark: #0B0C10;
  --surface-card-dark: #1F2833;
  --surface-text-dark: #FFFFFF;
  --surface-muted-dark: #94A3B8;
  --surface-border-dark: #45A29E;
}

Treat these as a starting point, not permission to use neon cyan indiscriminately.

The primary color should act as an accent, not flood the entire page.

Motion tokens

--ease-out: cubic-bezier(0.16, 1, 0.3, 1);
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);

--duration-press: 160ms;
--duration-ui: 250ms;
--duration-reveal: 500ms;

Typography

Use a clean contemporary sans-serif.

Preferred:

Inter for primary UI/body text

JetBrains Mono only for technical micro-details, labels, or data-style accents

Suggested scale:

Display:    56px / 700 / 1.1
H1:         40px / 700 / 1.2
H2:         32px / 700 / 1.25
H3:         24px / 600 / 1.3
Body Large: 18px / 400 / 1.6
Body:       16px / 400 / 1.6
Small:      14px / 400 / 1.5
Micro:      12px / 500 / 1.4

Make the scale responsive.

Shape language

Use:

rounded controls

medium-radius cards

generous spacing

clean geometric layouts

restrained borders

subtle shadows

Avoid making every element a pill.

5. Phase 2 — Logo and Brand Asset System

Logo requirements

Create/maintain an icon-first OpinionPoll symbol.

The icon should conceptually communicate some combination of:

opinions

multiple voices

polling

aggregation

insight

participation

Avoid literal cliché imagery such as:

clipboard + checkmark

generic bar chart

generic speech bubble

generic form icon

The symbol must work:

alone

as a favicon

at 24–32px

inside the navbar

on dark backgrounds

on light backgrounds

Required assets:

assets/images/logo.svg
assets/images/logo-white.svg
assets/icons/favicon.svg

The wordmark should be clean and secondary to the icon.

6. Phase 3 — Global Site Shell

Build the shared shell before full page content.

Navbar

Desktop:

logo

Home

Features

Pricing

About

CTA

theme toggle

Mobile:

logo

menu button

accessible mobile navigation

CTA should point to:

https://app.opinionpoll.pk

Do not create a fake local dashboard route.

Navbar style

Use a floating/pill-like navigation treatment where appropriate, but keep readability more important than decoration.

Suggested:

semi-transparent surface

backdrop blur

subtle border

restrained shadow

sticky positioning

Footer

Include:

logo

primary navigation

product links

contact

legal links

social links only where real accounts exist

copyright

Do not invent social handles.

7. Phase 4 — Homepage

File:

index.html

Homepage purpose

The homepage should answer:

What is OpinionPoll?

Why should I care?

How does it work?

What can it do?

Why should I trust it?

What do I do next?

Section order

7.1 Hero

Primary message should focus on the outcome, not just branding.

Recommended positioning:

Build better surveys. Understand the responses.

Supporting copy should explain the platform in one or two concise sentences.

Primary CTA:

Get Started

Destination:

https://app.opinionpoll.pk

Secondary CTA:

Explore Features

Destination:

features.html

Hero visual:

product-oriented

abstract or conceptual UI

no fake metrics

no fake customer data

Use the visual hierarchy:

Create → Customize → Understand

7.2 Trust / credibility section

Do not claim Fortune 500 adoption unless actual customers support that claim.

Instead, use a factual credibility statement such as:

Built for organizations that need better survey creation and response intelligence.

Optionally show capability chips:

AI-assisted creation

Advanced customization

Response intelligence

Privacy-conscious architecture

7.3 How It Works

Three steps:

1. Create

Describe the survey or start from scratch.

2. Customize

Control branding, questions, logic, and collection behavior.

3. Understand

Analyze responses and extract useful patterns.

Each step should have a simple visual.

7.4 Core Features

Use six major feature cards.

Suggested set:

AI-assisted survey creation

Custom branding

Flexible question types

Logic and branching

Response controls

AI-assisted analysis

Each card gets:

icon

concise heading

1–2 sentence description

optional link to feature detail

Do not overload cards with paragraphs.

7.5 AI Section

This should be one of the strongest sections.

Demonstrate the conceptual flow:

Describe what you need
        ↓
AI helps structure the survey
        ↓
Publish
        ↓
Collect responses
        ↓
AI helps analyze patterns

Use a visual that feels like the actual product language.

Do not imply that AI can perform capabilities that the product does not currently implement.

7.6 Customization Showcase

Communicate:

Your surveys. Your brand.

Show conceptual examples of:

colors

logo

question styles

response controls

layout

Keep this section visually interactive-looking without requiring a heavy interactive library.

7.7 Real Proof Only

If verified testimonials exist, show them.

Otherwise:

Do not create testimonials.

Use a section such as:

Designed for teams that care about the quality of the questions — and the quality of the answers.

This section can highlight product principles instead of invented social proof.

7.8 Stats

Only show stats that actually exist.

Until verified product data exists, either:

omit this section entirely, or

use non-numeric product facts that can be substantiated.

Never ship placeholder statistics.

7.9 Final CTA

Use a strong close:

Ready to build better surveys?

Primary CTA:

Get Started

Optional secondary CTA:

Join the Waitlist

8. Phase 5 — Features Page

File:

features.html

Structure

Hero:

Powerful tools for modern surveys.

Then detailed feature sections:

Custom Branding

colors

logo

visual themes

custom domains if actually supported

Question Types

short text

paragraph

multiple choice

checkboxes

dropdown

rating

NPS if actually supported

Logic & Branching

conditional logic

skip logic

randomization only if actually supported

Response Collection

anonymous responses

email collection

verified email

one-response limits

only describe supported modes

AI Creation

Explain the natural-language workflow.

AI Analysis

Explain:

sentiment

categorization

trends

summaries

Only claim what is actually implemented.

Integrations

Show:

API

webhooks

embeds

Only if genuinely available.

Security / Privacy

Describe actual architecture and safeguards.

Do not claim SOC 2, GDPR certification, ISO certification, etc. unless officially achieved.

9. Phase 6 — Pricing Page

File:

pricing.html

Principle

Pricing must reflect the actual product.

Do not invent pricing simply to fill the page.

Possible initial structure:

Free / Starter
Business
Enterprise

Enterprise can be:

Contact us

Only display:

actual limits

actual response quotas

actual AI access

actual branding rules

actual support level

Do not write “Start Free Trial” unless a real free trial exists.

Do not add fake urgency.

Include a concise FAQ section covering:

responses

billing

plan changes

AI usage

branding

support

data/privacy

10. Phase 7 — About Page

File:

about.html

Position OpinionPoll around its mission.

Potential structure:

Mission

Make survey creation and survey intelligence more useful, accessible, and controllable.

Why OpinionPoll Exists

Explain the actual origin story.

Do not fabricate a founder story.

Values

Suggested:

Privacy-conscious

Customization

Intelligence

Reliability

Team

Only show real people.

If the team section is not ready, use a simple:

We're building the team behind OpinionPoll.

Do not create fake avatars/names.

11. Phase 8 — Contact Page

File:

contact.html

Fields:

Name

Email

Company

Subject

Message

Subject options:

General

Enterprise

Partnership

Support

Requirements:

client-side validation

accessible errors

loading state

success state

failure state

no secrets in browser code

12. Phase 9 — Waitlist Page

File:

waitlist.html

Purpose:

capture early-access interest.

Fields:

Email

Company (optional)

Role (optional)

Explain why someone should join.

Do not fabricate a waitlist count.

If a live count is eventually added, it must come from real data and must not expose private submissions.

13. Phase 10 — Supabase Integration

Use the same Supabase project as the dashboard only where appropriate.

New tables

CREATE TABLE IF NOT EXISTS public.waitlist_signups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  company TEXT,
  role TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.contact_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  company TEXT,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

RLS

Enable RLS.

Public browser access should be restricted to the minimum operation necessary.

Anonymous visitors should only be able to submit valid new records.

No anonymous:

SELECT

UPDATE

DELETE

Do not expose service-role credentials.

Validation

Validate on both:

client

server/database policy boundary where practical

Reject:

malformed email

empty required values

unbounded message length

obviously abusive oversized input

Consider rate limiting / abuse protection before production launch.

14. Phase 11 — JavaScript Architecture

main.js

Responsible for:

mobile navigation

theme switching

localStorage preference

system theme detection

shared UI behavior

smooth scrolling where appropriate

animations.js

Responsible for:

IntersectionObserver

scroll reveal

staggered sections

Avoid continuous expensive JavaScript animation.

Accessibility rule

Respect:

@media (prefers-reduced-motion: reduce)

When reduced motion is enabled:

disable decorative movement

remove unnecessary transitions

avoid parallax

keep all content immediately accessible

15. Phase 12 — Dark Mode

Support:

light mode

dark mode

system preference

Store explicit user preference in localStorage.

Do not force dark mode because it “looks cooler.”

The two themes must preserve:

contrast

hierarchy

readability

CTA visibility

form usability

Use subtle atmospheric gradients if desired, but avoid making the page visually noisy.

16. Phase 13 — SEO

Every page must include:

unique <title>

unique meta description

canonical URL

Open Graph title

Open Graph description

Open Graph image

Open Graph URL

Twitter/X card metadata

semantic HTML

Use:

title format:
Page Title | OpinionPoll

Create:

robots.txt
sitemap.xml

Homepage structured data:

Organization

WebSite

Only add structured-data fields that are truthful.

Do not invent:

aggregate ratings

reviews

organization counts

awards

17. Phase 14 — Technical Accessibility & UX Audit

Before launch, verify:

Keyboard

every interactive element is reachable

focus order is logical

mobile menu is keyboard usable

dialog/menu state is announced appropriately

Forms

every input has a label

errors are tied to fields

error messages are readable

submit buttons indicate loading state

Contrast

Verify:

body text

muted text

buttons

borders where needed

focus indicators

against WCAG AA targets.

Responsive

Test at minimum:

small mobile

large mobile

tablet

laptop

large desktop

Do not merely scale desktop downward. Recompose layouts where necessary.

18. Phase 15 — Cross-Domain Integration

Links from the marketing site to the application:

https://app.opinionpoll.pk

The marketing site should link to the dashboard for:

Get Started

Sign In

The dashboard should point back to:

https://opinionpoll.pk

Only make the minimal cross-domain URL changes required in the dashboard repository.

Do not introduce architectural changes into the dashboard as part of the marketing-site work.

19. Phase 16 — 404 Page

File:

404.html

The 404 page should remain visually consistent with the brand.

Include:

clear error message

home CTA

optional feature link

same navigation/footer treatment

Avoid making the 404 page a joke or unrelated creative experiment.

20. Phase 17 — Final Visual QA

Before declaring the project finished, inspect the site as a user.

Ask:

First 5 seconds

Can I tell what OpinionPoll does?

First 15 seconds

Can I understand why it is useful?

First 30 seconds

Can I see what makes it different?

Conversion

Can I find the CTA immediately?

Trust

Does anything look exaggerated or fabricated?

Brand

Does the site feel like one coherent product?

Mobile

Does it still feel premium and intentional?

Accessibility

Can a keyboard-only user complete every important action?

Performance

Does the hero appear quickly on a normal connection?

21. Implementation Order

Do not build randomly.

Execute in this order:

PHASE 1
Design tokens + typography + spacing + global CSS

↓
PHASE 2
Logo + favicon + brand assets

↓
PHASE 3
Navbar + mobile navigation + footer + theme system

↓
PHASE 4
Homepage structure + hero + primary conversion flow

↓
PHASE 5
Homepage supporting sections + AI + customization + CTA

↓
PHASE 6
Features page

↓
PHASE 7
Pricing page

↓
PHASE 8
About page

↓
PHASE 9
Contact + waitlist

↓
PHASE 10
Supabase + RLS + validation

↓
PHASE 11
SEO + structured data + sitemap + robots

↓
PHASE 12
404 + error states

↓
PHASE 13
Responsive + accessibility audit

↓
PHASE 14
Performance + browser testing

↓
PHASE 15
Final content/truthfulness audit

22. Phase Completion Rule

At the end of every phase:

Run the relevant checks.

Fix issues found.

Confirm the phase is complete.

Only then continue to the next phase.

Do not leave known errors for “the final cleanup.”

23. Final Pre-Launch Checklist

Brand

Brand is consistently OpinionPoll

Domain is consistently opinionpoll.pk

App URL is consistently app.opinionpoll.pk

Logo works at small sizes

Favicon exists

Light/dark logo variants work

Content

No fake statistics

No fake testimonials

No fake customer logos

No unsupported certifications

No unsupported product claims

All placeholder content removed

UX

Hero explains the product

Primary CTA is obvious

Navigation works on mobile

Forms have clear states

404 works

External application links work

Accessibility

Keyboard navigation works

Focus indicators are visible

Forms are labeled

Color contrast is acceptable

Reduced motion works

Heading hierarchy is logical

SEO

Every page has unique title

Every page has unique description

Canonicals exist

OG tags exist

Sitemap exists

Robots exists

Structured data is truthful

Performance

Images optimized

SVGs used where appropriate

Scripts deferred

Below-fold images lazy-load

No unnecessary libraries

Animations are lightweight

Mobile page feels fast

Security / Data

No service-role key in client code

RLS enabled

Anonymous users cannot read submissions

Form input is validated

Abuse/rate limiting considered before public launch

24. Definition of Done

The project is complete only when:

The entire marketing site is functional.

The visual system is consistent across all pages.

The homepage clearly communicates the product.

Every important CTA routes correctly.

Forms work against Supabase with safe permissions.

No fabricated proof remains.

SEO files are complete.

Accessibility requirements have been checked.

Mobile and desktop layouts have been tested.

The site can be deployed as a standalone static site.

Dashboard functionality remains intact.

All known console errors and broken links are resolved.

25. Agent Operating Instruction

You are implementing this project from the README as the source of truth.

Work phase by phase and in order.

Do not skip phases.

Do not fabricate content, metrics, customer proof, certifications, testimonials, or capabilities.

When a product capability is uncertain, inspect the existing dashboard/application code before claiming it on the public website.

Reuse the existing product's visual language where appropriate, but improve the marketing presentation rather than blindly copying dashboard UI.

Keep the marketing site independent from the dashboard codebase.

Prefer semantic HTML, modern CSS, and small amounts of vanilla JavaScript.

Prioritize clarity, trust, accessibility, responsiveness, and performance over visual gimmicks.

At the end of each phase, test that phase before proceeding.

Never mark a phase complete while known errors remain.

Before launch, perform the complete truthfulness, accessibility, SEO, security, responsive, and performance audits defined above.

The final website should feel like a real, trustworthy SaaS brand — not a template, mockup, or invented enterprise company.