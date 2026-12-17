import type { SelectOption } from 'tdesign-vue-next'

/** 下拉选项达到该数量时，Select 默认开启输入筛选。 */
export const DEFAULT_SELECT_FILTER_MIN_OPTIONS = 5

/** 统计实际可选项数量，分组选项按 children 计入。 */
export function countSelectOptions(options: readonly SelectOption[] | undefined | null): number {
  let count = 0
  for (const option of options ?? []) {
    if (option && typeof option === 'object' && 'children' in option && Array.isArray(option.children)) {
      count += countSelectOptions(option.children as SelectOption[])
    } else {
      count += 1
    }
  }
  return count
}
