<template>
  <div class="bui-signature-pad">
    <div class="bui-signature-pad__canvas-frame">
      <canvas
        ref="canvasRef"
        class="bui-signature-pad__canvas"
        role="img"
        :aria-label="text.canvasAriaLabel"
        @pointerdown="startStroke"
        @pointermove="continueStroke"
        @pointerup="endStroke"
        @pointercancel="endStroke"
      />
      <span v-if="!hasSignature" class="bui-signature-pad__placeholder">{{ text.placeholder }}</span>
    </div>

    <p v-if="errorMessage" class="bui-signature-pad__error">{{ errorMessage }}</p>
    <div class="bui-signature-pad__toolbar">
      <label v-if="canSaveAsDefault" class="bui-signature-pad__save-default">
        <input type="checkbox" :checked="saveAsDefault" @change="onSaveAsDefaultChange" />
        <span>{{ text.saveAsDefault }}</span>
      </label>
      <div class="bui-signature-pad__toolbar-actions">
        <button
          v-if="defaultSignature"
          type="button"
          class="bui-signature-pad__button bui-signature-pad__default-action"
          :class="{ 'is-active': activeSource === 'default' }"
          :title="text.useDefault"
          :aria-label="text.useDefault"
          @click="useDefault"
        >
          <img :src="defaultSignature" alt="" />
        </button>
        <button v-if="allowUpload" type="button" class="bui-signature-pad__button" @click="chooseFile">
          {{ text.upload }}
        </button>
        <button
          type="button"
          class="bui-signature-pad__clear"
          :disabled="!hasSignature"
          @click="clear"
        >
          {{ text.clear }}
        </button>
      </div>
    </div>
    <input
      v-if="allowUpload"
      ref="fileInputRef"
      class="bui-signature-pad__file-input"
      type="file"
      :accept="accept"
      @change="handleFileChange"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import type { SignaturePadSource, SignaturePadTexts } from './signature-pad'

const DEFAULT_TEXTS: SignaturePadTexts = {
  useDefault: '使用已有签名',
  upload: '上传图片',
  clear: '清空重签',
  saveAsDefault: '保存为默认',
  placeholder: '请在此处手写签名',
  canvasAriaLabel: '签名区域',
  imageTypeError: '请选择 PNG、JPG 等图片文件',
  imageSizeError: '签名图片不能超过 {size}',
  imageReadError: '图片读取失败',
  imageLoadError: '图片读取失败，请更换图片后重试',
  canvasNotReadyError: '签名区域未就绪',
  defaultLoadError: '默认签名加载失败',
  signatureLoadError: '签名加载失败',
}

const props = withDefaults(
  defineProps<{
    modelValue?: string
    defaultSignature?: string
    saveAsDefault?: boolean
    width?: number
    height?: number
    lineWidth?: number
    lineColor?: string
    allowUpload?: boolean
    showSaveDefault?: boolean
    accept?: string
    maxFileSize?: number
    texts?: Partial<SignaturePadTexts>
  }>(),
  {
    modelValue: '',
    defaultSignature: '',
    saveAsDefault: false,
    width: 720,
    height: 220,
    lineWidth: 4,
    lineColor: '#1f2937',
    allowUpload: true,
    showSaveDefault: true,
    accept: 'image/png,image/jpeg,image/webp,image/bmp',
    maxFileSize: 8 * 1024 * 1024,
    texts: () => ({}),
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'update:saveAsDefault': [value: boolean]
  'source-change': [source: SignaturePadSource]
}>()

const text = computed<SignaturePadTexts>(() => ({ ...DEFAULT_TEXTS, ...props.texts }))
const canvasRef = ref<HTMLCanvasElement | null>(null)
const fileInputRef = ref<HTMLInputElement | null>(null)
const hasSignature = ref(Boolean(props.modelValue))
const activeSource = ref<SignaturePadSource>('')
const errorMessage = ref('')
let context: CanvasRenderingContext2D | null = null
let drawing = false
let lastPoint: { x: number; y: number } | null = null
let lastEmitted = props.modelValue
let drawRequest = 0

const canSaveAsDefault = computed(
  () =>
    props.showSaveDefault &&
    hasSignature.value &&
    (activeSource.value === 'draw' || activeSource.value === 'upload'),
)

function pointFromEvent(event: PointerEvent): { x: number; y: number } | null {
  const canvas = canvasRef.value
  if (!canvas) return null
  const rect = canvas.getBoundingClientRect()
  if (!rect.width || !rect.height) return null
  return {
    x: ((event.clientX - rect.left) * canvas.width) / rect.width,
    y: ((event.clientY - rect.top) * canvas.height) / rect.height,
  }
}

function startStroke(event: PointerEvent): void {
  if (event.pointerType === 'mouse' && event.button !== 0) return
  const canvas = canvasRef.value
  const point = pointFromEvent(event)
  if (!canvas || !context || !point) return

  event.preventDefault()
  try {
    canvas.setPointerCapture(event.pointerId)
  } catch {
    // 部分旧浏览器不支持指针捕获，不影响普通绘制。
  }

  drawing = true
  lastPoint = point
  hasSignature.value = true
  activeSource.value = 'draw'
  errorMessage.value = ''
  drawRequest += 1
  context.beginPath()
  context.fillStyle = props.lineColor
  context.arc(point.x, point.y, props.lineWidth / 2, 0, Math.PI * 2)
  context.fill()
}

function continueStroke(event: PointerEvent): void {
  if (!drawing || !context || !lastPoint) return
  const point = pointFromEvent(event)
  if (!point) return

  event.preventDefault()
  context.beginPath()
  context.moveTo(lastPoint.x, lastPoint.y)
  context.lineTo(point.x, point.y)
  context.stroke()
  lastPoint = point
}

function endStroke(event: PointerEvent): void {
  if (!drawing) return
  event.preventDefault()
  drawing = false
  lastPoint = null
  commitSignature()
}

function commitSignature(): void {
  const canvas = canvasRef.value
  if (!canvas || !hasSignature.value) return
  lastEmitted = canvas.toDataURL('image/png')
  emit('update:modelValue', lastEmitted)
}

function resetCanvas(): void {
  const canvas = canvasRef.value
  if (!canvas || !context) return
  context.clearRect(0, 0, canvas.width, canvas.height)
  hasSignature.value = false
  activeSource.value = ''
  drawing = false
  lastPoint = null
}

function clear(): void {
  drawRequest += 1
  resetCanvas()
  lastEmitted = ''
  errorMessage.value = ''
  emit('update:modelValue', '')
}

function onSaveAsDefaultChange(event: Event): void {
  emit('update:saveAsDefault', (event.target as HTMLInputElement).checked)
}

function formatSize(bytes: number): string {
  const megabytes = bytes / (1024 * 1024)
  return Number.isInteger(megabytes) ? `${megabytes}MB` : `${megabytes.toFixed(1)}MB`
}

function drawImage(dataUrl: string, source: SignaturePadSource): Promise<void> {
  const canvas = canvasRef.value
  if (!canvas || !context) return Promise.reject(new Error(text.value.canvasNotReadyError))
  const requestId = ++drawRequest

  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => {
      if (requestId !== drawRequest) {
        resolve()
        return
      }
      if (!image.width || !image.height) {
        reject(new Error(text.value.imageLoadError))
        return
      }

      const padding = 8
      const maxWidth = Math.max(canvas.width - padding * 2, 1)
      const maxHeight = Math.max(canvas.height - padding * 2, 1)
      const scale = Math.min(maxWidth / image.width, maxHeight / image.height, 1)
      const drawWidth = image.width * scale
      const drawHeight = image.height * scale
      const x = (canvas.width - drawWidth) / 2
      const y = (canvas.height - drawHeight) / 2

      resetCanvas()
      context?.drawImage(image, x, y, drawWidth, drawHeight)
      hasSignature.value = true
      activeSource.value = source
      errorMessage.value = ''
      commitSignature()
      resolve()
    }
    image.onerror = () => {
      if (requestId === drawRequest) reject(new Error(text.value.imageLoadError))
      else resolve()
    }
    image.src = dataUrl
  })
}

