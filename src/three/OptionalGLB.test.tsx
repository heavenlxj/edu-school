import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { OptionalGLB } from './OptionalGLB'

vi.mock('three/examples/jsm/loaders/GLTFLoader.js', () => ({
  GLTFLoader: class {
    load(
      _url: string,
      _onLoad: unknown,
      _onProgress: unknown,
      onError?: (error: Error) => void,
    ) {
      setTimeout(() => onError?.(new Error('missing model')), 0)
    }
  },
}))

describe('OptionalGLB', () => {
  it('renders the procedural children when no model url is configured', () => {
    render(
      <OptionalGLB>
        <span>procedural</span>
      </OptionalGLB>,
    )

    expect(screen.getByText('procedural')).toBeInTheDocument()
  })

  it('keeps the procedural children when the model fails to load', async () => {
    render(
      <OptionalGLB url="/models/missing.glb">
        <span>fallback</span>
      </OptionalGLB>,
    )

    await new Promise((resolve) => setTimeout(resolve, 10))
    expect(screen.getByText('fallback')).toBeInTheDocument()
  })
})
