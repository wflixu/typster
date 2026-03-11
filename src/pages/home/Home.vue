<template>
    <main>
        <div class="sidebar-wrapper" v-show="systemStore.showSidebar">
            <Sidebar />
        </div>
        <div class="main-content">
            <div class="title">
                <TitleBar />
            </div>
            <div class="editor">
                <TypstEditor />
            </div>
            <div class="status">
                <StatusBar />
            </div>
        </div>
    </main>
</template>

<script setup lang="ts">
import TypstEditor from '../typst/TypstEditor.vue'
import Sidebar from './Sidebar.vue';
import TitleBar from './TitleBar.vue'
import StatusBar from './StatusBar.vue';
import { useSystemStoreHook } from '../../store/store';

const systemStore = useSystemStoreHook()

</script>

<style scoped>
main {
  height: 100vh;
  width: 100%;
  display: flex;
  background: var(--color-bg-primary);
}

.sidebar-wrapper {
  width: var(--sidebar-width);
  flex-shrink: 0;
  background: var(--color-bg-secondary);
  border-right: 1px solid var(--color-border-light);
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
}

.title {
  height: var(--titlebar-height);
  flex-shrink: 0;
}

.editor {
  flex: 1;
  overflow: hidden;
}

.status {
  height: var(--statusbar-height);
  flex-shrink: 0;
}
</style>