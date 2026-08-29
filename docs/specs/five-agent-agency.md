---
status: frozen
title: Five-Agent Agency Preset
created: 2026-08-29
last_updated: 2026-08-29
signal_tier: none
---

# Five-Agent Agency Preset

## Problem

Agent Virtual Office visualizes technical roles, but a small production agency needs a stable operating model for intake, opportunity development, research, creative work, and production delivery. The setup must reuse the existing characters and status transport without forking the visual engine or inventing activity.

## Design

- Add one data-only agency configuration containing five public role IDs, display names, responsibilities, handoff targets, office-role mappings, and complete system prompts.
- Add a deterministic keyword router that returns an agency role plus its existing office-role ID. Unknown work routes to Chief of Staff for triage; explicit agency role IDs always win.
- Make `?preset=agency` rename the five mapped characters at initialization while leaving every sprite, animation, status, and event path unchanged. Existing `window.__office_config__` and `?agents=` overrides keep higher precedence.
- Accept agency role IDs in external status payloads by translating them to the mapped built-in office roles before the existing collision-safe routing tiers run.

## Acceptance Criteria

- **AC-1:** Configuration defines Chief of Staff, Business Development, Research, Creative Director, and Executive Producer with stable IDs, prompts, responsibilities, handoffs, and unique built-in office-role mappings.
- **AC-2:** Agency routing handles explicit role IDs, representative agency tasks, deterministic tie-breaking, invalid inputs, and unknown-task fallback to Chief of Staff.
- **AC-3:** `?preset=agency` provides the five agency display names without changing the default roster; `window.__office_config__` and `?agents=` can still override preset names/colors.
- **AC-4:** External agents may send agency role IDs and are routed onto their mapped existing characters without duplicate character assignment.
- **AC-5:** A local setup guide documents installation, preset launch, status POST examples, role IDs, routing boundaries, and prompt reuse. README links to the guide.
- **AC-6:** Focused tests, full tests, and production build pass with no new dependencies.

## Non-Goals

- Executing LLM calls, managing credentials, or creating an autonomous orchestration backend.
- Replacing the existing eight-character roster, SVG artwork, animations, or event-honesty rules.
- Adding CRM, Gmail, budgeting, scheduling, or web-research integrations in this pass.
- Persisting queues or task state outside the existing status transport.

## Risks & Rollback

- Agency keyword overlap can select the wrong specialist; explicit role IDs and deterministic tests mitigate this.
- A preset could unexpectedly override custom names; precedence tests protect user overrides.
- Rollback is a single commit revert. The default path is unchanged when `preset` is absent.
