import { Link } from 'react-router-dom'
import { loungeShot, rooms, roomShots } from '../podparlor'
import {
  JoinListLink,
  PodParlorMark,
  PodParlorSiteLink,
  PreviewFigure,
  RoomName,
} from '../components/podparlor'

export function AppsIndexPage() {
  return (
    <div className="podparlor">
      <p className="kicker">PodParlor · Coming soon</p>
      <h1>
        <PodParlorMark />
      </h1>
      <p className="lede">
        The Lounge holds the project. Four rooms run locally on your Mac: native macOS 14+ apps for
        Apple Silicon.
      </p>
      <p className="lede">
        <RoomName word="Valet" /> is the Lounge’s project file list.
      </p>
      <p className="cta-row">
        <JoinListLink />
        <Link className="btn btn-ghost" to="/tools/">
          Browse free tools
        </Link>
        <PodParlorSiteLink>Visit podparlor.com</PodParlorSiteLink>
      </p>
      <PreviewFigure shot={loungeShot} />
      <h2>The rooms</h2>
      <div className="room-sections">
        {rooms.map((room) => (
          <section key={room.slug} className="room-section" aria-labelledby={room.slug}>
            <h3 id={room.slug}>
              <Link to={room.path}>
                <RoomName word={room.word} />
              </Link>
            </h3>
            <p>{room.job}</p>
            <p className="soon">Coming soon</p>
            {roomShots(room).map((shot) => (
              <PreviewFigure key={shot.src} shot={shot} />
            ))}
          </section>
        ))}
      </div>
    </div>
  )
}
