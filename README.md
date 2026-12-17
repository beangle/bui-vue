# @beangle/bui-vue

Shared Vue 3 UI components and style entries for Beangle front-ends, built on top of
[TDesign Vue Next](https://tdesign.tencent.com/vue-next).

- **Components**: `DataGrid`, `EmailInput`, `MobileInput`, `Select`, `SideNav`, `SignaturePad`, `UnderlineTabs`
- **Styles**: the package ships only *style entries* — components carry no SFC styles, so apps import them explicitly
- **Theme / palette / locale**: three small utility modules that persist to `localStorage` and broadcast changes via `CustomEvent`

## Install

```bash
npm i @beangle/bui-vue
```

Peer dependencies are installed by the host app: `vue@^3.5`, `tdesign-vue-next@^1.20`, `tdesign-icons-vue-next@^0.4`.

## Quick Start

Components carry no SFC styles, so style entries must be imported explicitly:

```ts
import { createApp } from 'vue'
import TDesign from 'tdesign-vue-next'
import 'tdesign-vue-next/es/style/index.css'
import '@beangle/bui-vue/styles/theme.css'

createApp(App).use(TDesign).mount('#app')
```

A typical list page — query panel plus data grid:

```vue
<script setup lang="ts">
import { DataGrid, type DataGridColumn } from '@beangle/bui-vue'
import '@beangle/bui-vue/styles/data-grid.css'
import '@beangle/bui-vue/styles/query-form.css'
import '@beangle/bui-vue/styles/workbench.css'

const columns: DataGridColumn[] = [
  { colKey: 'name', title: 'Name', width: '20%' },
  { colKey: 'ip', title: 'IP Address' },
]
const data = [{ id: 1, name: 'web33', ip: '10.0.0.1' }]
</script>

<template>
  <DataGrid row-key="id" :data="data" :columns="columns" selectable />
</template>
```

## Components

| Component | Description |
| --- | --- |
| `DataGrid` | Data table for list pages: columns, pagination, selection, row actions, configurable columns, toolbars, tree data; extra attributes are passed through to TDesign `t-table` |
| `EmailInput` | Email text field: trims the surrounding whitespace on blur; `emailFormRule()` supplies the matching TDesign form rule |
| `MobileInput` | Mobile phone field (`type="tel"`): strips spaces, dashes, parentheses and the `+86` prefix on blur; `mobileFormRule()` supplies the matching TDesign form rule |
| `Select` | TDesign select wrapper: enables input filtering automatically once options reach 5 (grouped options are counted by their children); all TDesign props and events pass through |
| `SideNav` | Side menu: collapsible groups, active leaf highlight, accordion mode, collapsed (icon-only) mode |
| `SignaturePad` | Signature panel with handwriting, a default signature loaded from the host, local image upload, `v-model` and an optional "save as default" checkbox |
| `UnderlineTabs` | Underlined tabs with `v-model`, supports disabled items |

Common `DataGrid` props: `rowKey`, `data`, `columns`, `pagination`, `selectable`, `actions`, `tree`,
`loadingMode`, `toolbarPlacement`, `bottomToolbarThreshold`, `columnConfigurable`, `sort`.

## Email and Mobile Inputs

Both controls are text-only wrappers around TDesign `t-input`, so they carry no styles.
They take their copy from the host so the package stays i18n-free: the placeholder is a
prop, and the validation messages belong to the rules you build.

```vue
<script setup lang="ts">
import { EmailInput, MobileInput, emailFormRule, mobileFormRule } from '@beangle/bui-vue'

const rules = {
  email: [emailFormRule('Enter a valid email address')],
  mobile: [mobileFormRule('Enter an 11-digit mobile number')],
}
</script>

<template>
  <EmailInput v-model="form.email" placeholder="name@example.com" />
  <MobileInput v-model="form.mobile" placeholder="Mobile number" maxlength="20" />
</template>
```

`normalizeEmail()` / `normalizeMobile()` are exported too, for hosts that need the same
normalisation before comparing or sending values.

## Select

`Select` behaves like TDesign `t-select` but turns on `filterable` when the option count reaches
`filterMinOptions` (default `5`). Asynchronous option loading is handled reactively, and explicit
`filterable` still overrides the automatic rule.

```vue
<script setup lang="ts">
import { Select } from '@beangle/bui-vue'
</script>

<template>
  <Select v-model="departmentId" :options="departments" placeholder="请输入院系名称" clearable />
</template>
```

## Style Entries

| Entry | Purpose |
| --- | --- |
| `styles/theme.css` | Base theme variables, including dark mode |
| `styles/table.css` | Compact table utility class `.table-mini` |
| `styles/data-grid.css` | Styles for `DataGrid`, plus classic BUI grid palette defaults |
| `styles/query-form.css` | List-page query panel `.query-panel` |
| `styles/workbench.css` | List-page workbench frame, pairs with the query panel |
| `styles/form-grid.css` | Responsive 1–4 column admin form grid `.bui-form-grid` |
| `styles/drawer-form.css` | Compact form inside drawers `.drawer-form` |
| `styles/signature-pad.css` | Styles for `SignaturePad` |
| `styles/underline-tabs.css` | Styles for `UnderlineTabs` |
| `styles/side-nav.css` | Styles for `SideNav` |

## SignaturePad

`SignaturePad` is platform neutral: it only depends on Vue, not on TDesign or Vant. The host
provides the default signature URL/data URL and decides where a checked `saveAsDefault` is
persisted. The component only emits the intent:

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { SignaturePad } from '@beangle/bui-vue'
import '@beangle/bui-vue/styles/signature-pad.css'

const signature = ref('')
const saveAsDefault = ref(false)
const defaultSignature = ref('')
</script>

<template>
  <SignaturePad
    v-model="signature"
    v-model:save-as-default="saveAsDefault"
    :default-signature="defaultSignature"
  />
</template>
```

The compact action bar sits below the canvas. "Save as default" stays on the left and appears after
handwriting or uploading an image; the existing-signature thumbnail, upload and clear actions stay
on the right. Switching to the default signature or clearing the canvas resets the checkbox.

## Theme, Palette and Locale

```ts
import {
  // Theme: light / dark, written to <html theme-mode>
  applyThemeMode, getStoredTheme, setStoredThemeAndNotify, onThemeChange,
  // Palette: expose portal colors as --bui-* custom properties
  applyPaletteVars, getStoredPalette, applyStoredPaletteIfPresent, normalizePalette,
  // Locale: zh-CN / en-US
  getStoredLocale, setStoredLocaleAndNotify, onLocaleChange, normalizeLocale,
} from '@beangle/bui-vue'
```

## Development

```bash
pnpm install
pnpm test        # vitest
pnpm typecheck   # vue-tsc --noEmit
pnpm build       # outputs dist/
```

## Releasing

Releasing is handled outside this repository by the generic scripts in `~/bin`:

- `npm-release.sh` — stable releases: merge develop into main, tag, publish, then bump develop to the next version
- `npm-release-dev.sh` — dev previews `X.Y.Z-dev.<UTC timestamp>` published against a local registry proxy (no VCS operations)

## License

[GPL-3.0-or-later](./LICENSE)
