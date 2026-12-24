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

  it('orders numeric bounds in the German between message', () => {
    const node = createNode({ plugins: [i18n] })
    node.config.locale = 'de'
    const message = createMessage({
      type: 'validation',
      key: 'between',
      meta: {
        messageKey: 'between',
        i18nArgs: [{ node, name: 'Alter', args: ['10', '2'] }],
      },
      value: 'Invalid',
    })
    node.store.set(message)
    expect(node.store.between.value).toBe('Alter muss zwischen 2 und 10 liegen.')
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
