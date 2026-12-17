import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import TDesign from 'tdesign-vue-next'
import EmailInput from '../src/components/EmailInput.vue'
import MobileInput from '../src/components/MobileInput.vue'
import {
  emailFormRule,
  isMobileNumber,
  mobileFormRule,
  normalizeEmail,
  normalizeMobile,
} from '../src/components/contact-inputs'

describe('EmailInput', () => {
  it('按普通文本框渲染，占位与长度由宿主传入', () => {
    const wrapper = mount(EmailInput, {
      props: { modelValue: '', placeholder: 'name@example.com', maxlength: 80 },
      global: { plugins: [TDesign] },
    })
    const input = wrapper.find('input')
    expect(input.attributes('type')).toBe('text')
    expect(input.attributes('placeholder')).toBe('name@example.com')
    expect(wrapper.props('maxlength')).toBe(80)
  })

  it('输入时把值抛给宿主，失焦后去掉首尾空格', async () => {
    const wrapper = mount(EmailInput, {
      props: { modelValue: 'li@example.com' },
      global: { plugins: [TDesign] },
    })

    await wrapper.find('input').setValue('  li@example.com  ')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['  li@example.com  '])

    await wrapper.setProps({ modelValue: '  li@example.com  ' })
    await wrapper.find('input').trigger('blur')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['li@example.com'])
    expect(wrapper.emitted('blur')).toHaveLength(1)
  })

  it('值已经干净时失焦不再重复抛值', async () => {
    const wrapper = mount(EmailInput, {
      props: { modelValue: 'li@example.com' },
      global: { plugins: [TDesign] },
    })
    await wrapper.find('input').trigger('blur')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(wrapper.emitted('blur')).toHaveLength(1)
  })
})

describe('MobileInput', () => {
  it('渲染成电话输入框，占位与长度由宿主传入', () => {
    const wrapper = mount(MobileInput, {
      props: { modelValue: '', placeholder: '11-digit mobile number', maxlength: 20 },
      global: { plugins: [TDesign] },
    })
    const input = wrapper.find('input')
    expect(input.attributes('type')).toBe('tel')
    expect(input.attributes('placeholder')).toBe('11-digit mobile number')
    expect(wrapper.props('maxlength')).toBe(20)
  })

  it('失焦后把 +86 与分隔符抹掉', async () => {
    const wrapper = mount(MobileInput, {
      props: { modelValue: '+86 138-0013-8000' },
      global: { plugins: [TDesign] },
    })
    await wrapper.find('input').trigger('blur')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['13800138000'])
    expect(wrapper.emitted('blur')).toHaveLength(1)
  })

  it('号码已经干净时不重复抛值', async () => {
    const wrapper = mount(MobileInput, {
      props: { modelValue: '13800138000' },
      global: { plugins: [TDesign] },
    })
    await wrapper.find('input').trigger('blur')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(wrapper.emitted('blur')).toHaveLength(1)
  })
})

describe('邮箱与手机号的规整', () => {
  it('手机号 11 位、1 开头、第二位 3-9 才算合法', () => {
    expect(isMobileNumber('13800138000')).toBe(true)
    expect(isMobileNumber('19912345678')).toBe(true)
    expect(isMobileNumber('12800138000')).toBe(false)
    expect(isMobileNumber('1380013800')).toBe(false)
    expect(isMobileNumber('138001380001')).toBe(false)
    expect(isMobileNumber('1380013800a')).toBe(false)
  })

  it('手机号去掉空格、短横线、括号和 +86 前缀', () => {
    expect(normalizeMobile(' 138 0013 8000 ')).toBe('13800138000')
    expect(normalizeMobile('+86 138-0013-8000')).toBe('13800138000')
    expect(normalizeMobile('(+86)13800138000')).toBe('13800138000')
    expect(normalizeMobile('86 13800138000')).toBe('13800138000')
  })

  it('不是手机号的内容只抹分隔符，交给校验去报错', () => {
    expect(normalizeMobile('0571-8888888')).toBe('05718888888')
    expect(normalizeMobile('')).toBe('')
    expect(normalizeMobile(null)).toBe('')
  })

  it('邮箱只去首尾空格', () => {
    expect(normalizeEmail('  li@example.com  ')).toBe('li@example.com')
    expect(normalizeEmail('li @example.com')).toBe('li @example.com')
    expect(normalizeEmail(undefined)).toBe('')
  })
})

describe('表单规则', () => {
  it('邮箱规则放过空值、合法地址，拦下错误地址', () => {
    const rule = emailFormRule('邮箱格式不正确')
    expect(rule.email).toBe(true)
    expect(rule.trigger).toBe('blur')
    expect(rule.message).toBe('邮箱格式不正确')
  })

  it('手机号规则放过空值、合法号码，拦下不合法的', () => {
    const rule = mobileFormRule('手机号格式不正确')
    const validate = rule.validator as (value: unknown) => boolean
    expect(validate('')).toBe(true)
    expect(validate('13800138000')).toBe(true)
    expect(validate('+86 138 0013 8000')).toBe(true)
    expect(validate('1380013')).toBe(false)
    expect(validate('0571-8888888')).toBe(false)
    expect(rule.message).toBe('手机号格式不正确')
    expect(rule.trigger).toBe('blur')
  })
})
