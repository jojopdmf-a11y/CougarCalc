import { PODPARLOR_WAITLIST, type RoomWord, type Shot } from '../podparlor'

export function PodParlorMark() {
  return (
    <span className="podparlor-mark">
      <span className="tile" aria-hidden="true">P</span>
      <span className="name">Pod<span className="accent">Parlor</span></span>
    </span>
  )
}

export function RoomName({ word }: { word: RoomWord | 'Valet' }) {
  return (
    <span className="room-name">
      <span className="the">The</span><span className="word">{word}</span>
    </span>
  )
}

export function JoinListLink({ className = 'btn btn-primary' }: { className?: string }) {
  return (
    <a className={className} href={PODPARLOR_WAITLIST}>
      Join the list
    </a>
  )
}

export function PreviewFigure({ shot }: { shot: Shot }) {
  return (
    <figure className="preview-figure">
      <img
        src={shot.src}
        width={shot.width}
        height={shot.height}
        alt={shot.alt}
        decoding="async"
      />
      <figcaption>{shot.caption}</figcaption>
    </figure>
  )
}
