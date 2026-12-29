import { Link } from 'react-router-dom'
import { loungeShot, rooms } from '../podparlor'
import {
  JoinListLink,
  PodParlorMark,
  PodParlorSiteLink,
  PreviewFigure,
  RoomName,
} from '../components/podparlor'

export function HomePage() {
  return (
    <div className="podparlor">
      <p className="kicker">Coming soon</p>
      <h1>
        <PodParlorMark />
      </h1>
      <p className="lede">
        PodParlor is a suite of native macOS 14+ apps for Apple Silicon. They run locally on your Mac.
      </p>
      <p className="lede">
        The Lounge is the hub. <RoomName word="Valet" /> is the Lounge’s project file list.
      </p>
      <p className="lede">
        Free calculators for guitar builders and live sound are on this site too.
      </p>
      <p className="cta-row">
        <JoinListLink />
        <Link className="btn btn-ghost" to="/tools/">
          Browse free tools
        </Link>
        <PodParlorSiteLink>Visit podparlor.com</PodParlorSiteLink>
      </p>
      <article className="home-service-card">
        <p className="soon">Live service</p>
        <h2>
          <Link to="/podcast-editing/">Podcast editing &amp; audio rescue</Link>
        </h2>
        <p>
          Hands-on episode edits and strip-and-remix rescue, powered by <PodParlorSiteLink />.
          Per-episode pricing for people who need a show finished now.
        </p>
        <p className="home-service-more">
          <Link to="/podcast-editing/">See editing and rescue</Link>
        </p>
      </article>
      <PreviewFigure shot={loungeShot} />
      <h2>The rooms</h2>
      <div className="room-grid">
        {rooms.map((room) => (
          <Link key={room.slug} className="room-card" to={room.path}>
            <img
              src={room.card.src}
              width={room.card.width}
              height={room.card.height}
              alt={room.card.alt}
              decoding="async"
            />
            <h3>
              <RoomName word={room.word} />
            </h3>
            <p>{room.job}</p>
            <p className="soon">Coming soon</p>
          </Link>
        ))}
      </div>
      <section className="home-toolbox" aria-labelledby="home-toolbox-heading">
        <h2 id="home-toolbox-heading">Free tools</h2>
        <p className="lede">
          Twenty-four browser calculators for live-sound techs and guitar builders, plus a 3D guitar
          visualizer preview. Math runs in your browser.
        </p>
        <div className="home-toolbox-grid">
          <Link className="home-toolbox-card" to="/audio-live-sound/">
            <h3>Audio / live sound</h3>
            <p>Twelve calculators for delay, level, coverage, impedance, and related live-sound work.</p>
          </Link>
          <Link className="home-toolbox-card" to="/guitar-building/">
            <h3>Guitar building</h3>
            <p>Twelve calculators for scale, frets, tension, nut and saddle geometry, and setup checks.</p>
          </Link>
          <Link className="home-toolbox-card" to="/guitar-building/visualizer/">
            <h3>3D guitar visualizer (preview)</h3>
            <p>In-browser electric guitar viewer. Not one of the 24 calculators.</p>
          </Link>
        </div>
        <p className="home-toolbox-more">
          <Link to="/tools/">See all free tools</Link>
        </p>
      </section>
    </div>
  )
}
