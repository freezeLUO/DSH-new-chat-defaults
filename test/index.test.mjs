import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, test } from 'node:test'

import { apply } from '../index.js'

const ORIGINAL_DSH_HOME = process.env.DSH_HOME
const homes = []

afterEach(() => {
  if (ORIGINAL_DSH_HOME === undefined) delete process.env.DSH_HOME
  else process.env.DSH_HOME = ORIGINAL_DSH_HOME
  for (const home of homes.splice(0)) fs.rmSync(home, { recursive: true, force: true })
})

/** Create one isolated DSH_HOME and a Host plugin context with recording doubles. */
function createHarness({
  names = ['read-only', 'workspace-write', 'danger-full-access', 'auto'],
  teamAvailable = true,
  teamToolsAvailable = teamAvailable,
  seedFile,
} = {}) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-new-chat-defaults-'))
  homes.push(home)
  process.env.DSH_HOME = home
  if (seedFile !== undefined) fs.writeFileSync(path.join(home, 'new-chat-defaults.json'), seedFile, 'utf8')

  const calls = {
    permission: [],
    team: [],
    route: undefined,
    warnings: [],
    listener: undefined,
  }
  const logger = {
    info() {},
    warn(message) { calls.warnings.push(String(message)) },
  }
  const team = teamAvailable
    ? { setEnabled: async (agent, enabled) => { calls.team.push({ agentId: agent.id, enabled }) } }
    : undefined
  const canonicalBundles = {
    'read-only': { sandbox: 'read-only', approval: 'ask' },
    'workspace-write': { sandbox: 'workspace-write', approval: 'ask' },
    'danger-full-access': { sandbox: 'danger-full-access', approval: 'never' },
    auto: { sandbox: 'danger-full-access', approval: 'ask' },
  }
  const permissionPresets = {
    names,
    catalog: () => ({
      options: names.map(value => ({ value, name: value, ...canonicalBundles[value] })),
      defaultOptions: names.filter(value => value !== 'auto').map(value => ({ value, name: value })),
      defaultPreset: names.includes('workspace-write') ? 'workspace-write' : names[0],
    }),
    resolve(value) {
      if (!names.includes(value)) throw new Error(`permission: unknown preset "${value}"`)
      return canonicalBundles[value] ?? { sandbox: 'read-only', approval: 'ask' }
    },
    set(session, preset) {
      calls.permission.push({ session, preset })
      if (!names.includes(preset)) throw new Error(`permission: unknown preset "${preset}"`)
    },
  }

  const ctx = {
    logger: () => logger,
    permissionPresets,
    get(name) {
      if (name === 'agentTeams') return team
      if (name === 'tools') {
        return {
          get(toolName) {
            return teamToolsAvailable && toolName === 'team_task_create' ? { name: toolName } : undefined
          },
        }
      }
      if (name === 'connection') {
        return {
          fetch: {
            register(route) {
              calls.route = route
              return () => { calls.route = undefined }
            },
          },
        }
      }
      return undefined
    },
    on(event, listener) {
      if (event === 'agent/created') calls.listener = listener
      return () => {}
    },
    effect(fn) {
      return fn()
    },
  }
  apply(ctx)

  return {
    calls,
    home,
    settingsFile: path.join(home, 'new-chat-defaults.json'),
    emitCreated: async (agent, source) => calls.listener({ agent, source }),
  }
}

/** Make the minimal Agent/Session shape that applyDefaults reads. */
function agent(id, header = {}) {
  return { id, session: { header } }
}

test('starts with Auto review and Agent Teams enabled', async () => {
  const h = createHarness()
  assert.equal(h.calls.route.path, '/api/dsh-new-chat-defaults')

  await h.emitCreated(agent('root-1'), 'startup')
  assert.equal(h.calls.permission.length, 1)
  assert.equal(h.calls.permission[0].preset, 'auto')
  assert.deepEqual(h.calls.team, [{ agentId: 'root-1', enabled: true }])
  assert.equal(fs.existsSync(h.settingsFile), false, 'reading defaults does not create a file')
})

