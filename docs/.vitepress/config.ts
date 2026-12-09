import { copyFileSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vitepress'
import { withMermaid } from 'vitepress-plugin-mermaid'
import llmstxt from 'vitepress-plugin-llms'

const rawBase = process.env.VITEPRESS_BASE
const base = rawBase
  ? rawBase.startsWith('/')
    ? rawBase.endsWith('/') ? rawBase : `${rawBase}/`
    : `/${rawBase}/`
  : '/'

const mermaidOptimizeDeps = [
  '@braintree/sanitize-url',
  'dayjs',
  'debug',
  'cytoscape-cose-bilkent',
  'cytoscape',
]

const config = withMermaid(defineConfig({
  base,
  title: 'Duck Code CLI Docs',
  description: 'Duck Code CLI Documentation',

  head: [
    ['link', { rel: 'icon', type: 'image/x-icon', href: `${base}favicon.ico` }],
    ['meta', { name: 'theme-color', content: '#0a7aff' }],
  ],

  srcExclude: ['AGENTS.md', 'superpowers/**'],

  locales: {
    en: {
      label: 'English',
      lang: 'en-US',
      link: '/en/',
      title: 'Duck Code CLI Docs',
      description: 'Duck Code CLI User Documentation',
      themeConfig: {
        nav: [
          { text: 'Guides', link: '/en/guides/getting-started', activeMatch: '/en/guides/' },
          { text: 'Customization and Integrations', link: '/en/customization/mcp', activeMatch: '/en/customization/' },
          { text: 'Configuration', link: '/en/configuration/config-files', activeMatch: '/en/configuration/' },
          { text: 'Reference', link: '/en/reference/duck-command', activeMatch: '/en/reference/' },
          { text: 'Release Notes', link: '/en/release-notes/changelog', activeMatch: '/en/release-notes/' },
        ],
        sidebar: {
          '/en/guides/': [
            {
              text: 'Guides',
              items: [
                { text: 'Getting Started', link: '/en/guides/getting-started' },
                { text: 'Migrating from kimi-cli', link: '/en/guides/migration' },
                { text: 'Common Use Cases', link: '/en/guides/use-cases' },
                { text: 'Interaction and Input', link: '/en/guides/interaction' },
                { text: 'Sessions and Context', link: '/en/guides/sessions' },
                { text: 'Git worktrees', link: '/en/guides/worktrees' },
                { text: 'Tower multi-agent collaboration', link: '/en/guides/tower' },
                { text: 'Using in the Browser', link: '/en/guides/web' },
                { text: 'Remote Control', link: '/en/guides/remote-control' },
                { text: 'Remote environments', link: '/en/guides/remote-environment' },
              ],
            },
          ],
          '/en/customization/': [
            {
              text: 'Customization and Integrations',
              items: [
                { text: 'Model Context Protocol', link: '/en/customization/mcp' },
                { text: 'Agent Skills', link: '/en/customization/skills' },
                { text: 'Plugins', link: '/en/customization/plugins' },
                { text: 'Agents and Subagents', link: '/en/customization/agents' },
                { text: 'Hooks', link: '/en/customization/hooks' },
                { text: 'Using in IDEs', link: '/en/customization/ides' },
                { text: 'Working with Other Agents', link: '/en/customization/other-agents' },
                { text: 'Custom Themes', link: '/en/customization/themes' },
              ],
            },
          ],
          '/en/configuration/': [
            {
              text: 'Configuration',
              items: [
                { text: 'Config Files', link: '/en/configuration/config-files' },
                { text: 'Organization-Managed Policy', link: '/en/configuration/managed-policy' },
                { text: 'Providers and Models', link: '/en/configuration/providers' },
                { text: 'Config Overrides', link: '/en/configuration/overrides' },
                { text: 'Environment Variables', link: '/en/configuration/env-vars' },
                { text: 'Data Locations', link: '/en/configuration/data-locations' },
              ],
            },
          ],
          '/en/reference/': [
            {
              text: 'Reference',
              items: [
                { text: 'duck Command', link: '/en/reference/duck-command' },
                { text: 'duck acp Subcommand', link: '/en/reference/duck-acp' },
                { text: 'Built-in Tools', link: '/en/reference/tools' },
                { text: 'Slash Commands', link: '/en/reference/slash-commands' },
                { text: 'Keyboard Shortcuts', link: '/en/reference/keyboard' },
              ],
            },
          ],
          '/en/release-notes/': [
            {
              text: 'Release Notes',
              items: [
                { text: 'Changelog', link: '/en/release-notes/changelog' },
              ],
            },
          ],
        },
      },
    },
  },

  themeConfig: {
    outline: [2, 3],
    search: { provider: 'local' },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/Quackster/duck-code' },
    ],
  },

  buildEnd(siteConfig) {
    const outDir = siteConfig.outDir
    const skillsRoot = resolve(siteConfig.root, '../skills')
    if (existsSync(skillsRoot)) {
      const outSkillsDir = resolve(outDir, 'skills')
      mkdirSync(outSkillsDir, { recursive: true })
      for (const entry of readdirSync(skillsRoot, { withFileTypes: true })) {
        if (!entry.isDirectory()) continue
        const skillFile = resolve(skillsRoot, entry.name, 'SKILL.md')
        if (existsSync(skillFile)) {
          copyFileSync(skillFile, resolve(outSkillsDir, `${entry.name}.md`))
        }
      }
    }

    const legacyPages = [
      'server-api',
      'server-api-conversation',
      'server-api-sessions',
      'server-api-service',
      'server-api-files',
    ]
    for (const locale of ['en'] as const) {
      const guideTarget = `${base}${locale}/customization/other-agents.html`
      const refDir = resolve(outDir, locale, 'reference')
      mkdirSync(refDir, { recursive: true })
      for (const slug of legacyPages) {
        const html = `<!DOCTYPE html><html lang="${locale}"><head><meta charset="utf-8"><title>Redirecting…</title><link rel="canonical" href="${guideTarget}"><meta http-equiv="refresh" content="0; url=${guideTarget}"><script>location.replace(${JSON.stringify(guideTarget)});</script></head><body><p>Redirecting to <a href="${guideTarget}">${guideTarget}</a>…</p></body></html>\n`
        writeFileSync(resolve(refDir, `${slug}.html`), html, 'utf8')
      }
      const guidesDir = resolve(outDir, locale, 'guides')
      mkdirSync(guidesDir, { recursive: true })
      const movedGuides: Record<string, string> = {
        'ides.html': `${base}${locale}/customization/ides.html`,
        'other-agents.html': `${base}${locale}/customization/other-agents.html`,
      }
      for (const [slug, target] of Object.entries(movedGuides)) {
        writeFileSync(
          resolve(guidesDir, slug),
          `<!DOCTYPE html><html lang="${locale}"><head><meta charset="utf-8"><title>Redirecting…</title><link rel="canonical" href="${target}"><meta http-equiv="refresh" content="0; url=${target}"><script>location.replace(${JSON.stringify(target)});</script></head><body><p>Redirecting to <a href="${target}">${target}</a>…</p></body></html>\n`,
          'utf8',
        )
      }
    }
  },

  vite: {
    optimizeDeps: {
      include: mermaidOptimizeDeps.map((dep) => `mermaid > ${dep}`),
    },
    plugins: [llmstxt()],
  },
}))

if (config.vite?.optimizeDeps?.include) {
  config.vite.optimizeDeps.include = config.vite.optimizeDeps.include.filter(
    (dep) => !mermaidOptimizeDeps.includes(dep),
  )
}

export default config
