import { Link } from 'react-router-dom'
import type { Room } from '../podparlor'
import { roomShots } from '../podparlor'
import { JoinListLink, PodParlorSiteLink, PreviewFigure, RoomName } from '../components/podparlor'

export function PodParlorRoomPage({ room }: { room: Room }) {
  return (
    <div className="podparlor">
      <p className="kicker">PodParlor · Coming soon</p>
      <h1>
        <RoomName word={room.word} />
      </h1>
      <p className="lede">{room.job}</p>
      <p className="lede">
        A room in the Lounge. <PodParlorSiteLink /> is a suite of native macOS 14+ apps for Apple
        Silicon. They run locally on your Mac.
      </p>
      <p className="cta-row">
        <JoinListLink />
        <Link className="btn btn-ghost" to="/apps/">
          All rooms
        </Link>
        <PodParlorSiteLink>Visit podparlor.com</PodParlorSiteLink>
      </p>
      {roomShots(room).map((shot) => (
        <PreviewFigure key={shot.src} shot={shot} />
      ))}
    </div>
  )
}
