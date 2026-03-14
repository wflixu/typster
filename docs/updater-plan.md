# Auto-Update Implementation Plan for Typster

## Context

Typster 需要实现自动更新功能，包括：
1. 在设置页面添加 "关于" 页面，显示应用信息（名称、版本、图标、GitHub 链接）
2. 提供自动更新开关、更新状态显示和检查更新按钮
3. 应用启动时自动检查更新
4. 支持通过 GitHub Releases 分发更新（**仅支持 macOS**）
5. 当有新版本时，用户可以下载、安装并重启

参考实现：xiaolai/vmark 仓库的更新功能。

**用户选择：**
- 平台支持：仅 macOS（Windows 保留开发构建但不支持自动更新）
- 代码签名：稍后配置（先用未签名版本测试）
- 版本号来源：tauri.conf.json

## Current State Analysis

### Already Implemented
- `tauri-plugin-updater = "2"` 在 Cargo.toml 中已安装
- `tauri.conf.json` 已配置 updater 端点和公钥
- `src/composables/useAutoUpdate.ts` 已存在核心更新逻辑

### Missing Pieces
- `@tauri-apps/plugin-updater` JS 包未安装
- `lib.rs` 未初始化 updater 插件
- `capabilities/default.json` 缺少 updater 权限
- 缺少 About 设置页面
- GitHub Actions 只支持 Windows，缺少 macOS 支持
- `useAutoUpdate.ts` 未被任何组件使用

---

## Implementation Plan

### Step 1: Install Frontend Dependency

**File:** `package.json`

```bash
pnpm add @tauri-apps/plugin-updater
```

### Step 2: Initialize Updater Plugin in Rust Backend

**File:** `src-tauri/src/lib.rs` (line 28-31)

```rust
// Before:
tauri::Builder::default()
    .plugin(tauri_plugin_fs::init())
    .plugin(tauri_plugin_dialog::init())

// After:
tauri::Builder::default()
    .plugin(tauri_plugin_fs::init())
    .plugin(tauri_plugin_dialog::init())
    .plugin(tauri_plugin_updater::Builder::new().build())
```

### Step 3: Add Updater Permissions

**File:** `src-tauri/capabilities/default.json`

Add to `permissions` array:
```json
"updater:default"
```

### Step 4: Extend Settings Store

**File:** `src/store/settings-store.ts`

Add new interface:
```typescript
export interface AboutSettings {
  autoUpdateEnabled: boolean
}
```

Extend Settings interface and add default settings, watch persistence, and update method.

### Step 5: Enhance useAutoUpdate Composable

**File:** `src/composables/useAutoUpdate.ts`

Enhance existing composable with:
- Download progress tracking (`downloadProgress` ref)
- Integration with settings store for auto-update toggle
- Better error messages

### Step 6: Create AboutSettings.vue Component

**File:** `src/pages/settings/AboutSettings.vue` (NEW)

Component structure:
- App info section (icon, name, version, GitHub link)
- Auto-update toggle switch
- Update status display (checking, available, downloading, up-to-date)
- Check for updates button
- Download and install button (when update available)
- Release notes preview

### Step 7: Update Settings.vue

**File:** `src/pages/settings/Settings.vue`

1. Import `AboutSettings.vue`
2. Add new tab to `tabs` array:
```typescript
{
  id: 'about',
  label: '关于',
  icon: '<svg>...</svg>'  // info circle icon
}
```
3. Add conditional render: `<AboutSettings v-if="activeTab === 3" />`

### Step 8: Initialize Auto-Update on Startup

**File:** `src/App.vue`

```typescript
import { useAutoUpdate } from "./composables/useAutoUpdate"
import { onMounted } from "vue"

const { initAutoUpdate } = useAutoUpdate()

onMounted(() => {
  initAutoUpdate(5)  // Check 5 seconds after startup
})
```

### Step 9: Create Release GitHub Actions Workflow

**File:** `.github/workflows/release.yml` (NEW)

Trigger: Push tags matching `v*`

Build target:
- `macos-latest` with `--target universal-apple-darwin` (for auto-update)

