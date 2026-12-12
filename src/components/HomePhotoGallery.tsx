import { useEffect, useRef, useState } from 'react'
import { homeGalleryPhotos } from '../data/homeGallery'

export function HomePhotoGallery() {
  const [isOpen, setIsOpen] = useState(false)
  const [selectedPhotoId, setSelectedPhotoId] = useState<string | null>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const backButtonRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const touchStartXRef = useRef<number | null>(null)
  const selectedPhoto = homeGalleryPhotos.find((photo) => photo.id === selectedPhotoId)
  const selectedPhotoIndex = homeGalleryPhotos.findIndex((photo) => photo.id === selectedPhotoId)

  const openGallery = (trigger: HTMLButtonElement, photoId: string | null = null) => {
    triggerRef.current = trigger
    setSelectedPhotoId(photoId)
    setIsOpen(true)
    if (photoId) window.requestAnimationFrame(() => backButtonRef.current?.focus())
  }

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || !isOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    if (!dialog.open) dialog.showModal()
    closeButtonRef.current?.focus()

    return () => {
      document.body.style.overflow = previousOverflow
      if (dialog.open) dialog.close()
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      setIsOpen(false)
      setSelectedPhotoId(null)
    }

    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [isOpen])

  useEffect(() => {
    if (!isOpen || !selectedPhoto) return
    const navigateWithArrow = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        showAdjacentPhoto(-1)
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        showAdjacentPhoto(1)
      }
    }

    window.addEventListener('keydown', navigateWithArrow)
    return () => window.removeEventListener('keydown', navigateWithArrow)
  }, [isOpen, selectedPhotoId])

  const closeGallery = () => {
    setIsOpen(false)
    setSelectedPhotoId(null)
  }

  const showAdjacentPhoto = (direction: -1 | 1) => {
    if (selectedPhotoIndex < 0) return
    const nextIndex = (selectedPhotoIndex + direction + homeGalleryPhotos.length) % homeGalleryPhotos.length
    setSelectedPhotoId(homeGalleryPhotos[nextIndex].id)
  }

  return (
    <section aria-labelledby="home-gallery-heading" className="home-photo-gallery section-pad">
      <div className="home-gallery-intro">
        <div>
          <p className="eyebrow">07 / ARCHITECTURE &amp; SPACES</p>
          <h2 id="home-gallery-heading">A closer look<br /><em>at the details.</em></h2>
        </div>
        <p>Reference and construction images supplied for this gallery. They are not presented as verified completed Sky Rise projects.</p>
      </div>

      <div className="home-gallery-grid">
        {homeGalleryPhotos.slice(0, 4).map((photo) => (
          <button
            aria-label={`Open photo ${photo.number}: ${photo.caption}`}
            className="home-gallery-item"
            key={photo.id}
            onClick={(event) => openGallery(event.currentTarget, photo.id)}
            type="button"
          >
            <figure>
              <GalleryImage photo={photo} />
              <figcaption><span>{photo.number}</span>{photo.caption}</figcaption>
            </figure>
          </button>
        ))}
      </div>

      <button className="home-gallery-view-all" onClick={(event) => openGallery(event.currentTarget)} ref={triggerRef} type="button">
        VIEW GALLERY <span aria-hidden="true">↗</span>
      </button>

      <dialog
        aria-labelledby="home-gallery-dialog-heading"
        className="home-gallery-dialog"
        onCancel={(event) => {
          event.preventDefault()
          closeGallery()
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeGallery()
        }}
        onClose={() => {
          setIsOpen(false)
          setSelectedPhotoId(null)
          window.requestAnimationFrame(() => triggerRef.current?.focus())
        }}
        ref={dialogRef}
      >
        <div className="home-gallery-dialog-header">
          <div>
            <p className="eyebrow">THE PHOTO GALLERY</p>
            <h2 id="home-gallery-dialog-heading">{selectedPhoto ? `PHOTO ${selectedPhoto.number}` : 'VIEW GALLERY'}</h2>
            <p className="home-gallery-modal-disclosure">Reference imagery, not verified as completed Sky Rise projects.</p>
          </div>
          <button aria-label="Close photo gallery" className="home-gallery-close" onClick={closeGallery} ref={closeButtonRef} type="button">
            <span aria-hidden="true">×</span>
          </button>
        </div>

        {selectedPhoto ? (
          <div className="home-gallery-selected">
            <button
              className="home-gallery-back"
              onClick={() => {
                setSelectedPhotoId(null)
                closeButtonRef.current?.focus()
              }}
              ref={backButtonRef}
              type="button"
            >
              Back to all photos
            </button>
            <div
              className="home-gallery-selected-content"
              onTouchStart={(event) => {
                touchStartXRef.current = event.changedTouches[0]?.clientX ?? null
              }}
              onTouchEnd={(event) => {
                const startX = touchStartXRef.current
                const endX = event.changedTouches[0]?.clientX
                touchStartXRef.current = null
                if (startX === null || endX === undefined || Math.abs(endX - startX) < 55) return
                showAdjacentPhoto(endX < startX ? 1 : -1)
              }}
            >
              <figure>
                <GalleryImage contained photo={selectedPhoto} />
                <figcaption>{selectedPhoto.caption}</figcaption>
              </figure>
              <nav aria-label="Photo navigation" className="home-gallery-navigation">
                <button aria-label="Previous photo" onClick={() => showAdjacentPhoto(-1)} type="button">← Previous</button>
                <span>{selectedPhoto.number} / {String(homeGalleryPhotos.length).padStart(2, '0')}</span>
                <button aria-label="Next photo" onClick={() => showAdjacentPhoto(1)} type="button">Next →</button>
              </nav>
            </div>
          </div>
        ) : (
          <div className="home-gallery-modal-grid">
            {homeGalleryPhotos.map((photo) => (
              <button
                aria-label={`View photo ${photo.number}: ${photo.caption}`}
                className="home-gallery-item"
                key={photo.id}
                onClick={() => {
                  setSelectedPhotoId(photo.id)
                  window.requestAnimationFrame(() => backButtonRef.current?.focus())
                }}
                type="button"
              >
                <figure>
                  <GalleryImage photo={photo} />
                  <figcaption><span>{photo.number}</span>{photo.caption}</figcaption>
                </figure>
              </button>
            ))}
          </div>
        )}
      </dialog>
    </section>
  )
}

function GalleryImage({ photo, contained = false }: { photo: (typeof homeGalleryPhotos)[number]; contained?: boolean }) {
  return (
    <span className={`home-gallery-image${contained ? ' is-contained' : ''}`}>
      <img
        alt={photo.alt}
        decoding="async"
        height={photo.height}
        loading="lazy"
        src={photo.src}
        width={photo.width}
      />
    </span>
  )
}
