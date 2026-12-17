<template>
  <t-input
    :model-value="modelValue"
    :maxlength="maxlength"
    :readonly="readonly"
    :placeholder="placeholder"
    @update:model-value="update"
    @blur="trim"
  />
</template>

<script setup lang="ts">
import { Input as TInput } from 'tdesign-vue-next'
import { normalizeEmail } from './contact-inputs'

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

/** 复制粘贴来的地址常带首尾空格，离开控件时去掉，别把空格存进库。 */
function trim(): void {
  const value = normalizeEmail(props.modelValue)
  if (value !== (props.modelValue ?? '')) emit('update:modelValue', value)
  emit('blur')
}
</script>
