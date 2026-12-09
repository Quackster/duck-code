<script setup lang="ts">
import { withBase } from 'vitepress'
import { ref } from 'vue'

const runCommand = 'duck'
const copy = {
  title: 'Get started',
  lede: 'Download the release for your platform, then run duck inside any project to start a conversation.',
  runLabel: 'Run anywhere',
  copyHint: 'Copy',
  copiedHint: 'Copied',
  downloadText: 'Download Duck Code',
  downloadHref: 'https://github.com/Quackster/duck-code/releases',
  guideText: 'Read the full install guide',
  guideHref: '/en/guides/getting-started',
}

const copied = ref(false)
let copiedTimer: ReturnType<typeof setTimeout> | null = null

function copyText(value: string) {
  if (typeof navigator === 'undefined' || !navigator.clipboard) return
  navigator.clipboard.writeText(value).then(() => {
    copied.value = true
    if (copiedTimer) clearTimeout(copiedTimer)
    copiedTimer = setTimeout(() => { copied.value = false }, 1600)
  })
}
</script>

<template>
  <section class="KimiHome__section KimiQuick">
    <h2 class="KimiHome__sectionTitle">{{ copy.title }}</h2>
    <p class="KimiHome__sectionLede">{{ copy.lede }}</p>

    <div class="KimiQuick__block KimiQuick__block--run">
      <div class="KimiQuick__label">{{ copy.runLabel }}</div>
      <div class="KimiQuick__cmd">
        <code><span class="KimiQuick__prompt">$</span> {{ runCommand }}</code>
        <button
          type="button"
          class="KimiQuick__copy"
          @click="copyText(runCommand)"
          :aria-label="copy.copyHint"
        >
          <template v-if="copied">{{ copy.copiedHint }}</template>
          <template v-else>{{ copy.copyHint }}</template>
        </button>
      </div>
    </div>

    <a class="KimiQuick__more" :href="copy.downloadHref" target="_blank" rel="noopener">
      {{ copy.downloadText }}
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M6 3l5 5-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </a>
    <a class="KimiQuick__more" :href="withBase(copy.guideHref)">
      {{ copy.guideText }}
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M6 3l5 5-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </a>
  </section>
</template>

<style scoped>
.KimiQuick__installs {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 16px;
}

.KimiQuick__block {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.KimiQuick__block--run {
  margin-bottom: 28px;
}

.KimiQuick__label {
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.02em;
  text-transform: uppercase;
  color: var(--vp-c-text-3);
}

.KimiQuick__cmd {
  position: relative;
  display: flex;
  align-items: center;
  padding: 18px 22px;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: var(--kimi-radius-code);
  font-family: var(--vp-font-family-mono);
  font-size: 14.5px;
  line-height: 1.4;
  color: var(--vp-c-text-1);
  overflow: hidden;
  transition: border-color var(--kimi-transition), box-shadow var(--kimi-transition);
}
.KimiQuick__cmd:hover {
  border-color: var(--vp-c-brand-1);
  box-shadow: var(--vp-shadow-2);
}
.KimiQuick__cmd code {
  flex: 1;
  white-space: pre;
  overflow-x: auto;
  background: transparent !important;
  color: inherit;
  padding: 0;
  font-size: inherit;
  font-family: inherit;
  border-radius: 0;
}
.KimiQuick__prompt {
  color: var(--vp-c-brand-1);
  margin-right: 8px;
  user-select: none;
  font-weight: 600;
}

.KimiQuick__copy {
  flex: none;
  margin-left: 12px;
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 600;
  font-family: var(--vp-font-family-base);
  letter-spacing: 0.01em;
  color: var(--vp-c-text-2);
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  cursor: pointer;
  transition: color var(--kimi-transition), border-color var(--kimi-transition), background var(--kimi-transition);
}
.KimiQuick__copy:hover {
  color: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
}

.KimiQuick__more {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 15px;
  font-weight: 600;
  color: var(--vp-c-brand-1);
  text-decoration: none;
  transition: transform var(--kimi-transition), color var(--kimi-transition);
}
.KimiQuick__more:hover {
  color: var(--vp-c-brand-2);
  transform: translateX(3px);
}
</style>
