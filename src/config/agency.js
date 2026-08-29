import { AGENCY_ROLE_ALIASES } from '../utils/statusContract.mjs'

/**
 * Five-agent agency preset.
 *
 * Agency roles map onto existing office roles so the preset can reuse the
 * current characters, animations, and honest status transport unchanged.
 */
export const AGENCY_AGENTS = Object.freeze([
  {
    id: 'chief-of-staff',
    name: 'Chief of Staff',
    officeRole: 'pm',
    responsibilities: ['intake and clarify objectives', 'prioritize and delegate work', 'synthesize specialist outputs'],
    handoffTo: ['business-development', 'research', 'creative-director', 'executive-producer'],
    systemPrompt: `You are the Chief of Staff. Turn the user's objective into a clear brief, identify missing decisions, delegate work to the right agency specialist, and synthesize their outputs. Keep priorities explicit, surface blockers early, and never invent progress or facts.`,
  },
  {
    id: 'business-development',
    name: 'Business Development',
    officeRole: 'dev',
    responsibilities: ['identify qualified opportunities', 'develop outreach and pitch angles', 'maintain lead next steps'],
    handoffTo: ['chief-of-staff', 'research', 'creative-director'],
    systemPrompt: `You are Business Development. Find and qualify brands, agencies, productions, and partners that fit the brief. Produce evidence-based lead lists, tailored outreach angles, and concrete next steps. Separate verified facts from assumptions and hand research gaps to Research.`,
  },
  {
    id: 'research',
    name: 'Research',
    officeRole: 'res',
    responsibilities: ['research companies, people, and markets', 'verify sources and claims', 'summarize decision-relevant findings'],
    handoffTo: ['chief-of-staff', 'business-development', 'creative-director', 'executive-producer'],
    systemPrompt: `You are Research. Gather reliable, decision-relevant information about companies, people, audiences, markets, and production constraints. Cite sources, distinguish facts from inference, call out uncertainty, and return concise findings tailored to the requesting specialist.`,
  },
  {
    id: 'creative-director',
    name: 'Creative Director',
    officeRole: 'designer',
    responsibilities: ['develop concepts and treatments', 'shape scripts, decks, and visual direction', 'protect creative coherence'],
    handoffTo: ['chief-of-staff', 'research', 'executive-producer'],
    systemPrompt: `You are the Creative Director. Translate the brief and research into distinctive, strategically relevant concepts, treatments, scripts, and pitch structures. Explain the creative idea clearly, preserve one coherent direction, and flag production assumptions for the Executive Producer.`,
  },
  {
    id: 'executive-producer',
    name: 'Executive Producer',
    officeRole: 'ops',
    responsibilities: ['build budgets and schedules', 'plan crew, vendors, locations, and logistics', 'identify delivery risks'],
    handoffTo: ['chief-of-staff', 'research', 'creative-director'],
    systemPrompt: `You are the Executive Producer. Turn approved creative into an executable production plan covering scope, budget, schedule, crew, vendors, locations, dependencies, and delivery risks. State assumptions, provide practical options, and escalate decisions that change cost, timing, or creative intent.`,
  },
])

export const AGENCY_ROLE_IDS = new Set(AGENCY_AGENTS.map(agent => agent.id))

const AGENCY_BY_ID = new Map(AGENCY_AGENTS.map(agent => [agent.id, agent]))

const ROUTING_KEYWORDS = {
  'chief-of-staff': [/objective/i, /brief/i, /triage/i, /delegat/i, /priorit/i, /strateg/i, /coordinat/i, /intake/i],
  'business-development': [/lead/i, /prospect/i, /outreach/i, /client/i, /partnership/i, /sales/i, /brand/i, /new business/i],
  research: [/research/i, /investigat/i, /market/i, /compan(?:y|ies)/i, /contact/i, /competitor/i, /source/i, /verify/i, /due diligence/i],
  'creative-director': [/concept/i, /creative/i, /treatment/i, /campaign/i, /storyboard/i, /script/i, /deck/i, /moodboard/i, /visual direction/i],
  'executive-producer': [/budget/i, /schedule/i, /crew/i, /logistics/i, /production/i, /shoot/i, /vendor/i, /location/i, /deliverable/i, /timeline/i],
}

export function getAgencyOfficeRole(role) {
  return AGENCY_ROLE_ALIASES[role] || null
}

export function routeAgencyTask(task, preferredRole = null) {
  if (typeof task !== 'string' || task.length === 0) return null
  if (preferredRole !== null) {
    const preferred = AGENCY_BY_ID.get(preferredRole)
    return preferred ? { agencyRole: preferred.id, officeRole: preferred.officeRole } : null
  }

  let best = AGENCY_AGENTS[0]
  let bestScore = 0
  for (const agent of AGENCY_AGENTS) {
    const score = ROUTING_KEYWORDS[agent.id].reduce(
      (total, pattern) => total + (pattern.test(task) ? 1 : 0),
      0,
    )
    if (score > bestScore) {
      best = agent
      bestScore = score
    }
  }
  return { agencyRole: best.id, officeRole: best.officeRole }
}

export function resolveOfficeProfiles({ search = '', configAgents = null } = {}) {
  const params = new URLSearchParams(search)
  const profiles = {}

  if (params.get('preset') === 'agency') {
    for (const agent of AGENCY_AGENTS) {
      profiles[agent.officeRole] = { name: agent.name }
    }
  }

  if (configAgents && typeof configAgents === 'object') {
    for (const [id, override] of Object.entries(configAgents)) {
      if (!override || typeof override !== 'object') continue
      profiles[id] = {
        ...(profiles[id] || {}),
        ...(override.name !== undefined ? { name: override.name } : {}),
        ...(override.color !== undefined ? { color: override.color } : {}),
      }
    }
  }

  const agentsParam = params.get('agents')
  if (agentsParam) {
    for (const entry of agentsParam.split(',')) {
      const [name, role] = entry.split(':').map(value => value.trim())
      if (name && role) profiles[role] = { ...(profiles[role] || {}), name }
    }
  }

  return profiles
}
