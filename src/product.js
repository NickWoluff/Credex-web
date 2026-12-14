export const repoUrl = 'https://github.com/NickWoluff/Credex'
export const releasesUrl = repoUrl + '/releases'
export const screenshot = '/assets/credex-app-screenshot.jpg'
export const appIcon = '/assets/credex-icon.png'

export const palette = {
  red: '#eb4335',
  blue: '#4285f4',
  green: '#34a853',
  yellow: '#fbbc05',
}

export const services = [
  { id: 'openai', name: 'OpenAI Codex', detail: '时间窗口配额', types: ['quota'] },
  { id: 'deepseek', name: 'DeepSeek', detail: '账户余额', types: ['balance'] },
  { id: 'siliconflow', name: 'SiliconFlow', detail: '账户余额', types: ['balance'] },
  { id: 'mimo', name: 'Xiaomi MIMO', detail: '账户余额 · Token Plan', types: ['balance', 'quota'] },
  { id: 'volcengine', name: '火山引擎', detail: '账户余额 · Coding Plan · Agent Plan', types: ['balance', 'quota'] },
  { id: 'opencode', name: 'OpenCode', detail: 'Zen 余额 · Go 配额', types: ['balance', 'quota'] },
  { id: 'kimi', name: 'Kimi', detail: '账户余额 · Coding Plan', types: ['balance', 'quota'] },
  { id: 'glm', name: 'GLM', detail: '账户余额 · Coding Plan', types: ['balance', 'quota'] },
  { id: 'custom', name: '自定义接口', detail: '兼容余额接口', types: ['balance'] },
]
