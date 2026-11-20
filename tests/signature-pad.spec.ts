import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SignaturePad from '../src/components/SignaturePad.vue'

const signatureDataUrl = 'data:image/png;base64,c2lnbmF0dXJl'

let context: CanvasRenderingContext2D

beforeEach(() => {
  context = {
    arc: vi.fn(),
    beginPath: vi.fn(),
    clearRect: vi.fn(),
    drawImage: vi.fn(),
    fill: vi.fn(),
    lineTo: vi.fn(),
    moveTo: vi.fn(),
    stroke: vi.fn(),
    fillStyle: '#1f2937',
    lineCap: 'round',
    lineJoin: 'round',
    lineWidth: 4,
    strokeStyle: '#1f2937',
  } as unknown as CanvasRenderingContext2D

  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context)
  vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue(signatureDataUrl)
  vi.spyOn(HTMLCanvasElement.prototype, 'getBoundingClientRect').mockReturnValue({
    bottom: 220,
    height: 220,
    left: 0,
    right: 720,
    top: 0,
    width: 720,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  } as DOMRect)
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

async function firePointer(wrapper: ReturnType<typeof mount>, type: string, clientX: number, clientY: number) {
  const event = new Event(type, { bubbles: true, cancelable: true })
  Object.defineProperties(event, {
    button: { value: 0 },
    clientX: { value: clientX },
    clientY: { value: clientY },
    pointerId: { value: 1 },
    pointerType: { value: 'touch' },
  })
  wrapper.find('canvas').element.dispatchEvent(event)
  await nextTick()
}

async function drawStroke(wrapper: ReturnType<typeof mount>) {
  await firePointer(wrapper, 'pointerdown', 20, 20)
  await firePointer(wrapper, 'pointermove', 40, 40)
  await firePointer(wrapper, 'pointerup', 40, 40)
}

describe('SignaturePad', () => {
  it('有默认签名时展示缩略图，并可载入为当前签名', async () => {
    class MockImage {
      onerror: (() => void) | null = null
      onload: (() => void) | null = null
      height = 48
      width = 160

      set src(_value: string) {
        queueMicrotask(() => this.onload?.())
      }
    }
    vi.stubGlobal('Image', MockImage)

    const wrapper = mount(SignaturePad, {
      props: { defaultSignature: 'data:image/png;base64,ZGVmYXVsdA==', saveAsDefault: true },
    })

    expect(wrapper.find('.bui-signature-pad__default-action img').attributes('src')).toBe(
      'data:image/png;base64,ZGVmYXVsdA==',
    )

    await wrapper.find('.bui-signature-pad__default-action').trigger('click')

    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([signatureDataUrl])
    expect(wrapper.emitted('source-change')?.at(-1)).toEqual(['default'])
    expect(wrapper.emitted('update:saveAsDefault')?.at(-1)).toEqual([false])
  })

  it('手写后提交签名，并显示“保存为默认”', async () => {
    const wrapper = mount(SignaturePad)
    expect(wrapper.find('.bui-signature-pad__save-default').exists()).toBe(false)

    await drawStroke(wrapper)

    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([signatureDataUrl])
    expect(wrapper.emitted('source-change')?.at(-1)).toEqual(['draw'])
    expect(wrapper.find('.bui-signature-pad__save-default').exists()).toBe(true)

    await wrapper.find('.bui-signature-pad__save-default input[type="checkbox"]').setValue(true)
    expect(wrapper.emitted('update:saveAsDefault')?.at(-1)).toEqual([true])
  })

  it('上传图片后也显示“保存为默认”', async () => {
    class MockImage {
      onerror: (() => void) | null = null
      onload: (() => void) | null = null
      height = 48
      width = 160

      set src(_value: string) {
        queueMicrotask(() => this.onload?.())
      }
    }
    class MockFileReader {
      onerror: (() => void) | null = null
      onload: (() => void) | null = null
      result: string | ArrayBuffer | null = signatureDataUrl

      readAsDataURL(_blob: Blob): void {
        queueMicrotask(() => this.onload?.())
      }
    }
    vi.stubGlobal('Image', MockImage)
    vi.stubGlobal('FileReader', MockFileReader)

    const wrapper = mount(SignaturePad)
    const input = wrapper.find('input[type="file"]')
    const file = new File(['signature'], 'signature.png', { type: 'image/png' })
    Object.defineProperty(input.element, 'files', { value: [file] })

    await input.trigger('change')
    await flushPromises()

    expect(wrapper.emitted('source-change')?.at(-1)).toEqual(['upload'])
    expect(wrapper.find('.bui-signature-pad__save-default').exists()).toBe(true)
  })

  it('清空后取消签名和“保存为默认签名”', async () => {
    const wrapper = mount(SignaturePad, { props: { saveAsDefault: true } })

    await drawStroke(wrapper)
    await wrapper.find('.bui-signature-pad__clear').trigger('click')

    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([''])
    expect(wrapper.emitted('update:saveAsDefault')?.at(-1)).toEqual([false])
    expect(wrapper.find('.bui-signature-pad__save-default').exists()).toBe(false)
  })

  it('allowUpload=false 时不渲染上传入口', () => {
    const wrapper = mount(SignaturePad, { props: { allowUpload: false } })

    expect(wrapper.findAll('button').some((button) => button.text() === '上传图片')).toBe(false)
    expect(wrapper.find('input[type="file"]').exists()).toBe(false)
  })

  it('showSaveDefault=false 时手写后也不显示保存选项', async () => {
    const wrapper = mount(SignaturePad, { props: { showSaveDefault: false } })

    await drawStroke(wrapper)

    expect(wrapper.find('.bui-signature-pad__save-default').exists()).toBe(false)
  })
})
