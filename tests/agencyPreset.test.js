import { describe, expect, it } from 'vitest'
import {
  AGENCY_AGENTS,
  AGENCY_ROLE_IDS,
  resolveOfficeProfiles,
  routeAgencyTask,
} from '../src/config/agency.js'

describe('agency configuration', () => {
  it('defines the five agency roles with unique office mappings and complete prompts', () => {
    expect(AGENCY_AGENTS.map(agent => agent.id)).toEqual([
      'chief-of-staff',
      'business-development',
      'research',
      'creative-director',
      'executive-producer',
    ])
    expect(new Set(AGENCY_AGENTS.map(agent => agent.officeRole)).size).toBe(5)
    for (const agent of AGENCY_AGENTS) {
      expect(agent.name.length).toBeGreaterThan(0)
      expect(agent.responsibilities.length).toBeGreaterThan(1)
      expect(agent.handoffTo.length).toBeGreaterThan(0)
      expect(agent.systemPrompt).toContain(agent.name)
      expect(AGENCY_ROLE_IDS.has(agent.id)).toBe(true)
    }
  })

  it('keeps the default office unchanged when the agency preset is absent', () => {
    expect(resolveOfficeProfiles({ search: '' })).toEqual({})
  })

  it('loads agency names and keeps explicit config and URL overrides authoritative', () => {
    expect(resolveOfficeProfiles({
      search: '?preset=agency&agents=Tony:pm',
      configAgents: {
        designer: { name: 'Studio Lead', color: '#123456' },
      },
    })).toEqual({
      pm: { name: 'Tony' },
      dev: { name: 'Business Development' },
      res: { name: 'Research' },
      designer: { name: 'Studio Lead', color: '#123456' },
      ops: { name: 'Executive Producer' },
    })
  })
})

describe('routeAgencyTask', () => {
  it.each([
    ['Set priorities and delegate the incoming brief', 'chief-of-staff', 'pm'],
    ['Build a prospect list and plan client outreach', 'business-development', 'dev'],
    ['Research the company and verify market sources', 'research', 'res'],
    ['Develop the campaign concept and treatment', 'creative-director', 'designer'],
    ['Create the shoot budget, crew plan, and schedule', 'executive-producer', 'ops'],
  ])('routes %s', (task, agencyRole, officeRole) => {
    expect(routeAgencyTask(task)).toEqual({ agencyRole, officeRole })
  })

  it('honors an explicit valid role and rejects an invalid explicit role', () => {
    expect(routeAgencyTask('General work', 'research')).toEqual({
      agencyRole: 'research',
      officeRole: 'res',
    })
    expect(routeAgencyTask('General work', 'finance')).toBeNull()
  })

  it('routes an unknown brief to Chief of Staff and rejects invalid task values', () => {
    expect(routeAgencyTask('xyzzy')).toEqual({
      agencyRole: 'chief-of-staff',
      officeRole: 'pm',
    })
    expect(routeAgencyTask(null)).toBeNull()
    expect(routeAgencyTask({})).toBeNull()
  })
})
