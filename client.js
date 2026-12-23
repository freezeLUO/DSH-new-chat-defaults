/**
 * New chat defaults — browser half.
 *
 * Registers the "New chat defaults" settings page. The page calls this
 * package's Host half for every read and write, so the same persisted choices
 * drive fresh conversations and the visible settings.
 *
 * @module @local/dsh-new-chat-defaults
 */
window.__ModuleLoader__.load({
  id: '@local/dsh-new-chat-defaults',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    /** Locale namespace owned by this plugin. */
    const NS = 'dsh-new-chat-defaults'
    /** Settings section id inside the settings panel. */
    const SECTION_ID = 'new-chat-defaults'
    /** Host endpoint that serves this package's settings operations. */
    const ENDPOINT = 'api/dsh-new-chat-defaults'

    const DICTIONARIES = {
      en: {
        nav: 'New chat defaults',
        title: 'New chat defaults',
        intro: 'Choose how new blank root conversations start. While this plugin is enabled, these permission choices take precedence over Default session permission in General settings.',
        scope: 'New blank root conversations already use these defaults. Changes apply after you save. Existing conversations, forks, side chats, and subagents keep their settings.',
        permissionTitle: 'Default permission mode',
        permissionHint: 'The permission preset written to each new root conversation.',
        permissionLegend: 'Permission mode',
        permissionUnavailable: '“{name}” is unavailable right now. New conversations fall back to DSH’s built-in default permission. Choose an available mode to save.',
        'permission.auto': 'Auto review',
        'permission.read-only': 'Read Only',
        'permission.workspace-write': 'Workspace Write',
        'permission.danger-full-access': 'Full access',
        'permissionDesc.auto': 'Each tool call is reviewed by the model first; denied calls wait for your approval. Experimental and uses extra tokens.',
        'permissionDesc.read-only': 'Read and inspect only; broader actions ask for approval.',
        'permissionDesc.workspace-write': 'Edit files and run commands inside the workspace; wider access asks for approval.',
        'permissionDesc.danger-full-access': 'Edit any file and run commands without approval prompts.',
        badgeExperimental: 'Experimental',
        unavailable: 'Unavailable',
        autoWarningTitle: 'About Auto review',
        autoWarning: 'Auto review runs without a file sandbox. Before each native tool call and PTC inner call, the current model checks it against your request; a denied call asks you to approve or reject it. It can wrongly allow or deny an action and consumes extra tokens. The outer run_code transport and direct Node effects inside a PTC program are not reviewed.',
        fullAccessWarning: 'Full access can change files or run commands directly, including sensitive actions. Use it only when you trust the tasks you will give new conversations.',
        teamTitle: 'Agent Teams collaboration',
        teamHint: 'New root conversations start with the shared task board and team coordination available. You can still change this in a conversation’s model menu.',
        teamSwitch: 'Enable Agent Teams by default',
        teamOn: 'On',
        teamOff: 'Off',
        teamUnavailable: 'Agent Teams or its task tools are not enabled in this DSH composition. This choice stays saved, but it cannot take effect until they are available.',
        reset: 'Restore defaults',
        save: 'Save settings',
        saving: 'Saving…',
        loading: 'Loading…',
        loadFailed: 'Could not load new chat defaults.',
        saveFailed: 'Could not save new chat defaults.',
        requestFailed: 'The settings service did not respond.',
        retry: 'Try again',
        saved: 'Saved. New blank chats will use these defaults.',
        savedTeamUnavailable: 'Saved. The permission mode applies to new conversations; Agent Teams is unavailable right now, so the Team choice will not take effect yet.',
        dirty: 'Unsaved changes',
        savedState: 'Current settings are in effect',
      },
      zh: {
        nav: '新对话默认设置',
        title: '新对话默认设置',
        intro: '选择新建空白根对话时的默认行为。本插件启用期间，这里的权限选择优先于通用设置中的“会话默认权限”。',
        scope: '新建的空白根对话已使用这些默认值；修改后请点击保存。已有对话、分支、侧对话与子代理保持原设置。',
        permissionTitle: '默认权限模式',
        permissionHint: '每次新建根对话时写入的权限预设。',
        permissionLegend: '权限模式',
        permissionUnavailable: '“{name}”当前不可用。新对话会改用 DSH 内置的默认权限；请选择一个可用的模式后再保存。',
        'permission.auto': '自动审查',
        'permission.read-only': '仅可查看',
        'permission.workspace-write': '工作区内修改',
        'permission.danger-full-access': '完全权限',
        'permissionDesc.auto': '每次工具调用前先由模型审查；被拒绝的调用会等你批准或拒绝。实验性功能，会消耗额外 token。',
        'permissionDesc.read-only': '只能读取和检查；需要更广的操作时会请求批准。',
        'permissionDesc.workspace-write': '可在工作区内修改文件并运行命令；更广权限会请求批准。',
        'permissionDesc.danger-full-access': '可直接修改任意文件并运行命令，不再请求批准。',
        badgeExperimental: '实验性',
        unavailable: '不可用',
        autoWarningTitle: '关于自动审查',
        autoWarning: '自动审查不使用文件沙箱。每次原生工具调用和 PTC 内层调用前，会由当前模型对照你的要求进行审查；被拒绝的调用会交给你批准或拒绝。审查可能误放行或误拒绝操作，并会消耗额外 token。外层的 run_code 调用和 PTC 程序内的直接 Node 操作不经过自动审查。',
        fullAccessWarning: '完全权限可直接修改文件或运行命令，包括敏感操作，请仅在信任将要交给新对话的任务时使用。',
        teamTitle: '智能体团队协作',
        teamHint: '新对话开始时就提供共享任务板与团队协调。之后仍可在该对话的模型菜单中更改。',
        teamSwitch: '默认开启智能体团队协作',
        teamOn: '已开启',
        teamOff: '已关闭',
        teamUnavailable: '当前 DSH 组合未启用智能体团队协作服务或任务工具。选择仍会被保存，但在它们可用前不会生效。',
        reset: '恢复默认值',
        save: '保存设置',
        saving: '保存中…',
        loading: '加载中…',
        loadFailed: '无法加载新对话默认设置。',
        saveFailed: '无法保存新对话默认设置。',
        requestFailed: '设置服务没有响应。',
        retry: '重试',
        saved: '已保存。之后新建的空白根对话将使用这些默认值。',
        savedTeamUnavailable: '已保存。权限模式会用于新对话；智能体团队协作当前不可用，因此团队选择暂不会生效。',
        dirty: '有未保存的更改',
        savedState: '当前设置已生效',
      },
    }

    /** Active translate function; replaced when the locale service is available. */
    let translate = key => DICTIONARIES.en[key] ?? key

    const STYLES = `
.dsh-ncd-root {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  max-width: 720px;
  box-sizing: border-box;
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  font-size: 13px;
  line-height: 1.55;
}
.dsh-ncd-header { display: flex; flex-direction: column; gap: 4px; }
.dsh-ncd-title { margin: 0; font-size: 18px; font-weight: 600; line-height: 1.35; }
.dsh-ncd-intro { margin: 0; color: var(--dsw-alias-label-secondary); }
.dsh-ncd-scope {
  display: flex;
  align-items: stretch;
  gap: 9px;
  padding: 7px 10px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
}
.dsh-ncd-scope-mark {
  flex: 0 0 auto;
  width: 3px;
  border-radius: 2px;
  background: var(--dsw-alias-brand-primary);
}
.dsh-ncd-card {
  display: flex;
  flex-direction: column;
  gap: 11px;
  padding: 13px 15px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 10px;
  background: var(--dsw-alias-bg-layer-1);
}
.dsh-ncd-card-head { display: flex; flex-direction: column; gap: 3px; }
.dsh-ncd-card-title { margin: 0; font-size: 14px; font-weight: 600; line-height: 1.4; }
.dsh-ncd-card-hint { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 12px; }
.dsh-ncd-card-title-row { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.dsh-ncd-setting-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.dsh-ncd-select {
  box-sizing: border-box;
  flex: 0 0 auto;
  min-width: 168px;
  max-width: 55%;
  height: 34px;
  padding: 0 8px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 7px;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12.5px;
  cursor: pointer;
}
.dsh-ncd-select:hover:not(:disabled) { border-color: var(--dsw-alias-brand-primary); }
.dsh-ncd-select:focus-visible {
  outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-brand-primary));
  outline-offset: 2px;
}
.dsh-ncd-select:disabled { opacity: 0.5; cursor: default; }
.dsh-ncd-badge {
  padding: 0 6px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 40%, var(--dsw-alias-border-l1));
  border-radius: 999px;
  color: var(--dsw-alias-brand-primary);
  font-size: 10.5px;
  line-height: 1.6;
  white-space: nowrap;
}
.dsh-ncd-warning {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 9px 11px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary) 34%, var(--dsw-alias-border-l1));
  border-radius: 8px;
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 8%, var(--dsw-alias-bg-layer-1));
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
}
.dsh-ncd-warning-title { color: var(--dsw-alias-label-primary); font-weight: 600; }
.dsh-ncd-team-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 11px 12px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-2);
}
.dsh-ncd-team-copy { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.dsh-ncd-team-label { font-size: 13px; font-weight: 600; }
.dsh-ncd-team-state { color: var(--dsw-alias-label-secondary); font-size: 12px; }
.dsh-ncd-switch {
  box-sizing: border-box;
  position: relative;
  flex: 0 0 auto;
  width: 36px;
  height: 20px;
  padding: 2px;
  border: 0;
  border-radius: 999px;
  background: var(--dsw-alias-border-l3, var(--dsw-alias-border-l2));
  cursor: pointer;
  transition: background-color 120ms ease;
}
.dsh-ncd-switch[aria-checked="true"] { background: var(--dsw-alias-brand-primary); }
.dsh-ncd-switch:disabled { cursor: default; opacity: 0.5; }
.dsh-ncd-switch:focus-visible {
  outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-brand-primary));
  outline-offset: 2px;
}
.dsh-ncd-thumb {
  display: block;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--dsw-alias-label-primary-foreground);
  transition: transform 120ms ease;
}
.dsh-ncd-switch[aria-checked="false"] .dsh-ncd-thumb {
  background: var(--dsw-alias-switch-thumb, var(--dsw-alias-label-primary-foreground));
}
.dsh-ncd-switch[aria-checked="true"] .dsh-ncd-thumb { transform: translateX(16px); }
.dsh-ncd-message {
  padding: 8px 10px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 8px;
  font-size: 12px;
}
.dsh-ncd-message-error {
  border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 34%, var(--dsw-alias-border-l1));
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, var(--dsw-alias-bg-layer-1));
  color: var(--dsw-alias-state-error-primary);
}
.dsh-ncd-footer { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.dsh-ncd-spacer { flex: 1 1 auto; }
.dsh-ncd-footer-note { color: var(--dsw-alias-label-secondary); font-size: 12px; }
.dsh-ncd-footer-note-ok { color: var(--dsw-alias-state-success-primary); }
.dsh-ncd-button {
  padding: 7px 12px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12.5px;
  cursor: pointer;
  white-space: nowrap;
}
.dsh-ncd-button:hover:not(:disabled):not([aria-disabled="true"]) { background: var(--dsw-alias-bg-layer-2); }
.dsh-ncd-button:focus-visible {
  outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-brand-primary));
  outline-offset: 2px;
}
.dsh-ncd-button:disabled, .dsh-ncd-button[aria-disabled="true"] { opacity: 0.5; cursor: default; }
.dsh-ncd-button-primary {
  border-color: transparent;
  background: var(--dsw-alias-brand-primary);
  color: var(--dsw-alias-label-primary-foreground);
}
.dsh-ncd-button-primary:hover:not(:disabled):not([aria-disabled="true"]) {
  background: var(--dsw-alias-brand-primary);
  opacity: 0.92;
}
.dsh-ncd-muted { color: var(--dsw-alias-label-secondary); }
@media (max-width: 560px) {
  .dsh-ncd-card { padding: 12px; }
  .dsh-ncd-footer { align-items: stretch; }
  .dsh-ncd-setting-row { flex-direction: column; align-items: stretch; gap: 10px; }
  .dsh-ncd-select { width: 100%; max-width: none; }
}
`

    /**
     * Read one error's message.
     * @param error - thrown value.
     * @returns the message text.
     */
    function messageOf(error) {
      if (error instanceof Error) return error.message
      return typeof error === 'string' ? error : String(error)
    }

    /**
     * Call the package's Host half.
     * @param payload - operation payload.
     * @returns the operation value.
     */
    async function request(payload) {
      const response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(payload),
      })
      if (!response.ok) {
        let detail = ''
        try {
          const body = await response.json()
          detail = typeof body.error === 'string' ? body.error : ''
        } catch {}
        throw new Error(detail || `${translate('requestFailed')} (HTTP ${response.status})`)
      }
      const body = await response.json()
      if (!body.ok) throw new Error(typeof body.error === 'string' ? body.error : translate('requestFailed'))
      return body.value
    }

    /** Canonical bundles that justify the default Chinese and English fallback copy. */
    const CANONICAL_BUILTIN_BUNDLES = {
      'read-only': { sandbox: 'read-only', approval: 'ask' },
      'workspace-write': { sandbox: 'workspace-write', approval: 'ask' },
      'danger-full-access': { sandbox: 'danger-full-access', approval: 'never' },
    }

    /**
     * Whether a built-in preset still has the stock sandbox and approval bundle.
     * A configured name or description is always shown verbatim instead.
     * @param option - catalog option including its Host-resolved bundle.
     * @returns whether fallback copy describes this bundle accurately.
     */
    function isCanonicalBuiltin(option) {
      const expected = CANONICAL_BUILTIN_BUNDLES[option.value]
      return expected !== undefined
        && option.sandbox === expected.sandbox
        && option.approval === expected.approval
    }

    /**
     * Render the friendly name of one permission option.
     * @param option - catalog option from the Host.
     * @returns a localized name.
     */
    function optionLabel(option) {
      if (option.value === 'auto') return translate('permission.auto')
      if (typeof option.name === 'string' && option.name !== '' && option.name !== option.value) {
        return option.name
      }
      if (isCanonicalBuiltin(option)) {
        const key = `permission.${option.value}`
        const localized = translate(key)
        if (localized !== key && localized !== '') return localized
      }
      return typeof option.name === 'string' && option.name !== '' ? option.name : option.value
    }

    /**
     * Render the friendly description of one permission option.
     * @param option - catalog option from the Host.
     * @returns a localized description, or an empty string.
     */
    function optionDescription(option) {
      if (option.value === 'auto') return translate('permissionDesc.auto')
      if (typeof option.description === 'string' && option.description !== '') return option.description
      if (isCanonicalBuiltin(option)) {
        const key = `permissionDesc.${option.value}`
        const localized = translate(key)
        if (localized !== key && localized !== '') return localized
      }
      return ''
    }

    /**
     * Settings page for defaults applied to newly created conversations.
     * @returns the page element.
     */
    function NewChatDefaultsSection() {
      const t = (key, params) => translate(key, params)
      const [snapshot, setSnapshot] = React.useState(null)
      const [draft, setDraft] = React.useState(null)
      const [phase, setPhase] = React.useState('loading')
      const [message, setMessage] = React.useState(null)

      const load = React.useCallback(async () => {
        setPhase('loading')
        setMessage(null)
        try {
          const next = await request({ op: 'get' })
          setSnapshot(next)
          setDraft(next.settings)
          setPhase('ready')
        } catch (error) {
          setPhase('error')
          setMessage({ kind: 'error', text: `${t('loadFailed')} ${messageOf(error)}`.trim() })
        }
      }, [])

      React.useEffect(() => {
        void load()
      }, [load])

      const changePermission = (value) => {
        setDraft(current => ({ ...current, permissionPreset: value }))
        setMessage(null)
      }

      const toggleTeam = () => {
        setDraft(current => ({ ...current, teamEnabled: !current.teamEnabled }))
        setMessage(null)
      }

      const resetDraft = () => {
        const auto = snapshot.permissionOptions.find(option => option.value === 'auto')
        const fallback = snapshot.permissionOptions[0]
        setDraft({
          permissionPreset: auto?.value ?? fallback?.value ?? draft.permissionPreset,
          teamEnabled: true,
        })
        setMessage(null)
      }

      const save = async () => {
        setPhase('saving')
        setMessage(null)
        try {
          const current = await request({ op: 'get' })
          setSnapshot(current)
          if (!current.permissionOptions.some(option => option.value === draft.permissionPreset)) {
            setPhase('ready')
            setMessage({
              kind: 'error',
              text: t('permissionUnavailable', {
                name: optionLabel({ value: draft.permissionPreset, name: draft.permissionPreset }),
              }),
            })
            return
          }
          const next = await request({ op: 'save', settings: draft })
          setSnapshot(next)
          setDraft(next.settings)
          setPhase('ready')
          setMessage({
            kind: 'ok',
            text: !next.teamAvailable && next.settings.teamEnabled ? t('savedTeamUnavailable') : t('saved'),
          })
        } catch (error) {
          setPhase('ready')
          setMessage({ kind: 'error', text: `${t('saveFailed')} ${messageOf(error)}`.trim() })
          try {
            setSnapshot(await request({ op: 'get' }))
          } catch {}
        }
      }

      const header = h('header', { className: 'dsh-ncd-header' },
        h('h2', { className: 'dsh-ncd-title' }, t('title')),
        h('p', { className: 'dsh-ncd-intro' }, t('intro')),
      )

      let content
      if (snapshot === null || draft === null) {
        const failed = phase === 'error' && message !== null
        content = h('div', { className: 'dsh-ncd-card' },
          failed
            ? h('div', { className: 'dsh-ncd-message dsh-ncd-message-error', role: 'alert' }, message.text)
            : h('div', { className: 'dsh-ncd-muted' }, t('loading')),
          failed
            ? h('div', null, h('button', {
              type: 'button',
              className: 'dsh-ncd-button',
              onClick: () => void load(),
            }, t('retry')))
            : null,
        )
      } else {
        const options = snapshot.permissionOptions
        const selectedOption = options.find(option => option.value === draft.permissionPreset)
        const selectedAvailable = selectedOption !== undefined
        const dirty = draft.permissionPreset !== snapshot.settings.permissionPreset
          || draft.teamEnabled !== snapshot.settings.teamEnabled
        const busy = phase === 'saving'
        const unavailableOption = options.find(option => option.value === draft.permissionPreset)
          ?? { value: draft.permissionPreset, name: draft.permissionPreset }
        const defaultAuto = options.some(option => option.value === 'auto')
        const defaultFirst = options[0]?.value
        const resetIsDefault = draft.permissionPreset === (defaultAuto ? 'auto' : defaultFirst)
          && draft.teamEnabled === true
        const selectedDescription = selectedAvailable ? optionDescription(selectedOption) : ''
        const selectedIsAuto = selectedAvailable && selectedOption.value === 'auto'
        const selectedIsCanonicalFullAccess = selectedAvailable
          && selectedOption.value === 'danger-full-access'
          && isCanonicalBuiltin(selectedOption)
        let permissionWarning = null
        if (!selectedAvailable) {
          permissionWarning = {
            role: 'status',
            text: t('permissionUnavailable', { name: optionLabel(unavailableOption) }),
          }
        } else if (selectedIsAuto) {
          permissionWarning = {
            role: 'note',
            title: t('autoWarningTitle'),
            text: t('autoWarning'),
          }
        } else if (selectedIsCanonicalFullAccess) {
          permissionWarning = { role: 'note', text: t('fullAccessWarning') }
        }
        const permissionDescribedBy = permissionWarning === null
          ? 'dsh-ncd-permission-hint'
          : 'dsh-ncd-permission-hint dsh-ncd-permission-warning'
        const resetDisabled = busy || resetIsDefault || !selectedAvailable
        const saveDisabled = busy || !dirty || !selectedAvailable

        const permissionOptions = options.map(option => {
          const label = optionLabel(option)
          return h('option', { key: option.value, value: option.value },
            option.value === 'auto' ? `${label} (${t('badgeExperimental')})` : label,
          )
        })
        if (!selectedAvailable) {
          permissionOptions.unshift(h('option', {
            key: 'unavailable-current-value',
            value: draft.permissionPreset,
            disabled: true,
          }, `${optionLabel(unavailableOption)} (${t('unavailable')})`))
        }

        content = h(React.Fragment, null,
          h('div', { className: 'dsh-ncd-scope' },
            h('span', { className: 'dsh-ncd-scope-mark', 'aria-hidden': true }),
            h('span', null, t('scope')),
          ),
          h('section', { className: 'dsh-ncd-card' },
            h('div', { className: 'dsh-ncd-setting-row' },
              h('div', { className: 'dsh-ncd-card-head' },
                h('div', { className: 'dsh-ncd-card-title-row' },
                  h('h3', { className: 'dsh-ncd-card-title', id: 'dsh-ncd-permission-title' }, t('permissionTitle')),
                  selectedIsAuto
                    ? h('span', { className: 'dsh-ncd-badge' }, t('badgeExperimental'))
                    : null,
                ),
                h('p', { className: 'dsh-ncd-card-hint', id: 'dsh-ncd-permission-hint' },
                  selectedDescription !== '' ? selectedDescription : t('permissionHint'),
                ),
              ),
              h('select', {
                className: 'dsh-ncd-select',
                value: draft.permissionPreset,
                disabled: busy || options.length === 0,
                'aria-labelledby': 'dsh-ncd-permission-title',
                'aria-describedby': permissionDescribedBy,
                onChange: event => changePermission(event.target.value),
              }, permissionOptions),
            ),
            permissionWarning === null
              ? null
              : h('div', {
                id: 'dsh-ncd-permission-warning',
                className: 'dsh-ncd-warning',
                role: permissionWarning.role,
                'aria-live': 'polite',
              },
                permissionWarning.title === undefined
                  ? null
                  : h('span', { className: 'dsh-ncd-warning-title' }, permissionWarning.title),
                h('span', null, permissionWarning.text),
              ),
          ),
          h('section', { className: 'dsh-ncd-card' },
            h('div', { className: 'dsh-ncd-card-head' },
              h('h3', { className: 'dsh-ncd-card-title' }, t('teamTitle')),
              h('p', { className: 'dsh-ncd-card-hint' }, t('teamHint')),
            ),
            h('div', { className: 'dsh-ncd-team-row' },
              h('div', { className: 'dsh-ncd-team-copy' },
                h('span', { className: 'dsh-ncd-team-label' }, t('teamSwitch')),
                h('span', { className: 'dsh-ncd-team-state' },
                  draft.teamEnabled ? t('teamOn') : t('teamOff'),
                ),
              ),
              h('button', {
                type: 'button',
                role: 'switch',
                className: 'dsh-ncd-switch',
                'aria-checked': draft.teamEnabled,
                'aria-label': t('teamSwitch'),
                disabled: busy || !snapshot.teamAvailable,
                onClick: toggleTeam,
              }, h('span', { className: 'dsh-ncd-thumb', 'aria-hidden': true })),
            ),
            !snapshot.teamAvailable
              ? h('div', { className: 'dsh-ncd-warning', role: 'status' }, t('teamUnavailable'))
              : null,
          ),
          message === null || message.kind === 'ok'
            ? null
            : h('div', {
              className: 'dsh-ncd-message dsh-ncd-message-error',
              role: 'alert',
              'aria-live': 'polite',
            }, message.text),
          h('div', { className: 'dsh-ncd-footer' },
            message !== null && message.kind === 'ok'
              ? h('span', {
                className: 'dsh-ncd-footer-note dsh-ncd-footer-note-ok',
                role: 'status',
                'aria-live': 'polite',
              }, message.text)
              : h('span', { className: 'dsh-ncd-footer-note' }, dirty ? t('dirty') : t('savedState')),
            h('span', { className: 'dsh-ncd-spacer' }),
            h('button', {
              type: 'button',
              className: 'dsh-ncd-button',
              'aria-disabled': resetDisabled,
              onClick: () => {
                if (!resetDisabled) resetDraft()
              },
            }, t('reset')),
            h('button', {
              type: 'button',
              className: 'dsh-ncd-button dsh-ncd-button-primary',
              'aria-disabled': saveDisabled,
              onClick: () => {
                if (!saveDisabled) void save()
              },
            }, busy ? t('saving') : t('save')),
          ),
        )
      }

      return h('div', { className: 'dsh-ncd-root' },
        h('style', null, STYLES),
        header,
        content,
      )
    }

    return {
      name: 'dsh-new-chat-defaults',
      inject: ['slots', 'locale'],
      apply(ctx) {
        try {
          ctx.effect(() => ctx.locale.register(NS, DICTIONARIES), 'dsh-new-chat-defaults: dictionaries')
          const bound = ctx.locale.bind(NS)
          translate = (key, params) => {
            try {
              const value = bound(key, params)
              if (typeof value === 'string' && value !== '') return value
            } catch {}
            let fallback = DICTIONARIES.en[key] ?? key
            if (params !== undefined) {
              for (const [name, replacement] of Object.entries(params)) {
                fallback = fallback.split(`{${name}}`).join(String(replacement))
              }
            }
            return fallback
          }
        } catch (error) {
          console.warn('[dsh-new-chat-defaults] locale registration failed', error)
        }

        ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section',
          id: SECTION_ID,
          order: 19,
          label: () => translate('nav'),
          locale: NS,
        }, NewChatDefaultsSection))
      },
    }
  },
})
