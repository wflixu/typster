<template>
  <header class="title-bar">
    <div class="title-bar-left">
      <!-- macOS 红绿灯按钮区域，留空 -->
    </div>

    <div class="title-bar-center">
      <span class="document-title">{{ editingFileName }}</span>
      <span v-if="hasUnsavedChanges" class="unsaved-dot"></span>
    </div>

    <div class="title-bar-right">
      <button
        class="toolbar-btn"
        @click="systemStore.toggleShowSidebar()"
        :title="systemStore.showSidebar ? '隐藏侧边栏' : '显示侧边栏'"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="3" width="7" height="7" rx="1"/>
          <rect x="14" y="3" width="7" height="7" rx="1"/>
          <rect x="3" y="14" width="7" height="7" rx="1"/>
          <rect x="14" y="14" width="7" height="7" rx="1"/>
        </svg>
      </button>
      <button class="toolbar-btn" @click="openSettings" title="设置">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="3"/>
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
        </svg>
      </button>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useSystemStoreHook } from '../../store/store'

const router = useRouter()
const systemStore = useSystemStoreHook()

const hasUnsavedChanges = ref(false)

const editingFileName = computed(() => {
  const path = systemStore.editingFilePath
  if (path) {
    return path.split('/').pop() || '未命名'
  }
  return '未命名'
})

const openSettings = () => {
  router.push('/settings')
}

const handleUnsavedChanges = (event: CustomEvent) => {
  hasUnsavedChanges.value = event.detail
}

onMounted(() => {
  window.addEventListener('unsaved-changes', handleUnsavedChanges as EventListener)
})

onUnmounted(() => {
  window.removeEventListener('unsaved-changes', handleUnsavedChanges as EventListener)
})
</script>

<style scoped>
.title-bar {
  height: var(--titlebar-height);
  background: var(--chrome-bg);
  border-bottom: 1px solid var(--chrome-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--space-3);
  user-select: none;
}

.title-bar-left {
  width: 80px;
}

.title-bar-right {
  display: flex;
  align-items: center;
  gap: var(--space-1);
}

.title-bar-center {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
}

.document-title {
  font-size: var(--font-size-base);
  font-weight: var(--font-weight-medium);
  color: var(--color-fg-secondary);
  max-width: 300px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.unsaved-dot {
  width: 8px;
  height: 8px;
  background: var(--color-accent-primary);
  border-radius: 50%;
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.toolbar-btn {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  border-radius: var(--radius-sm);
  color: var(--color-fg-tertiary);
  cursor: pointer;
  transition: all 0.15s;
}

.toolbar-btn:hover {
  background: var(--color-bg-hover);
  color: var(--color-fg-primary);
}
</style>