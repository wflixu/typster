<template>
  <div class="about-settings">
    <h2>关于 Typster</h2>

    <!-- App Info Section -->
    <div class="app-info">
      <img src="/icon.png" alt="Typster" class="app-icon" />
      <div class="app-details">
        <h3>Typster</h3>
        <p class="version">版本 {{ appVersion }}</p>
        <a
          href="https://github.com/wflixu/typster"
          target="_blank"
          rel="noopener noreferrer"
          class="github-link"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>
          </svg>
          GitHub 仓库
        </a>
      </div>
    </div>

    <!-- Auto-Update Section -->
    <div class="setting-group">
      <h3>自动更新</h3>

      <div class="setting-item">
        <div class="setting-label">
          <label>启用自动更新</label>
          <span class="hint">应用启动时自动检查更新</span>
        </div>
        <InputSwitch
          v-model="autoUpdateEnabled"
          @update:modelValue="updateAutoUpdateSetting"
        />
      </div>
    </div>

    <!-- Update Status Section -->
    <div class="setting-group">
      <h3>更新状态</h3>

      <div class="update-status">
        <!-- Checking -->
        <div class="status-row" v-if="isChecking">
          <div class="spinner"></div>
          <span>正在检查更新...</span>
        </div>

        <!-- Downloading -->
        <div class="status-row" v-else-if="isDownloading">
          <div class="progress-container">
            <div class="progress-bar" :style="{ width: downloadProgress + '%' }"></div>
          </div>
          <span>下载更新中... {{ Math.round(downloadProgress) }}%</span>
        </div>

        <!-- Update Available -->
        <div class="status-row success" v-else-if="updateAvailable">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
            <polyline points="22 4 12 14.01 9 11.01"/>
          </svg>
          <span>发现新版本 {{ updateInfo?.version }}！</span>
        </div>

        <!-- Up to Date -->
        <div class="status-row" v-else>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="16" x2="12" y2="12"/>
            <line x1="12" y1="8" x2="12.01" y2="8"/>
          </svg>
          <span>{{ lastCheckedText }}</span>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="action-buttons">
        <Button
          label="检查更新"
          @click="handleCheckUpdates"
          :disabled="isChecking || isDownloading"
        />

        <Button
          v-if="updateAvailable"
          label="下载并安装"
          severity="success"
          @click="handleDownloadInstall"
          :disabled="isDownloading"
        />
      </div>
    </div>

    <!-- Release Notes -->
    <div class="setting-group release-notes" v-if="updateAvailable && updateInfo?.body">
      <h3>更新说明</h3>
      <div class="notes-content" v-html="formattedReleaseNotes"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import InputSwitch from 'primevue/inputswitch'
import Button from 'primevue/button'
import { useSettingsStore } from '../../store/settings-store'
import { useAutoUpdate } from '../../composables/useAutoUpdate'

const settingsStore = useSettingsStore()
const {
  isChecking,
  updateAvailable,
  updateInfo,
  isDownloading,
  downloadProgress,
  lastChecked,
  checkForUpdates,
  downloadAndInstallUpdate,
} = useAutoUpdate()

const appVersion = ref('0.12.1')
const autoUpdateEnabled = ref(settingsStore.about.autoUpdateEnabled)

// Get app version from Tauri
onMounted(async () => {
  try {
    // @ts-ignore - Tauri API available in production
    const { getVersion } = await import('@tauri-apps/api/app')
    appVersion.value = await getVersion()
  } catch {
    // Fallback to package.json version
    appVersion.value = '0.12.1'
  }
})

const lastCheckedText = computed(() => {
  if (!lastChecked.value) {
    return '点击"检查更新"按钮检查最新版本'
  }
  const time = lastChecked.value.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
  })
  return `上次检查: ${time} - 已是最新版本`
})

const formattedReleaseNotes = computed(() => {
  if (!updateInfo.value?.body) return ''
  // Simple markdown to HTML conversion
  return updateInfo.value.body
    .replace(/\n/g, '<br>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/- (.*?)(<br>|$)/g, '<li>$1</li>')
    .replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>')
})

const updateAutoUpdateSetting = () => {
  settingsStore.updateAboutSettings({ autoUpdateEnabled: autoUpdateEnabled.value })
}

const handleCheckUpdates = async () => {
  await checkForUpdates(true)
}

const handleDownloadInstall = async () => {
  if (updateInfo.value) {
    // Find the update object from checkForUpdates result
    // The downloadAndInstallUpdate expects the raw update object
    await checkForUpdates(false)
  }
}
</script>

<style scoped>
.about-settings {
  max-width: 600px;
}

h2 {
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-semibold);
  color: var(--color-fg-primary);
  margin: 0 0 var(--space-6) 0;
}

.app-info {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-4);
  background: var(--color-bg-secondary);
  border-radius: var(--radius-lg);
  margin-bottom: var(--space-6);
}

.app-icon {
  width: 64px;
  height: 64px;
  border-radius: var(--radius-md);
}

.app-details h3 {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  color: var(--color-fg-primary);
  margin: 0 0 var(--space-1) 0;
}

.app-details .version {
  font-size: var(--font-size-sm);
  color: var(--color-fg-secondary);
  margin: 0 0 var(--space-2) 0;
}

.github-link {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--font-size-sm);
  color: var(--color-accent-primary);
  text-decoration: none;
}

.github-link:hover {
  text-decoration: underline;
}

.setting-group {
  margin-bottom: var(--space-6);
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

.update-status {
  padding: var(--space-4);
  background: var(--color-bg-secondary);
  border-radius: var(--radius-md);
  margin-bottom: var(--space-4);
}

.status-row {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  color: var(--color-fg-secondary);
}

.status-row.success {
  color: var(--color-success);
}

.status-row.success svg {
  color: var(--color-success);
}

.spinner {
  width: 20px;
  height: 20px;
  border: 2px solid var(--color-border);
  border-top-color: var(--color-accent-primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.progress-container {
  flex: 1;
  height: 8px;
  background: var(--color-border);
  border-radius: var(--radius-full);
  overflow: hidden;
  max-width: 200px;
}

.progress-bar {
  height: 100%;
  background: var(--color-accent-primary);
  transition: width 0.3s ease;
}

.action-buttons {
  display: flex;
  gap: var(--space-3);
}

.release-notes {
  margin-bottom: var(--space-6);
}

.notes-content {
  padding: var(--space-4);
  background: var(--color-bg-secondary);
  border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
  line-height: 1.6;
  color: var(--color-fg-secondary);
}

.notes-content :deep(ul) {
  margin: var(--space-2) 0;
  padding-left: var(--space-4);
}

.notes-content :deep(li) {
  margin-bottom: var(--space-1);
}

.notes-content :deep(strong) {
  font-weight: var(--font-weight-semibold);
  color: var(--color-fg-primary);
}
</style>
