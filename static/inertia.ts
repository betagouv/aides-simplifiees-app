/**
 * Stand-in for the parts of @inertiajs/vue3 used by the simulator pages.
 * The static build aliases @inertiajs/vue3 to this module, so the pages of
 * inertia/ run without the AdonisJS server: each visit resolves its page
 * component and props in the browser.
 */
import type { PropType } from 'vue'
import { defineComponent, h, reactive, watchEffect } from 'vue'
import { resolvePage } from './pages'

interface Page {
  component: string
  url: string
  props: Record<string, any>
}

const page = reactive<Page>({ component: '', url: '', props: {} })

export function usePage<T = Record<string, any>>() {
  return page as unknown as Page & { props: T }
}

/**
 * Keeps the query of the current page (iframe=true and the utm parameters)
 * on internal visits, like PreserveIframeParamMiddleware does on the server.
 */
function withCurrentQuery(target: URL): URL {
  const current = new URLSearchParams(window.location.search)
  current.forEach((value, key) => {
    if (!target.searchParams.has(key)) {
      target.searchParams.set(key, value)
    }
  })
  return target
}

function isExternal(href: string): boolean {
  return new URL(href, window.location.href).origin !== window.location.origin
}

function load(target: URL, mode: 'push' | 'replace' | 'none') {
  const resolved = resolvePage(target.pathname)
  if (resolved.redirect) {
    load(new URL(resolved.redirect + target.search, window.location.origin), 'replace')
    return
  }
  const url = `${target.pathname}${target.search}`
  if (mode === 'push') {
    window.history.pushState({}, '', url + target.hash)
  }
  else if (mode === 'replace') {
    window.history.replaceState({}, '', url + target.hash)
  }
  page.component = resolved.component
  page.props = resolved.props
  page.url = url
  if (mode === 'push') {
    window.scrollTo({ top: 0 })
  }
}

export const router = {
  visit(href: string, _options?: Record<string, unknown>) {
    if (isExternal(href)) {
      window.location.href = href
      return
    }
    load(withCurrentQuery(new URL(href, window.location.href)), 'push')
  },
}

export function initRouter() {
  load(new URL(window.location.href), 'replace')
  window.addEventListener('popstate', () => load(new URL(window.location.href), 'none'))
}

export const Link = defineComponent({
  name: 'Link',
  props: {
    href: { type: String, required: true },
    target: { type: String, default: undefined },
  },
  setup(props, { slots, attrs }) {
    return () => {
      if (isExternal(props.href)) {
        return h('a', { ...attrs, href: props.href, target: props.target ?? '_blank', rel: 'noopener noreferrer' }, slots.default?.())
      }
      return h('a', {
        ...attrs,
        href: props.href,
        target: props.target,
        onClick: (event: MouseEvent) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || (props.target && props.target !== '_self')) {
            return
          }
          event.preventDefault()
          router.visit(props.href)
        },
      }, slots.default?.())
    }
  },
})

export const Head = defineComponent({
  name: 'Head',
  props: {
    title: { type: String as PropType<string>, default: '' },
  },
  setup(props) {
    watchEffect(() => {
      document.title = [props.title, 'Aides Simplifiées'].filter(Boolean).join(' | ')
    })
    return () => null
  },
})
