# Five-Agent Agency Setup

The agency preset turns five existing office characters into a small production-agency team. It changes names and routing only; sprites, animations, status signals, and the rest of the office remain unchanged.

## Team

| Agency role ID | Display name | Office role | Primary responsibility |
|---|---|---|---|
| `chief-of-staff` | Chief of Staff | `pm` | Intake, priorities, delegation, synthesis |
| `business-development` | Business Development | `dev` | Leads, qualification, outreach, pitch angles |
| `research` | Research | `res` | Companies, contacts, markets, source verification |
| `creative-director` | Creative Director | `designer` | Concepts, treatments, scripts, decks, visual direction |
| `executive-producer` | Executive Producer | `ops` | Budgets, schedules, crew, vendors, logistics, delivery risk |

The complete responsibilities, handoff targets, and system prompts live in `src/config/agency.js`. They are configuration data: the office does not call an LLM or execute the prompts itself.

## Run locally

Node.js 22 or newer is required.

```bash
npm install
npm run dev -- --port 5174 --host 127.0.0.1
```

Open:

```text
http://localhost:5174/?preset=agency
```

The default URL still shows the original roster. You can combine the preset with panel mode:

```text
http://localhost:5174/?preset=agency&mode=panel
```

## Send real status

Use the full status format when sending agency role IDs. The transport converts them to their existing office characters before rendering.

```bash
curl -X POST http://localhost:5174/api/status \
  -H "Content-Type: application/json" \
  -d '{
    "type": "office-status",
    "source": "agency-orchestrator",
    "workflow": "Pitch Acme launch campaign",
    "agents": [
      {
        "role": "chief-of-staff",
        "task": "Triage brief and delegate work",
        "status": "working",
        "label": "Breaking down the brief"
      },
      {
        "role": "research",
        "task": "Research Acme audience and competitors",
        "status": "working",
        "label": "Verifying market sources"
      }
    ]
  }'
```

Supported statuses remain `idle`, `working`, `blocked`, `done`, `planning`, and `awaiting-approval`. Status updates must describe real work; the preset does not simulate activity.

The shorthand format (`{"pm":"working"}`) continues to use built-in office role IDs. Use the full format above for agency aliases.

## Route a brief

`routeAgencyTask(task, preferredRole?)` is a deterministic scaffold for an external orchestrator:

```js
import { routeAgencyTask } from './src/config/agency.js'

routeAgencyTask('Build a prospect list and outreach plan')
// { agencyRole: 'business-development', officeRole: 'dev' }

routeAgencyTask('General follow-up', 'executive-producer')
// { agencyRole: 'executive-producer', officeRole: 'ops' }
```

Routing rules:

- A valid explicit `preferredRole` wins.
- Otherwise keyword scoring selects the strongest specialist match.
- Ties are deterministic in team order.
- An unknown but valid text brief goes to Chief of Staff for triage.
- Invalid or empty inputs return `null`.

The router recommends ownership; it does not launch agents, call external services, persist a queue, or mark work complete.

## Customize names and colors

Existing overrides remain authoritative over the preset:

```text
http://localhost:5174/?preset=agency&agents=Tony:pm
```

```js
window.__office_config__ = {
  agents: {
    designer: { name: 'Studio Lead', color: '#E8688A' },
  },
}
```

Override precedence is: agency preset, then `window.__office_config__`, then the `?agents=` URL parameter.

## First-pass boundary

This setup intentionally stops at configuration, task recommendation, and visualization. CRM, Gmail, research providers, budgets, schedules, and autonomous execution should be added later as explicit integrations with their own authentication, permissions, and review gates.
