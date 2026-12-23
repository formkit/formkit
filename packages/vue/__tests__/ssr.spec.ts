// @vitest-environment node

import { getNode } from '@formkit/core'
import { renderToString } from '@vue/server-renderer'
import { createSSRApp, defineComponent, h } from 'vue'
import { describe, expect, it } from 'vitest'
import {
  defaultConfig,
  FormKit,
  FormKitRuntimeComponent,
  plugin,
  resetCount,
  ssrComplete,
} from '../src'

describe('vue SSR cleanup', () => {
  it('releases component-based FormKit nodes after ssrComplete', async () => {
    const componentInput = {
      type: 'input' as const,
      component: defineComponent({
        render: () => h('input'),
      }),
    }
    const app = createSSRApp({
      render: () =>
        // Unregistered custom input types need the loosely typed runtime
        // component (the public FormKit type only accepts known input types).
        h(FormKitRuntimeComponent, {
          type: 'componentInput',
          id: 'vue-ssr-cleanup-input',
        }),
    })
    app.use(plugin, defaultConfig({ inputs: { componentInput } }))

    await renderToString(app)

    expect(Boolean(getNode('vue-ssr-cleanup-input'))).toBe(true)

    ssrComplete(app)

    expect(Boolean(getNode('vue-ssr-cleanup-input'))).toBe(false)
  })
})

describe('vue SSR auto generated ids and names', () => {
  it('are scoped to the app when renders overlap (#1846)', async () => {
    // Suspends each render between its two inputs, like a data fetch would.
    const Pause = defineComponent({
      async setup() {
        await new Promise((resolve) => setTimeout(resolve, 10))
        return () => h(FormKit, { type: 'text' })
      },
    })
    const render = () => {
      const app = createSSRApp({
        render: () => [h(FormKit, { type: 'text' }), h(Pause)],
      })
      app.use(plugin, defaultConfig)
      return renderToString(app)
    }
    const attrs = (html: string) =>
      html.match(/<input[^>]*>/g)?.map((input) => ({
        id: input.match(/ id="([^"]*)"/)?.[1],
        name: input.match(/ name="([^"]*)"/)?.[1],
      }))

    resetCount()
    const [first, second] = await Promise.all([render(), render()])

    const expected = [
      { id: 'input_0', name: 'text_1' },
      { id: 'input_1', name: 'text_2' },
    ]
    expect(attrs(first)).toEqual(expected)
    expect(attrs(second)).toEqual(expected)
  })
})
