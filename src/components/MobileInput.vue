<template>
  <t-input
    :model-value="modelValue"
    :maxlength="maxlength"
    :readonly="readonly"
    type="tel"
    :placeholder="placeholder"
    @update:model-value="update"
    @blur="normalize"
  />
</template>

<script setup lang="ts">
import { Input as TInput } from 'tdesign-vue-next'
import { normalizeMobile } from './contact-inputs'

const props = defineProps<{
  modelValue?: string
  maxlength?: number
  readonly?: boolean
  /** 占位文案由宿主传入，包里不带 i18n 文案。 */
  placeholder?: string
}>()
const emit = defineEmits<{
  'update:modelValue': [value: string]
  blur: []
}>()

function update(value: string | number | undefined): void {
  emit('update:modelValue', value == null ? '' : String(value))
}

/** 号码里的空格、短横线和 +86 前缀只是书写习惯，离开控件时抹平再存。 */
function normalize(): void {
  const value = normalizeMobile(props.modelValue)
  if (value !== (props.modelValue ?? '')) emit('update:modelValue', value)
  emit('blur')
}
</script>
