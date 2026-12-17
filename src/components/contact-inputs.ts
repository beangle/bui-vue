import type { FormRule } from 'tdesign-vue-next'

/**
 * 邮箱与手机号输入框共用的规整、校验逻辑。
 *
 * 控件只负责把粘贴进来的内容抹平（去掉首尾空格、分隔符、+86 前缀），
 * 是否合法交给 `emailFormRule` / `mobileFormRule` 生成的 TDesign 表单规则，
 * 提示文案由宿主传入，包里不带任何 i18n 文案。
 */

/** 中国手机号：11 位数字、1 开头、第二位 3-9。 */
const MOBILE_PATTERN = /^1[3-9]\d{9}$/

export function isMobileNumber(value: string): boolean {
  return MOBILE_PATTERN.test(value)
}

/** 去掉空格、短横线、括号和 +86 前缀，只留下号码本身。 */
export function normalizeMobile(value: string | null | undefined): string {
  const compact = String(value ?? '').replace(/[\s\-()]/g, '')
  return compact.replace(/^(\+?86)(?=1[3-9]\d{9}$)/, '')
}

/** 邮箱只抹掉首尾空格：地址内部的空格一定不是笔误而是错误输入，留给校验报错。 */
export function normalizeEmail(value: string | null | undefined): string {
  return String(value ?? '').trim()
}

/**
 * 邮箱规则：校验交给 TDesign 内置的 email 规则（底层是 validator.js），
 * 空值放行，是否必填由 required 规则负责；只在离开控件时提示。
 */
export function emailFormRule(message: string): FormRule {
  return { email: true, message, trigger: 'blur' }
}

/**
 * 手机号规则：先按与控件一致的方式规整再判断，粘贴来的
 * “+86 138-0013-8000” 不会因为分隔符被判非法；空值放行，必填交给 required。
 */
export function mobileFormRule(message: string): FormRule {
  return {
    validator: (value: unknown) => {
      const text = normalizeMobile(typeof value === 'string' ? value : String(value ?? ''))
      return !text || isMobileNumber(text)
    },
    message,
    trigger: 'blur',
  }
}
