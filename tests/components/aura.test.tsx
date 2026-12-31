import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Aura } from '../../src/components/ui/aura'

describe.each([true, false])('Aura, halo %s', (halo) => {
  it('decorates its child without adding anything for screen readers', () => {
    const { container } = render(
      <Aura halo={halo}>
        <button type="button">Buy</button>
      </Aura>,
    )
    expect(screen.getByRole('button', { name: 'Buy' })).toBeTruthy()
    for (const layer of container.firstElementChild!.children)
      if (layer.tagName !== 'BUTTON') expect(layer.getAttribute('aria-hidden')).toBe('true')
  })

  it('leaves the play state to the classes, so paused and reduced motion work', () => {
    const { container } = render(
      <Aura halo={halo} paused>
        Live
      </Aura>,
    )
    const animated = [...container.querySelectorAll<HTMLElement>('*')].filter((element) => element.style.animationName)
    expect(animated.length).toBeGreaterThan(0)
    for (const element of animated) {
      expect(element.style.animationPlayState).toBe('')
      expect(element.className).toContain('[animation-play-state:paused]')
    }
  })
})
