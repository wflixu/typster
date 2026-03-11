<template>
  <div class="appearance-settings">
    <h2>外观设置</h2>

    <div class="setting-group">
      <h3>主题</h3>

      <div class="setting-item">
        <div class="setting-label">
          <label>主题模式</label>
          <span class="hint">选择浅色或深色外观</span>
        </div>
        <div class="theme-buttons">
          <button
            v-for="mode in themeModes"
            :key="mode.value"
            class="theme-btn"
            :class="{ active: settings.themeMode === mode.value }"
            @click="setThemeMode(mode.value)"
          >
            {{ mode.label }}
          </button>
        </div>
      </div>

      <div class="setting-item">
        <div class="setting-label">
          <label>主题预设</label>
          <span class="hint">选择颜色主题风格</span>
        </div>
        <Select
          v-model="settings.themePreset"
          :options="themePresets"
          optionLabel="name"
          optionValue="file"
          placeholder="选择主题"
          @update:modelValue="updateTheme"
        />
      </div>
    </div>

    <div class="setting-group">
      <h3>布局</h3>

      <div class="setting-item">
        <div class="setting-label">
          <label>编辑器宽度</label>
          <span class="hint">设置编辑区域的最大宽度</span>
        </div>
        <InputNumber
          v-model="settings.editorWidth"
          :min="600"
          :max="1200"
          :step="50"
          suffix=" px"
          @update:modelValue="updateSetting"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, onMounted } from 'vue'
import Select from 'primevue/select'
import InputNumber from 'primevue/inputnumber'

const themeModes = [
  { value: 'light', label: '浅色' },
  { value: 'dark', label: '深色' },
  { value: 'auto', label: '跟随系统' },
]

const themePresets = [
  { name: 'GitHub 浅色', file: 'github-light', type: 'light' },
  { name: 'GitHub 深色', file: 'github-dark', type: 'dark' },
]

const settings = reactive({
  themeMode: 'light',
  themePreset: 'github-light',
  editorWidth: 820,
})

const loadSettings = () => {
  const saved = localStorage.getItem('typster_appearance_settings')
  if (saved) {
    try {
      Object.assign(settings, JSON.parse(saved))
    } catch (e) {
      console.error('Failed to parse appearance settings:', e)
    }
  }
}

const updateSetting = () => {
  localStorage.setItem('typster_appearance_settings', JSON.stringify(settings))
  window.dispatchEvent(new CustomEvent('appearance-settings-update', {
    detail: settings
  }))
}

const setThemeMode = (mode: string) => {
  settings.themeMode = mode
  updateSetting()
  applyThemeMode(mode)
}

const applyThemeMode = (mode: string) => {
  const root = document.documentElement
  if (mode === 'dark') {
    root.classList.add('dark-theme')
  } else if (mode === 'light') {
    root.classList.remove('dark-theme')
  } else {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    root.classList.toggle('dark-theme', prefersDark)
  }
}

const updateTheme = () => {
  updateSetting()
}

onMounted(() => {
  loadSettings()
})
</script>

<style scoped>
.appearance-settings {
  max-width: 600px;
}

h2 {
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-semibold);
  color: var(--color-fg-primary);
  margin: 0 0 var(--space-6) 0;
}

.setting-group {
  margin-bottom: var(--space-8);
}

.setting-group h3 {
  font-size: var(--font-size-base);
  font-weight: var(--font-weight-semibold);
  color: var(--color-fg-primary);
  margin: 0 0 var(--space-4) 0;
  padding-bottom: var(--space-2);
  border-bottom: 1px solid var(--color-border-light);
}

.setting-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-3) 0;
  border-bottom: 1px solid var(--color-border-subtle);
}

.setting-item:last-child {
  border-bottom: none;
}

.setting-label label {
  display: block;
  font-size: var(--font-size-base);
  font-weight: var(--font-weight-medium);
  color: var(--color-fg-primary);
  margin-bottom: var(--space-1);
}

.setting-label .hint {
  display: block;
  font-size: var(--font-size-sm);
  color: var(--color-fg-tertiary);
}

.theme-buttons {
  display: flex;
  gap: var(--space-2);
}

.theme-btn {
  padding: var(--space-2) var(--space-4);
  background: var(--color-bg-secondary);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  color: var(--color-fg-secondary);
  cursor: pointer;
  transition: all 0.15s;
}

.theme-btn:hover {
  border-color: var(--color-accent-primary);
  color: var(--color-fg-primary);
}

.theme-btn.active {
  background: var(--color-accent-light);
  border-color: var(--color-accent-primary);
  color: var(--color-accent-primary);
}
</style>