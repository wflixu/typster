<template>
  <footer class="status-bar">
    <div class="status-left">
      <span v-if="systemStore.editingFilePath" class="file-name" :title="systemStore.editingFilePath">
        {{ getFileName(systemStore.editingFilePath) }}
      </span>
      <span v-else class="no-file">无打开文件</span>

      <transition name="fade">
        <span v-if="saveStatus" class="save-status" :class="saveStatus.type">
          {{ saveStatus.text }}
        </span>
      </transition>
    </div>

    <div class="status-center">
      <MoveBar />
    </div>

    <div class="status-right">
      <span class="stat">{{ wordCount }} 字</span>
      <span class="stat">行 {{ cursorLine }}, 列 {{ cursorCol }}</span>

      <transition name="fade">
        <span v-if="hasUnsavedChanges" class="unsaved">
          <span class="dot"></span>
          未保存
        </span>
      </transition>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, toRefs } from 'vue'
import { useSystemStoreHook } from '../../store/store'
import MoveBar from '../../components/MoveBar.vue'

const systemStore = useSystemStoreHook()
const { wordCount, cursorCol, cursorLine } = toRefs(systemStore.editingInfo)

const saveStatus = ref<{ type: 'saving' | 'saved' | 'loading' | 'error', text: string } | null>(null)
const hasUnsavedChanges = ref(false)

const handleSaveStatus = (event: CustomEvent) => {
  saveStatus.value = event.detail
  setTimeout(() => { saveStatus.value = null }, 3000)
}

const handleUnsavedChanges = (event: CustomEvent) => {
  hasUnsavedChanges.value = event.detail
}

const getFileName = (filePath: string): string => {
  return filePath.split('/').pop() || filePath
}

onMounted(() => {
  window.addEventListener('save-status', handleSaveStatus as EventListener)
  window.addEventListener('unsaved-changes', handleUnsavedChanges as EventListener)
})

onUnmounted(() => {
  window.removeEventListener('save-status', handleSaveStatus as EventListener)
  window.removeEventListener('unsaved-changes', handleUnsavedChanges as EventListener)
})
</script>

<style scoped>
.status-bar {
  height: var(--statusbar-height);
  background: var(--chrome-bg);
  border-top: 1px solid var(--chrome-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--space-4);
  font-size: var(--font-size-xs);
  color: var(--color-fg-tertiary);
}

.status-center {
  flex: 1;
  height: var(--statusbar-height);
}

.status-left,
.status-right {
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

.file-name {
  color: var(--color-fg-secondary);
  font-weight: var(--font-weight-medium);
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.no-file {
  color: var(--color-fg-muted);
}

.save-status {
  padding: 2px 6px;
  border-radius: var(--radius-sm);
  font-size: 11px;
  font-weight: var(--font-weight-medium);
}

.save-status.saving { background: var(--color-info); color: white; }
.save-status.saved { background: var(--color-success); color: white; }
.save-status.loading { background: var(--color-fg-tertiary); color: white; }
.save-status.error { background: var(--color-error); color: white; }

.stat {
  font-family: var(--font-family-code);
}

.unsaved {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  color: var(--color-warning);
  font-weight: var(--font-weight-medium);
}

.dot {
  width: 6px;
  height: 6px;
  background: var(--color-warning);
  border-radius: 50%;
  animation: pulse 2s ease-in-out infinite;
}

.fade-enter-active, .fade-leave-active { transition: opacity 0.15s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
</style>