async function useDefault(): Promise<void> {
  if (!props.defaultSignature) return
  try {
    await drawImage(props.defaultSignature, 'default')
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : text.value.defaultLoadError
  }
}

function chooseFile(): void {
  if (!props.allowUpload) return
  fileInputRef.value?.click()
}

async function handleFileChange(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  if (!file.type.startsWith('image/')) {
    errorMessage.value = text.value.imageTypeError
    return
  }
  if (file.size > props.maxFileSize) {
    errorMessage.value = text.value.imageSizeError.replace('{size}', formatSize(props.maxFileSize))
    return
  }

  try {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result || ''))
      reader.onerror = () => reject(new Error(text.value.imageReadError))
      reader.readAsDataURL(file)
    })
    await drawImage(dataUrl, 'upload')
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : text.value.imageReadError
  }
}

function setupCanvas(): void {
  const canvas = canvasRef.value
  if (!canvas) return
  canvas.width = props.width
  canvas.height = props.height
  context = canvas.getContext('2d')
  if (context) {
    context.lineCap = 'round'
    context.lineJoin = 'round'
    context.strokeStyle = props.lineColor
    context.fillStyle = props.lineColor
    context.lineWidth = props.lineWidth
  }
}

watch(
  () => props.modelValue,
  (value) => {
    if (!value) {
      drawRequest += 1
      if (hasSignature.value) resetCanvas()
      lastEmitted = ''
      return
    }
    if (value !== lastEmitted) {
      void drawImage(value, value === props.defaultSignature ? 'default' : 'draw').catch((error: unknown) => {
        errorMessage.value = error instanceof Error ? error.message : text.value.signatureLoadError
      })
    }
  },
)

watch(activeSource, (source) => {
  emit('source-change', source)
  if (source !== 'draw' && source !== 'upload' && props.saveAsDefault) {
    emit('update:saveAsDefault', false)
  }
})

watch(
  [() => props.lineWidth, () => props.lineColor],
  () => {
    if (!context) return
    context.lineWidth = props.lineWidth
    context.strokeStyle = props.lineColor
    context.fillStyle = props.lineColor
  },
)

watch([() => props.width, () => props.height], () => {
  setupCanvas()
  if (props.modelValue) {
    void drawImage(props.modelValue, props.modelValue === props.defaultSignature ? 'default' : 'draw').catch(
      (error: unknown) => {
        errorMessage.value = error instanceof Error ? error.message : text.value.signatureLoadError
      },
    )
  } else {
    resetCanvas()
  }
})

onMounted(() => {
  setupCanvas()
  if (props.modelValue) {
    void drawImage(props.modelValue, props.modelValue === props.defaultSignature ? 'default' : 'draw').catch(
      (error: unknown) => {
        errorMessage.value = error instanceof Error ? error.message : text.value.signatureLoadError
      },
    )
  }
})

defineExpose({ clear, useDefault })
</script>

<!-- 样式在 src/styles/signature-pad.css（库只导出样式入口，消费端显式引入）。 -->
