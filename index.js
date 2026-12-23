/**
 * New chat defaults — Host half.
 *
 * Applies the saved permission preset and Agent Teams state to freshly created
 * root Sessions. Existing, resumed, forked-inherited, and subagent Sessions are
 * left alone. The Web settings page reads and writes the small JSON file kept
 * at `$DSH_HOME/new-chat-defaults.json` through the package's own endpoint.
 *
 * @module @local/dsh-new-chat-defaults
 */

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

/** Stable plugin name used by loader diagnostics. */
export const name = 'dsh-new-chat-defaults'
/** Host services required to apply the permission default. */
export const inject = ['agents', 'permissionPresets']

/** Owner-only JSON endpoint used by the settings page. */
const ROUTE_PATH = '/api/dsh-new-chat-defaults'
/** File in DSH_HOME that holds the user's choices. */
const SETTINGS_FILE_NAME = 'new-chat-defaults.json'
/** Values used until the user saves a choice. */
const DEFAULT_SETTINGS = Object.freeze({
  permissionPreset: 'auto',
  teamEnabled: true,
})

/**
 * Resolve the DeepSeek Harness home directory.
 * @returns the absolute home path.
 */
function dshHome() {
  const configured = process.env.DSH_HOME
  if (typeof configured === 'string' && configured.trim() !== '') return path.resolve(configured.trim())
  return path.join(os.homedir(), '.dsh')
}

/**
 * Absolute path of the settings file.
 * @returns the settings file path.
 */
function settingsFile() {
  return path.join(dshHome(), SETTINGS_FILE_NAME)
}

/**
 * Whether a value is a plain object.
 * @param value - candidate value.
 * @returns whether it is a non-array object.
 */
function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * Validate a settings object from disk or a client request.
 * @param value - candidate settings.
 * @returns normalized settings, or null when the value is invalid.
 */
function normalizeSettings(value) {
  if (!isRecord(value)) return null
  const { permissionPreset, teamEnabled } = value
  if (typeof permissionPreset !== 'string' || typeof teamEnabled !== 'boolean') return null
  if (permissionPreset.length === 0 || permissionPreset.length > 100) return null
  if (/[\u0000-\u001f\u007f]/.test(permissionPreset)) return null
  return { permissionPreset, teamEnabled }
}

/**
 * Read the saved settings, falling back to the defaults on any invalid file.
 * @param logger - plugin logger.
 * @returns the current settings.
 */
function loadSettings(logger) {
  let raw
  try {
    raw = fs.readFileSync(settingsFile(), 'utf8')
  } catch (error) {
    if (error?.code !== 'ENOENT') {
      logger.warn(`cannot read ${settingsFile()}: ${error instanceof Error ? error.message : String(error)}`)
    }
    return { ...DEFAULT_SETTINGS }
  }
  try {
    const parsed = JSON.parse(raw.replace(/^\uFEFF/, ''))
    const normalized = normalizeSettings(parsed)
    if (normalized === null) throw new Error('invalid settings shape')
    return normalized
  } catch (error) {
    logger.warn(`ignoring invalid settings file ${settingsFile()}: ${error instanceof Error ? error.message : String(error)}`)
    return { ...DEFAULT_SETTINGS }
  }
}

/**
 * Persist settings through a temporary sibling and an atomic rename.
 * @param settings - complete normalized settings.
 */
function storeSettings(settings) {
  const file = settingsFile()
  fs.mkdirSync(path.dirname(file), { recursive: true })
  const temporary = `${file}.${process.pid}.${Date.now()}.tmp`
  fs.writeFileSync(temporary, `${JSON.stringify(settings, null, 2)}\n`, 'utf8')
  try {
    fs.renameSync(temporary, file)
  } catch (error) {
    try {
      fs.unlinkSync(temporary)
    } catch {}
    throw error
  }
}

/**
 * Read the permission options visible to new conversations.
 * @param permissionPresets - the live permission preset service.
 * @returns selectable options and DSH's own default.
 */
function readPermissionCatalog(permissionPresets) {
  const catalog = permissionPresets.catalog()
  const options = []
  const seen = new Set()
  for (const option of catalog.options ?? []) {
    if (!isRecord(option) || option.value === 'custom' || typeof option.value !== 'string') continue
    if (seen.has(option.value)) continue
    seen.add(option.value)
    let spec
    try {
      spec = permissionPresets.resolve(option.value)
    } catch {}
    options.push({
      value: option.value,
      name: typeof option.name === 'string' && option.name !== '' ? option.name : option.value,
      ...(typeof option.description === 'string' && option.description !== ''
        ? { description: option.description }
        : {}),
      ...(spec === undefined ? {} : { sandbox: spec.sandbox, approval: spec.approval }),
    })
  }
  return {
    options,
    builtinPreset: typeof catalog.defaultPreset === 'string' ? catalog.defaultPreset : undefined,
  }
}

/**
 * Register the Host half.
 * @param ctx - the plugin's Host context.
 */
