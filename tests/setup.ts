// What jsdom lacks and the components use. Each stub does the least the components need.
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

afterEach(cleanup)

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
class IntersectionObserverStub {
  readonly root = null
  readonly rootMargin = ''
  readonly thresholds = []
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return []
  }
}
globalThis.ResizeObserver ??= ResizeObserverStub as unknown as typeof ResizeObserver
globalThis.IntersectionObserver ??= IntersectionObserverStub as unknown as typeof IntersectionObserver

window.matchMedia ??= (query: string) =>
  ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
    dispatchEvent: () => false,
  }) as MediaQueryList

/** Adds a method to a prototype only when jsdom does not have it. */
function stub(prototype: object, name: string, method: (...args: never[]) => unknown) {
  if (!Reflect.has(prototype, name)) Object.defineProperty(prototype, name, { value: method, configurable: true, writable: true })
}

stub(Element.prototype, 'scrollIntoView', () => {})
stub(Element.prototype, 'hasPointerCapture', () => false)
stub(Element.prototype, 'setPointerCapture', () => {})
stub(Element.prototype, 'releasePointerCapture', () => {})

// <dialog>: jsdom has the element but not showModal() and close().
stub(HTMLDialogElement.prototype, 'showModal', function (this: HTMLDialogElement) {
  this.open = true
})
stub(HTMLDialogElement.prototype, 'show', function (this: HTMLDialogElement) {
  this.open = true
})
stub(HTMLDialogElement.prototype, 'close', function (this: HTMLDialogElement) {
  this.open = false
  this.dispatchEvent(new Event('close'))
})
