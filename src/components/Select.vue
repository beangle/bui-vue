<template>
  <t-select
    v-bind="$attrs"
    :options="options"
    :filterable="resolvedFilterable"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Select as TSelect, type SelectOption } from 'tdesign-vue-next'
import { countSelectOptions, DEFAULT_SELECT_FILTER_MIN_OPTIONS } from './select'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    options?: SelectOption[]
    /** 不传时按选项数量自动判断；显式传入时可覆盖自动规则。 */
    filterable?: boolean
    /** 达到该选项数量后默认启用筛选。 */
    filterMinOptions?: number
  }>(),
  {
    options: () => [],
    filterable: undefined,
    filterMinOptions: DEFAULT_SELECT_FILTER_MIN_OPTIONS,
  },
)

const resolvedFilterable = computed(
  () => props.filterable ?? countSelectOptions(props.options) >= props.filterMinOptions,
)
</script>