export function apply(ctx) {
  const logger = (() => {
    try {
      return ctx.logger('dsh-new-chat-defaults')
    } catch {
      return console
    }
  })()

  let settings = loadSettings(logger)

  /** @returns whether the Team task-tool plugin is composed. */
  const hasTeamTaskTools = () => {
    const tools = ctx.get('tools')
    if (tools === undefined) return false
    try {
      return tools.get('team_task_create') !== undefined
    } catch {
      return false
    }
  }

  /** @returns whether enabling Team actually provides the task-board tools. */
  const teamAvailable = () => ctx.get('agentTeams') !== undefined && hasTeamTaskTools()

  /** @returns the settings and live capability state shown by the settings page. */
  const snapshot = () => {
    const { options, builtinPreset } = readPermissionCatalog(ctx.permissionPresets)
    return {
      settings: { ...settings },
      permissionOptions: options,
      permissionPresetAvailable: options.some(option => option.value === settings.permissionPreset),
      builtinPermissionPreset: builtinPreset,
      teamAvailable: teamAvailable(),
      settingsFile: settingsFile(),
    }
  }

  /**
   * Save a new pair of defaults.
   * @param input - the client's proposed settings.
   * @returns the refreshed snapshot.
   */
  const saveSettings = (input) => {
    const next = normalizeSettings(input)
    if (next === null) throw new Error('settings must name a permission preset and a boolean teamEnabled value')
    const { options } = readPermissionCatalog(ctx.permissionPresets)
    if (!options.some(option => option.value === next.permissionPreset)) {
      throw new Error(`permission preset "${next.permissionPreset}" is not available`)
    }
    storeSettings(next)
    settings = next
    logger.info(`saved defaults: permission=${next.permissionPreset}, team=${next.teamEnabled}`)
    return snapshot()
  }

  /**
   * Apply the saved defaults to one unseeded, freshly created root Session.
   * Failures are logged instead of rejecting agent creation: a stale preference
   * must not make it impossible to start a conversation.
   * @param agent - the freshly created agent.
   * @param source - why its lifecycle began.
   */
  const applyDefaults = async (agent, source) => {
    const header = agent.session.header
    if (source !== 'startup' || header.isSeeded || header.origin !== undefined) return

    const permissionPreset = settings.permissionPreset
    if (ctx.permissionPresets.names.includes(permissionPreset)) {
      try {
        ctx.permissionPresets.set(agent.session, permissionPreset)
      } catch (error) {
        logger.warn(
          `cannot apply permission default "${permissionPreset}" to session ${agent.id}: `
          + (error instanceof Error ? error.message : String(error)),
        )
      }
    } else {
      logger.warn(`permission preset "${permissionPreset}" is unavailable; session ${agent.id} keeps the built-in default`)
    }

    const agentTeams = ctx.get('agentTeams')
    if (agentTeams === undefined) {
      logger.warn('agentTeams is not composed; the Team default is skipped')
      return
    }
    if (!hasTeamTaskTools()) {
      logger.warn('the Team task tools are not composed; the Team default is skipped')
      return
    }
    try {
      await agentTeams.setEnabled(agent, settings.teamEnabled)
    } catch (error) {
      logger.warn(
        `cannot apply Team default ${String(settings.teamEnabled)} to session ${agent.id}: `
        + (error instanceof Error ? error.message : String(error)),
      )
    }
  }

  ctx.on('agent/created', ({ agent, source }) => applyDefaults(agent, source))

  /**
   * Answer one settings-page request.
   * @param operation - requested operation.
   * @param payload - parsed request body.
   * @returns the operation result.
   */
  const runOperation = (operation, payload) => {
    if (operation === 'get') return snapshot()
    if (operation === 'save') return saveSettings(payload.settings)
    throw new Error(`unknown operation: ${String(operation)}`)
  }

  try {
    const connection = ctx.get('connection')
    if (connection === undefined) {
      logger.info('no web connection in this composition; the settings page stays unavailable')
    } else {
      ctx.effect(() => connection.fetch.register({
        path: ROUTE_PATH,
        methods: ['POST'],
        requestBody: 'buffered',
        async fetch(request) {
          let payload
          try {
            payload = await request.json()
          } catch {
            return Response.json(
              { ok: false, error: 'request body must be JSON' },
              { status: 400, headers: { 'cache-control': 'no-store' } },
            )
          }
          const operation = isRecord(payload) ? payload.op : undefined
          try {
            const value = runOperation(operation, isRecord(payload) ? payload : {})
            return Response.json(
              { ok: true, value },
              { headers: { 'cache-control': 'no-store' } },
            )
          } catch (error) {
            const message = error instanceof Error ? error.message : String(error)
            logger.warn(`${String(operation)} failed: ${message}`)
            return Response.json(
              { ok: false, error: message },
              { status: 400, headers: { 'cache-control': 'no-store' } },
            )
          }
        },
      }), 'dsh-new-chat-defaults: settings endpoint')
    }
  } catch (error) {
    logger.warn(`cannot register the settings endpoint: ${error instanceof Error ? error.message : String(error)}`)
  }
}
