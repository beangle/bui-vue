export type SignaturePadSource = '' | 'draw' | 'default' | 'upload'

/**
 * 签名组件文案。宿主可只覆盖需要翻译的字段。
 */
export interface SignaturePadTexts {
  useDefault: string
  upload: string
  clear: string
  saveAsDefault: string
  placeholder: string
  canvasAriaLabel: string
  imageTypeError: string
  imageSizeError: string
  imageReadError: string
  imageLoadError: string
  canvasNotReadyError: string
  defaultLoadError: string
  signatureLoadError: string
}
