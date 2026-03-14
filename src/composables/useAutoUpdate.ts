import { ref, watch } from 'vue'
import { useSettingsStore } from '../store/settings-store'

// 注意：@tauri-apps/plugin-updater 可能在构建时才可用
// 在开发环境中，这个插件可能不工作
type TauriUpdateInfo = { available: boolean; version: string; date: string; body: string; downloadAndInstall: (cb?: (e: any) => void) => Promise<void> }
let check: (() => Promise<TauriUpdateInfo | null>) | null = null
let ask: ((message: string, options?: any) => Promise<boolean>) | null = null

// 动态导入 Tauri 插件（仅在构建环境可用）
const loadUpdaterPlugin = async () => {
  try {
    const updater = await import('@tauri-apps/plugin-updater')
    check = updater.check as (() => Promise<TauriUpdateInfo | null>)
    const dialog = await import('@tauri-apps/plugin-dialog')
    ask = dialog.ask
    return true
  } catch (e) {
    console.warn('Updater plugin not available:', e)
    return false
  }
}

export interface UpdateInfo {
  available: boolean
  version?: string
  date?: string
  body?: string
}

export function useAutoUpdate() {
  const settingsStore = useSettingsStore()

  const isChecking = ref(false)
  const updateAvailable = ref(false)
  const updateInfo = ref<UpdateInfo | null>(null)
  const isDownloading = ref(false)
  const isDownloaded = ref(false)
  const downloadProgress = ref(0)
  const lastChecked = ref<Date | null>(null)

  // 监听自动更新设置变化
  watch(() => settingsStore.about.autoUpdateEnabled, (enabled) => {
    if (enabled && !lastChecked.value) {
      // 首次启用时，延迟检查更新
      setTimeout(() => {
        checkForUpdates(false)
      }, 5000)
    }
  })

  // 检查更新
  const checkForUpdates = async (showNotification = false): Promise<UpdateInfo | null> => {
    if (!check) {
      const loaded = await loadUpdaterPlugin()
      if (!loaded) {
        console.warn('Updater plugin not loaded')
        return null
      }
    }

    if (isChecking.value) return null

    isChecking.value = true

    try {
      if (!check) {
        const loaded = await loadUpdaterPlugin()
        if (!loaded) {
          console.warn('Updater plugin not loaded')
          return null
        }
      }

      const update = await check!()
      lastChecked.value = new Date()

      if (update?.available) {
        updateAvailable.value = true
        updateInfo.value = {
          available: true,
          version: update.version,
          date: update.date,
          body: update.body,
        }

        console.log('Update available:', updateInfo.value)

        // 如果需要显示通知，询问用户
        if (showNotification && ask) {
          const shouldUpdate = await ask(
            `发现新版本 ${update.version}，是否立即下载并安装？`,
            { title: '更新可用', kind: 'info' }
          )

          if (shouldUpdate) {
            await downloadAndInstallUpdate(update)
          }
        }
      } else {
        if (showNotification) {
          console.log('No updates available')
        }
      }

      return updateInfo.value
    } catch (error) {
      console.error('更新检查失败:', error)
      return null
    } finally {
      isChecking.value = false
    }
  }

  // 下载并安装更新
  const downloadAndInstallUpdate = async (update: any) => {
    isDownloading.value = true
    downloadProgress.value = 0

    try {
      // 下载并安装更新，带进度回调
      await update.downloadAndInstall((event: any) => {
        switch (event.event) {
          case 'Started':
            downloadProgress.value = 0
            break
          case 'Progress':
            const total = event.data.contentLength || 1
            const downloaded = (event.data.chunkLength || 0)
            // 简单的进度估算
            downloadProgress.value = Math.min(95, downloadProgress.value + (downloaded / total) * 100)
            break
          case 'Finished':
            downloadProgress.value = 100
            break
        }
      })

      isDownloaded.value = true

      // 提示用户重启
      if (ask) {
        await ask(
          '更新已下载完成，请重启应用以完成更新。',
          { title: '更新就绪', kind: 'info' }
        )
      }
    } catch (error) {
      console.error('更新安装失败:', error)
      isDownloading.value = false
      downloadProgress.value = 0
    }
  }

  // 初始化自动更新检查
  const initAutoUpdate = (delaySeconds = 5) => {
    // 延迟检查更新，避免启动时卡顿
    setTimeout(() => {
      // 只在启用自动更新时检查
      if (settingsStore.about.autoUpdateEnabled) {
        checkForUpdates(false)
      }
    }, delaySeconds * 1000)
  }

  return {
    isChecking,
    updateAvailable,
    updateInfo,
    isDownloading,
    isDownloaded,
    downloadProgress,
    lastChecked,
    checkForUpdates,
    downloadAndInstallUpdate,
    initAutoUpdate,
  }
}
