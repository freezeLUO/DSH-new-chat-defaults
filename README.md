# DSH new chat defaults

为 DeepSeek Harness 的新对话设置默认权限模式和智能体团队协作状态。

**设置 → 新对话默认设置** 中可以分别为之后新建的空白根对话选择：

- **默认权限模式**：仅可查看、工作区内修改、完全权限，或实验性的**自动审查**。
- **默认开启智能体团队协作**：具备团队服务与任务工具时，在新对话创建时保存 `team/mode: true`，直接具备共享任务板和团队协调能力。

首次启用时默认选择 **自动审查 + 智能体团队协作开启**，无需先保存即可用于之后新建的空白根对话。在页面中修改后，保存才会用于此后新建的空白根对话。当前对话、已有对话、分支（fork）、侧对话、回退、恢复的会话与子代理保持原设置。

## 界面

![新对话默认设置页面（浅色主题）](docs/screenshots/settings-zh-light.png)

<details>
<summary>深色主题</summary>

![新对话默认设置页面（深色主题）](docs/screenshots/settings-zh-dark.png)

</details>

## 功能说明

- **自动审查**需要 DSH 自带的 `@deepseek-ai/dsh-experimental-auto-review` 集成处于启用状态（本机 Desktop profile 已启用）。启用时，每次原生工具调用和 PTC 内层调用前，都由当前模型对照用户要求审查；被拒绝的调用会交给用户批准或拒绝。它是实验性功能，可能误放行或误拒绝操作，并会为每次审查增加模型请求和 token 消耗。外层的 `run_code` 调用以及 PTC 程序内的直接 Node 操作不经过自动审查。
- 如果自动审查集成不可用，“自动审查”会显示为当前不可用，且无法保存；若保存后集成被移除，新对话会回退到 DSH 内置的默认权限。
- 本插件启用期间，这里的默认权限优先于 **通用设置 → 会话默认权限**；关闭或移除插件后恢复使用内置设置。
- **智能体团队协作**使用 DSH 自带的团队服务（`@deepseek-ai/dsh-agent-team`）和团队任务工具（`@deepseek-ai/dsh-tool-agent-team`）。若当前组合缺少任一者，设置页会标明不可用，选择仍会保存但不会生效。
- 保存后无需重启。之后点击“新会话”即可看到所选权限和团队状态。新对话里仍可随时手动切换权限或团队协作，这不会修改本插件的默认值。

## 使用

1. 获取本仓库：`git clone https://github.com/freezeLUO/DSH-new-chat-defaults.git`。
2. 在 DeepSeek Harness 打开 **插件 → 添加插件**，选择本目录（本地目录安装）。
3. 打开 **设置 → 新对话默认设置**，选择权限模式并决定是否默认开启智能体团队协作，然后点击 **保存设置**。
4. 新建一个对话，即可看到该对话使用所选权限和团队状态。

默认值也保存在 `%USERPROFILE%\.dsh\new-chat-defaults.json`（其他平台为 `~/.dsh/new-chat-defaults.json`，设置了 `DSH_HOME` 时在 `$DSH_HOME` 下）。文件由设置页维护，采用临时文件加原子重命名写入。

## 实现

- `index.js` — Host 插件。持久化两项偏好，监听 `agent/created`，只对 `source === 'startup'`、未继承历史（`isSeeded` 为假）且没有 `origin` 的空白根对话写入默认权限（`permissionPresets.set`）与团队状态（`agentTeams.setEnabled`）。团队可用性会同时检查团队服务与 `team_task_create` 任务工具。应用失败只记录警告，不会阻断新对话创建。
- `client.js` — Web 客户端设置页，注册到 `settings.section`，通过本包的 `POST /api/dsh-new-chat-defaults` 读写偏好；全部界面文案来自中英文词典。
- `cordis.patch.yml` — 插入 `new-chat-defaults` Host 行。
- `locale/*.json`、`icon.svg` — 插件管理器和设置页使用的显示信息与图标。

本包不需要安装依赖或构建，支持运行中的 DSH `0.3.0-rc.4`（`engines.dsh: ^0.3.0-rc.4`）。

Host 行为测试使用 Node 内置测试运行器：`npm test`（或 `node --test test/index.test.mjs`）。测试在临时 `DSH_HOME` 中验证默认值、保存与读取、不可用回退、生命周期过滤及可选服务缺失等行为。

## 已知限制

- 只应用于新创建的空白根对话，不改写已有、恢复、回退、分支或侧对话。
- “自动审查”需要本机安装并启用 `@deepseek-ai/dsh-experimental-auto-review`。
- 默认团队协作需要组合中存在并启用 `@deepseek-ai/dsh-agent-team` 与 `@deepseek-ai/dsh-tool-agent-team`。
- 偏好保存在 `DSH_HOME`（通常为 `~/.dsh`），不随工作区切换；同一 `DSH_HOME` 下安装本插件的多个 profile 会共用该偏好文件。
- 插件卸载后，之前已经写入对话的权限/团队选择保留；之后的对话回到 DSH 自身的默认行为。

## English

Set the default permission mode and Agent Teams state for new DeepSeek Harness root conversations from **Settings → New chat defaults**.

The first-run choice is **Auto review** with **Agent Teams on**, already active without a save. Saving applies changed defaults only to newly created, unseeded root conversations. Existing conversations, forks, side chats, rewinds, resumed sessions, and subagents keep their own settings. While enabled, these permission defaults take precedence over **Default session permission** in General settings.

Auto review requires the shipped `@deepseek-ai/dsh-experimental-auto-review` integration. It uses no file sandbox, adds one model request for each reviewed call, can falsely allow or deny actions, and does not review the outer `run_code` transport or direct Node effects inside a PTC program. When unavailable it is shown as unavailable and new conversations fall back to DSH's built-in default permission.

The two choices are stored in `$DSH_HOME/new-chat-defaults.json` (usually `~/.dsh/new-chat-defaults.json`) by the settings page and are written atomically. No dependencies or build step are needed.
