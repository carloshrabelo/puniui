let running: ViewTransition | undefined

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Changes the colour mode in a view transition: the new one shows in a circle that grows from the pointer, or from the
 * centre for the keyboard. Without browser support, or with reduced motion, it changes at once.
 *
 * `update` starts the change and `isDone` tells when the whole page has it: the preview is an iframe that hears about
 * it a moment later, and the browser takes its picture of the new page as soon as the callback ends.
 */
export function revealMode(update: () => void, isDone: () => boolean, pointer: { x: number; y: number } | null) {
  if (!('startViewTransition' in document) || matchMedia('(prefers-reduced-motion: reduce)').matches) return update()
  const root = document.documentElement
  const { innerWidth: width, innerHeight: height } = window
  const { x, y } = pointer ?? { x: width / 2, y: height / 2 }
  root.style.setProperty('--reveal-x', `${x}px`)
  root.style.setProperty('--reveal-y', `${y}px`)
  // Up to the farthest corner, so the circle ends up covering the page.
  root.style.setProperty('--reveal-radius', `${Math.hypot(Math.max(x, width - x), Math.max(y, height - y))}px`)
  root.classList.add('mode-reveal')

  const transition = document.startViewTransition(async () => {
    update()
    // The page is frozen meanwhile, so it never waits long for a preview that does not answer.
    for (let waited = 0; waited < 600 && !isDone(); waited += 10) await wait(10)
    await wait(50)
  })
  running = transition
  // A second click replaces the first transition, which then must not take the class from the new one.
  const clear = () => {
    if (running === transition) root.classList.remove('mode-reveal')
  }
  transition.finished.then(clear, clear)
}
