import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const css = readFileSync(resolve(process.cwd(), 'src/styles/form-grid.css'), 'utf-8')
const pkg = JSON.parse(readFileSync(resolve(process.cwd(), 'package.json'), 'utf-8')) as {
  exports: Record<string, string>
}

describe('form-grid 管理表单栅格', () => {
  it('对外暴露样式入口', () => {
    expect(pkg.exports['./styles/form-grid.css']).toBe('./src/styles/form-grid.css')
  })

  it('支持 1–4 列和字段跨度', () => {
    expect(css).toContain('repeat(var(--bui-form-columns, 2), minmax(0, 1fr))')
    expect(css).toContain('.bui-form-field-span-1')
    expect(css).toContain('.bui-form-field-span-4')
    expect(css).toContain('grid-column: 1 / -1')
  })

  it('按容器收敛并保留视口兜底', () => {
    expect(css).toContain('@container (max-width: 1200px)')
    expect(css).toContain('@container (max-width: 1024px)')
    expect(css).toContain('@container (max-width: 660px)')
    expect(css).toContain('@media (max-width: 800px)')
    expect(css.indexOf('@media (max-width: 800px)')).toBeGreaterThan(
      css.indexOf('@container (max-width: 660px)'),
    )
  })

  it('紧凑模式保持标签与控件同高', () => {
    expect(css).toContain('.bui-form-grid--compact .t-form__label')
    expect(css).toContain('line-height: 32px')
  })
})
