const $ = (selector, root = document) => root.querySelector(selector)
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector))

// Detect visitor OS to tailor the production download portal CTA without hosting binaries here.
const agent = navigator.userAgent || navigator.userAgentData?.platform || navigator.platform || ''
const detectedPlatform = /Android/i.test(agent)
  ? { name: 'Android', icon: '#android', hint: 'APK 安装包 · 前往现网获取最新版' }
  : /Windows|Win32|Win64/i.test(agent)
    ? { name: 'Windows', icon: '#windows', hint: 'Windows 客户端 · 前往现网获取最新版' }
    : /Mac/i.test(agent) && !/iPhone|iPad|iPod/i.test(agent) && (navigator.maxTouchPoints ?? 0) < 2
      ? { name: 'macOS', icon: '#apple', hint: 'macOS 客户端 · 前往现网获取最新版' }
      : null

if (detectedPlatform) {
  const iconUse = $('#download-icon use')
  const titleEl = $('#download-title')
  const badgeEl = $('#download-badge')
  const subtitleEl = $('#download-subtitle')
  if (iconUse) iconUse.setAttribute('href', detectedPlatform.icon)
  if (titleEl) titleEl.textContent = `下载 ${detectedPlatform.name} 版`
  if (badgeEl) badgeEl.textContent = '推荐'
  if (subtitleEl) subtitleEl.textContent = `${detectedPlatform.hint}（亦含其他平台）`
}

const installCatalog = {
  'agy-chat': {
    command: 'agy plugin install https://github.com/puresoft-org/agy-puresoft-chat',
    prompt: [
      '请帮我安装 Puresoft Chat 的 Google Antigravity 侧边栏聊天插件（仓库：https://github.com/puresoft-org/agy-puresoft-chat）：',
      '1. 在终端执行 agy plugin install https://github.com/puresoft-org/agy-puresoft-chat；',
      '2. 安装完成后刷新 MCP 服务，并帮我在右侧边栏唤起「Puresoft」面板（或引导我点击右侧栏 + → Puresoft）；',
      '3. 提醒我在面板的密码框中粘贴自己的 Personal Key（psc_...）登录，切勿把密钥发到 AI 对话中。'
    ].join('\n')
  },
  'cowork-chat': {
    command: 'codely extensions install https://github.com/puresoft-org/cowork-puresoft-chat --scope user --consent',
    prompt: [
      '请帮我安装 Puresoft Chat 的 Tuanjie Cowork 侧边栏聊天扩展（仓库：https://github.com/puresoft-org/cowork-puresoft-chat）：',
      '1. 确认本机终端可运行 codely 与 Node.js ≥ 22；',
      '2. 先向我确认是否同意从 puresoft-org/cowork-puresoft-chat 安装用户级扩展，我确认后执行 codely extensions install https://github.com/puresoft-org/cowork-puresoft-chat --scope user --consent；',
      '3. 安装完成后提醒我在 Cowork 右侧栏打开「Puresoft 聊天」面板，在密码框中粘贴自己的 Personal Key（psc_...）登录，切勿把密钥发到 AI 对话中。'
    ].join('\n')
  },
  'agy-bridge': {
    command: 'agy plugin install https://github.com/puresoft-org/agy-puresoft-chat-bridge',
    prompt: [
      '请帮我安装 Puresoft Chat 的 Google Antigravity Bot 桥接插件（仓库：https://github.com/puresoft-org/agy-puresoft-chat-bridge）：',
      '1. 在终端执行 agy plugin install https://github.com/puresoft-org/agy-puresoft-chat-bridge；',
      '2. 安装完成后刷新 MCP 服务，并帮我在右侧边栏唤起「Puresoft Bot」配置面板（或引导我点击右侧栏 + → Puresoft Bot）；',
      '3. 引导我在面板中设置白名单管理员用户名、新增 Bot 映射并在密码框粘贴 Bot Token（psb_...），切勿把密钥发到 AI 对话中。'
    ].join('\n')
  },
  'orca-chat': {
    command: 'orca plugin install puresoft-org/orca-puresoft-chat',
    prompt: [
      '请帮我安装 Puresoft Chat 的 Orca 侧边栏聊天插件（仓库：puresoft-org/orca-puresoft-chat）：',
      '1. 确认本机 Orca 插件系统已开启（orca plugin system on）；',
      '2. 执行 orca plugin install puresoft-org/orca-puresoft-chat；',
      '3. 如果返回需要权限批准（approval_required），请先把插件申请的权限说明和批准指纹发给我确认，我同意后再执行带 --approve 的安装命令，不要擅自跳过确认；',
      '4. 安装完成后帮我打开「Puresoft 聊天」侧边栏面板，提醒我在面板中粘贴自己的 Personal Key 登录。'
    ].join('\n')
  }
}

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      // Fallback for restricted clipboard contexts.
    }
  }
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.style.cssText = 'position:fixed;top:0;left:-9999px;opacity:0'
  document.body.append(textarea)
  textarea.focus({ preventScroll: true })
  textarea.select()
  textarea.setSelectionRange(0, textarea.value.length)
  try {
    return document.execCommand('copy')
  } catch {
    return false
  } finally {
    textarea.remove()
  }
}

function bindCopyButton(button, getText, copiedLabel) {
  const label = $('.btn-label', button)
  if (!label) return
  const defaultLabel = label.textContent
  let timer = null

  button.addEventListener('click', async () => {
    const text = getText()
    if (!text) return
    const ok = await copyText(text)
    clearTimeout(timer)
    if (ok) {
      button.dataset.state = 'copied'
      label.textContent = copiedLabel
    } else {
      button.dataset.state = 'error'
      label.textContent = '复制失败'
    }
    timer = setTimeout(() => {
      delete button.dataset.state
      label.textContent = defaultLabel
    }, 2200)
  })
}

for (const button of $$('[data-copy-cmd]')) {
  const key = button.dataset.copyCmd
  bindCopyButton(button, () => installCatalog[key]?.command, '已复制')
}

for (const button of $$('[data-copy-prompt]')) {
  const key = button.dataset.copyPrompt
  bindCopyButton(button, () => installCatalog[key]?.prompt, '已复制，粘给 AI 即可')
}

// Workbench filter tabs + URL hash support (#agy, #cowork, #orca)
const tabs = $$('.filter-tab')
const cards = $$('.plugin-card')
const grid = $('#plugin-grid')
const validFilters = new Set(['all', 'agy', 'cowork', 'orca'])

function applyFilter(filter, updateHash = false) {
  const active = validFilters.has(filter) ? filter : 'all'
  for (const tab of tabs) {
    const selected = tab.dataset.filter === active
    tab.classList.toggle('is-active', selected)
    tab.setAttribute('aria-selected', String(selected))
  }
  let visibleCount = 0
  for (const card of cards) {
    const show = active === 'all' || card.dataset.host === active
    card.hidden = !show
    if (show) visibleCount++
  }
  if (grid) {
    grid.dataset.single = String(visibleCount === 1)
  }
  if (updateHash) {
    const nextHash = active === 'all' ? location.pathname + location.search : `#${active}`
    history.replaceState(null, '', nextHash)
  }
}

for (const tab of tabs) {
  tab.addEventListener('click', () => applyFilter(tab.dataset.filter, true))
}

function syncFilterFromHash() {
  const raw = location.hash.replace(/^#/, '').toLowerCase()
  if (validFilters.has(raw)) {
    applyFilter(raw, false)
  }
}

window.addEventListener('hashchange', syncFilterFromHash)
syncFilterFromHash()
