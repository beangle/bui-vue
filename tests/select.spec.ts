import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import TDesign from 'tdesign-vue-next'
import Select from '../src/components/Select.vue'
import { countSelectOptions } from '../src/components/select'

function makeOptions(count: number) {
  return Array.from({ length: count }, (_, index) => ({
    label: `选项 ${index + 1}`,
    value: index + 1,
  }))
}

describe('Select', () => {
  it('选项少于 5 个时不开放输入筛选', () => {
    const wrapper = mount(Select, {
      props: { options: makeOptions(4) },
      attrs: { placeholder: '请选择' },
      global: { plugins: [TDesign] },
    })
    const input = wrapper.find('input')
    expect(input.attributes('placeholder')).toBe('请选择')
    expect(input.attributes('readonly')).toBeDefined()
  })

  it('选项达到 5 个时自动开启输入筛选', () => {
    const wrapper = mount(Select, {
      props: { options: makeOptions(5) },
      global: { plugins: [TDesign] },
    })
    expect(wrapper.find('input').attributes('readonly')).toBeUndefined()
  })

  it('选项异步加载后动态切换筛选能力', async () => {
    const wrapper = mount(Select, {
      props: { options: [] },
      global: { plugins: [TDesign] },
    })
    expect(wrapper.find('input').attributes('readonly')).toBeDefined()

    await wrapper.setProps({ options: makeOptions(5) })
    await nextTick()
    expect(wrapper.find('input').attributes('readonly')).toBeUndefined()
  })

  it('显式 filterable 覆盖自动规则', async () => {
    const wrapper = mount(Select, {
      props: { options: makeOptions(2), filterable: true },
      global: { plugins: [TDesign] },
    })
    expect(wrapper.find('input').attributes('readonly')).toBeUndefined()

    await wrapper.setProps({ options: makeOptions(10), filterable: false })
    await nextTick()
    expect(wrapper.find('input').attributes('readonly')).toBeDefined()
  })

  it('filterMinOptions 可调整自动筛选阈值', () => {
    const below = mount(Select, {
      props: { options: makeOptions(5), filterMinOptions: 6 },
      global: { plugins: [TDesign] },
    })
    expect(below.find('input').attributes('readonly')).toBeDefined()

    const reached = mount(Select, {
      props: { options: makeOptions(6), filterMinOptions: 6 },
      global: { plugins: [TDesign] },
    })
    expect(reached.find('input').attributes('readonly')).toBeUndefined()
  })

  it('透传模型值和普通属性到内部选择器', () => {
    const wrapper = mount(Select, {
      props: { options: makeOptions(2) },
      attrs: { modelValue: 1, clearable: true, placeholder: '请选择' },
      global: { plugins: [TDesign] },
    })
    const input = wrapper.find('input')
    expect(input.element.value).toBe('选项 1')
    expect(input.attributes('placeholder')).toBe('请选择')
  })
})

describe('countSelectOptions', () => {
  it('统计普通选项和分组选项的子项数量', () => {
    expect(
      countSelectOptions([
        { label: 'A', value: 1 },
        {
          group: '分组',
          children: [
            { label: 'B', value: 2 },
            { label: 'C', value: 3 },
          ],
        },
      ]),
    ).toBe(3)
  })
})
