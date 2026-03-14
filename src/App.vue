<script setup lang="ts">
import PageLoading from "./components/PageLoading.vue";
import { useSystemStoreHook } from "./store/store";
import { useAutoUpdate } from "./composables/useAutoUpdate";
import { onMounted } from "vue";

const systemStore = useSystemStoreHook();
const { initAutoUpdate } = useAutoUpdate();

onMounted(() => {
  // Initialize auto-update check 5 seconds after startup
  initAutoUpdate(5);
});
</script>

<template>
    <PageLoading v-if="systemStore.loading"></PageLoading>
    <router-view></router-view>
</template>

<style scoped></style>