test('saved settings drive later fresh root conversations', async () => {
  const h = createHarness()
  const route = h.calls.route
  const call = async (body) => {
    const response = await route.fetch(new Request('http://127.0.0.1' + route.path, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    }))
    return { status: response.status, body: await response.json() }
  }

  const saved = await call({
    op: 'save',
    settings: { permissionPreset: 'workspace-write', teamEnabled: false },
  })
  assert.equal(saved.status, 200)
  assert.equal(saved.body.ok, true)
  assert.deepEqual(saved.body.value.settings, {
    permissionPreset: 'workspace-write',
    teamEnabled: false,
  })
  assert.equal(JSON.parse(fs.readFileSync(h.settingsFile, 'utf8')).teamEnabled, false)

  await h.emitCreated(agent('root-2'), 'startup')
  assert.equal(h.calls.permission.at(-1).preset, 'workspace-write')
  assert.deepEqual(h.calls.team.at(-1), { agentId: 'root-2', enabled: false })

  const loaded = await call({ op: 'get' })
  assert.deepEqual(loaded.body.value.settings, {
    permissionPreset: 'workspace-write',
    teamEnabled: false,
  })
})

test('does not touch resumed, seeded, or non-root lifecycles', async () => {
  const h = createHarness()
  await h.emitCreated(agent('resume-1'), 'resume')
  await h.emitCreated(agent('clear-1'), 'clear')
  await h.emitCreated(agent('compact-1'), 'compact')
  await h.emitCreated(agent('child-1', { origin: 'subagent' }), 'startup')
  await h.emitCreated(agent('seeded-1', { isSeeded: true }), 'startup')
  await h.emitCreated(agent('side-1', { origin: 'side' }), 'startup')
  await h.emitCreated(agent('rewind-1', { origin: 'rewind' }), 'startup')
  assert.equal(h.calls.permission.length, 0)
  assert.equal(h.calls.team.length, 0)
})

test('rejects unavailable or malformed saves and keeps the old file', async () => {
  const h = createHarness({ names: ['read-only', 'workspace-write'] })
  const route = h.calls.route
  const response = await route.fetch(new Request('http://127.0.0.1' + route.path, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ op: 'save', settings: { permissionPreset: 'auto', teamEnabled: true } }),
  }))
  assert.equal(response.status, 400)
  assert.equal((await response.json()).ok, false)
  assert.equal(fs.existsSync(h.settingsFile), false)
})

test('unavailable Auto review never blocks fresh conversations', async () => {
  const h = createHarness({ names: ['read-only', 'workspace-write'] })
  await h.emitCreated(agent('root-1'), 'startup')
  assert.equal(h.calls.permission.length, 0)
  assert.equal(h.calls.team.length, 1)
  assert.ok(h.calls.warnings.some(message => message.includes('auto') && message.includes('unavailable')))
})

test('falls back to defaults when the stored file is invalid', async () => {
  const h = createHarness({ seedFile: '{broken' })
  await h.emitCreated(agent('root-1'), 'startup')
  assert.equal(h.calls.permission[0].preset, 'auto')
  assert.equal(h.calls.team[0].enabled, true)
  assert.ok(h.calls.warnings.some(message => message.includes('invalid settings file')))
})

test('works without the optional Agent Teams service', async () => {
  const h = createHarness({ teamAvailable: false })
  await h.emitCreated(agent('root-1'), 'startup')
  assert.equal(h.calls.permission.length, 1)
  assert.equal(h.calls.team.length, 0)
  assert.ok(h.calls.warnings.some(message => message.includes('agentTeams is not composed')))
})

test('does not report Team as available when its task tools are missing', async () => {
  const h = createHarness({ teamToolsAvailable: false })
  const route = h.calls.route
  const response = await route.fetch(new Request('http://127.0.0.1' + route.path, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ op: 'get' }),
  }))
  assert.equal(response.status, 200)
  assert.equal((await response.json()).value.teamAvailable, false)

  await h.emitCreated(agent('root-1'), 'startup')
  assert.equal(h.calls.permission.length, 1)
  assert.equal(h.calls.team.length, 0)
  assert.ok(h.calls.warnings.some(message => message.includes('Team task tools are not composed')))
})
