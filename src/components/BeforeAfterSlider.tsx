import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'

const minimum = 0
const maximum = 100
const step = 2

export function BeforeAfterSlider() {
  const [position, setPosition] = useState(50)
  const [dragging, setDragging] = useState(false)
  const activePointer = useRef<number | null>(null)
  const beforeStyle = { clipPath: `inset(0 ${maximum - position}% 0 0)` } satisfies CSSProperties
  const dividerStyle = { left: `${position}%` } satisfies CSSProperties

  const updatePosition = (clientX: number, element: HTMLDivElement) => {
    const bounds = element.getBoundingClientRect()
    const nextPosition = ((clientX - bounds.left) / bounds.width) * maximum
    setPosition(Math.min(maximum, Math.max(minimum, nextPosition)))
  }

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    activePointer.current = event.pointerId
    event.currentTarget.setPointerCapture(event.pointerId)
    setDragging(true)
    updatePosition(event.clientX, event.currentTarget)
  }

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (activePointer.current === event.pointerId) updatePosition(event.clientX, event.currentTarget)
  }

  const handlePointerEnd = (event: PointerEvent<HTMLDivElement>) => {
    if (activePointer.current !== event.pointerId) return
    activePointer.current = null
    setDragging(false)
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const increments: Record<string, number> = {
      ArrowDown: -step,
      ArrowLeft: -step,
      ArrowRight: step,
      ArrowUp: step,
      PageDown: -10,
      PageUp: 10,
    }
    if (event.key === 'Home') {
      event.preventDefault()
      setPosition(minimum)
    } else if (event.key === 'End') {
      event.preventDefault()
      setPosition(maximum)
    } else if (event.key in increments) {
      event.preventDefault()
      setPosition((current) => Math.min(maximum, Math.max(minimum, current + increments[event.key])))
    }
  }

  return (
    <figure className="comparison-figure">
      <div
        aria-label="Before and after image comparison"
        aria-describedby="comparison-instructions"
        aria-orientation="horizontal"
        aria-valuemax={maximum}
        aria-valuemin={minimum}
        aria-valuenow={Math.round(position)}
        aria-valuetext={`${Math.round(position)} percent revealed; before on the left, after on the right`}
        className={`comparison-frame${dragging ? ' is-dragging' : ''}`}
        onKeyDown={handleKeyDown}
        onPointerCancel={handlePointerEnd}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        role="slider"
        tabIndex={0}
      >
        <img
          alt="Illustrative finished residential interior; not a Sky Rise project"
          className="comparison-image comparison-image-after"
          draggable="false"
          src="/assets/architectural-comparison-after.jpg"
        />
        <div className="comparison-before" style={beforeStyle}>
          <img
            alt="Illustrative unfinished concrete interior; not a Sky Rise project"
            className="comparison-image"
            draggable="false"
            src="/assets/architectural-comparison-before.jpg"
          />
        </div>
        <span aria-hidden="true" className="comparison-label comparison-label-before">Before</span>
        <span aria-hidden="true" className="comparison-label comparison-label-after">After</span>
        <span aria-hidden="true" className="comparison-divider" style={dividerStyle}>
          <span className="comparison-handle">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="m9 6-6 6 6 6M15 6l6 6-6 6" />
            </svg>
          </span>
        </span>
      </div>
      <figcaption className="comparison-caption">
        Illustrative sample photographs · The images do not depict a Sky Rise project or a completed company transformation.
      </figcaption>
      <p className="visually-hidden" id="comparison-instructions">
        Drag horizontally or use the left and right arrow keys. Home shows the before image; End shows the after image.
      </p>
    </figure>
  )
}
