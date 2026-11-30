import { Link } from 'react-router-dom'
import { JoinListLink } from '../components/podparlor'

export function BuySuccessPage() {
  return (
    <div className="podparlor">
      <p className="kicker">PodParlor · Coming soon</p>
      <h1>Coming soon</h1>
      <p className="lede">
        PodParlor is a suite of native macOS 14+ apps for Apple Silicon. They run locally on your Mac.
      </p>
      <p className="cta-row">
        <JoinListLink />
        <Link className="btn btn-ghost" to="/apps">
          See the rooms
        </Link>
      </p>
    </div>
  )
}
