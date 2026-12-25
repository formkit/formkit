import { createNode, createMessage } from '@formkit/core'
import { locales, createI18nPlugin } from '../src/index'
import { describe, expect, it } from 'vitest'

describe('i18n plugin', () => {
  const i18n = createI18nPlugin(locales)

  it('can intercept and translate a standard validation message', () => {
    const node = createNode({ plugins: [i18n] })
    const message = createMessage({
      type: 'validation',
      key: 'required_rule',
      meta: {
        messageKey: 'required',
        i18nArgs: [{ node, name: 'Foobar' }],
      },
      value: 'Invalid',
    })
    node.store.set(message)
    expect(node.store.required_rule.value).toBe('Foobar is required.')
  })

  it.each([
    ['max', '11', 'Yaş en fazla 10 olmalı.'],
    ['min', '9', 'Yaş en az 10 olmalı.'],
  ])('describes the numeric %s bound in Turkish', (key, value, expected) => {
    const node = createNode({
      value,
      config: { locale: 'tr' },
      plugins: [i18n],
    })
    const message = node.t({
      type: 'validation',
      key,
      value: 'Invalid',
      meta: { i18nArgs: [{ node, name: 'yaş', args: ['10'] }] },
    })
    expect(message).toBe(expected)
    node.destroy()
  })

  it('can change translation when the locale changes', () => {
    const i18n = createI18nPlugin({
      en: { ui: { remove: 'Delete' } },
      it: { ui: { remove: 'Rimuovere' } },
    })
    const node = createNode({ plugins: [i18n] })
    let value = node.t('remove')
    expect(value).toBe('Delete')
    node.config.locale = 'it'
    value = node.t('remove')
    expect(value).toBe('Rimuovere')
  })
})