Include:
- Rust toolchain setup with cross-compilation targets for macOS
- pnpm setup
- Code signing for macOS (optional - can be added later when certificate is ready)
- Automatic release creation with `tauri-apps/tauri-action@v0`

```yaml
name: Release

on:
  push:
    tags:
      - 'v*'

jobs:
  build-tauri:
    permissions:
      contents: write
    runs-on: macos-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: 20

      - name: Install pnpm
        uses: pnpm/action-setup@v2
        with:
          version: 9

      - name: Install Rust Stable
        uses: dtolnay/rust-toolchain@stable
        with:
          targets: aarch64-apple-darwin,x86_64-apple-darwin

      - name: Cache Cargo
        uses: actions/cache@v4
        with:
          path: |
            ~/.cargo/registry
            ~/.cargo/git
            target
          key: ${{ runner.os }}-cargo-${{ hashFiles('**/Cargo.lock') }}

      - name: Install Frontend Dependencies
        run: pnpm install --frozen-lockfile

      - name: Build Tauri App
        uses: tauri-apps/tauri-action@v0
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          # macOS signing (configure these secrets when certificate is ready)
          # APPLE_CERTIFICATE: ${{ secrets.APPLE_CERTIFICATE }}
          # APPLE_CERTIFICATE_PASSWORD: ${{ secrets.APPLE_CERTIFICATE_PASSWORD }}
          # APPLE_SIGNING_IDENTITY: ${{ secrets.APPLE_SIGNING_IDENTITY }}
          # APPLE_ID: ${{ secrets.APPLE_ID }}
          # APPLE_PASSWORD: ${{ secrets.APPLE_PASSWORD }}
          # APPLE_TEAM_ID: ${{ secrets.APPLE_TEAM_ID }}
        with:
          tagName: ${{ github.ref_name }}
          releaseName: 'Typster ${{ github.ref_name }}'
          releaseBody: 'See release notes below.'
          releaseDraft: false
          prerelease: false
          args: --target universal-apple-darwin
```

### Step 10: Update Development Build Workflow

**File:** `.github/workflows/build-pkg.yml`

Update platform to macOS only:
```yaml
matrix:
  platform: [macos-latest]
```

---

## Files to Modify

| File | Action | Priority |
|------|--------|----------|
| `package.json` | Add `@tauri-apps/plugin-updater` | High |
| `src-tauri/src/lib.rs` | Add `.plugin(tauri_plugin_updater::Builder::new().build())` | High |
| `src-tauri/capabilities/default.json` | Add `"updater:default"` permission | High |
| `src/store/settings-store.ts` | Add AboutSettings interface and methods | Medium |
| `src/composables/useAutoUpdate.ts` | Add download progress, settings integration | Medium |
| `src/pages/settings/AboutSettings.vue` | Create new component | Medium |
| `src/pages/settings/Settings.vue` | Add About tab | Medium |
| `src/App.vue` | Add initAutoUpdate() call | Medium |
| `.github/workflows/release.yml` | Create new release workflow | Medium |
| `.github/workflows/build-pkg.yml` | Add macOS to matrix | Low |

---

## Verification

1. **Development Testing:**
   ```bash
   pnpm install
   pnpm start
   ```
   - Verify app starts without errors
   - Navigate to Settings > About
   - Check UI displays correctly

2. **Build Testing:**
   ```bash
   pnpm pack
   ```
   - Verify build completes for macOS

3. **Update Flow Testing:**
   - Click "Check for Updates" button
   - Verify update check runs (may show "no updates" in dev)
   - Test auto-update toggle persistence

4. **GitHub Actions Testing:**
   - Create a test tag: `git tag v0.12.2-test && git push --tags`
   - Verify workflow runs and creates release
   - Check `latest.json` is generated correctly

---

## Notes

- macOS 代码签名需要 Apple Developer 证书，可稍后配置
- 当前实现使用未签名版本测试，签名 secrets 已在 workflow 中注释
- 现有 minisign 公钥在 `tauri.conf.json` 中已配置
- 版本号来源于 `tauri.conf.json` 的 `version` 字段
- GitHub 仓库：wflixu/typster
- 仅支持 macOS 平台的自动更新
