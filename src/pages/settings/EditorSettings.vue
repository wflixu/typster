<template>
  <div class="editor-settings">
    <h2>编辑器设置</h2>

    <div class="setting-group">
      <h3>字体</h3>

      <div class="setting-item">
        <div class="setting-label">
          <label>字体大小</label>
          <span class="hint">调整编辑器文字大小</span>
        </div>
        <InputNumber
          v-model="settings.fontSize"
          :min="12"
          :max="24"
          :step="1"
          suffix=" px"
          @update:modelValue="updateSetting"
        />
      </div>

      <div class="setting-item">
        <div class="setting-label">
          <label>字体家族</label>
          <span class="hint">设置编辑器使用的字体</span>
        </div>
        <InputText
          v-model="settings.fontFamily"
          placeholder="system-ui, sans-serif"
          @blur="updateSetting"
        />
      </div>

      <div class="setting-item">
        <div class="setting-label">
          <label>行高</label>
          <span class="hint">调整文本行间距</span>
        </div>
        <InputNumber
          v-model="settings.lineHeight"
          :min="1.0"
          :max="2.5"
          :step="0.1"
          :minFractionDigits="1"
          :maxFractionDigits="1"
          @update:modelValue="updateSetting"
        />
      </div>
    </div>

    <div class="setting-group">
      <h3>编辑行为</h3>

      <div class="setting-item">
        <div class="setting-label">
          <label>自动配对括号</label>
          <span class="hint">自动补全括号、引号等符号</span>
        </div>
        <InputSwitch
          v-model="settings.autoPairBrackets"
          @update:modelValue="updateSetting"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, onMounted } from 'vue'
import InputNumber from 'primevue/inputnumber'
import InputText from 'primevue/inputtext'
import InputSwitch from 'primevue/inputswitch'

const settings = reactive({
  fontSize: 16,
  fontFamily: 'system-ui',
  lineHeight: 1.6,
  autoPairBrackets: true,
})

const loadSettings = () => {
  const saved = localStorage.getItem('typster_editor_settings')
  if (saved) {
    try {
      Object.assign(settings, JSON.parse(saved))
    } catch (e) {
      console.error('Failed to parse editor settings:', e)
    }
  }
}

const updateSetting = () => {
  localStorage.setItem('typster_editor_settings', JSON.stringify(settings))
  window.dispatchEvent(new CustomEvent('editor-settings-update', {
    detail: settings
  }))
}

onMounted(() => {
  loadSettings()
})
</script>

<style scoped>
.editor-settings {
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
</style>