import { Link } from 'react-router-dom'

export const CONTACT_EMAIL = 'hello@cougarcalc.com'
export const EDITING_INQUIRY_MAIL = `mailto:${CONTACT_EMAIL}?subject=Podcast%20Editing%20Inquiry`
export const FULL_SERVICE_MAIL = `mailto:${CONTACT_EMAIL}?subject=Full-Service%20Podcast%20Edit`
export const RESCUE_SAMPLE_MAIL = `mailto:${CONTACT_EMAIL}?subject=Audio%20Rescue%20Sample%20Check`

const FULL_SERVICE_ROWS = [
  { length: 'Up to 30 raw min', price: '$119' },
  { length: '31–60 raw min', price: '$185' },
  { length: '61–90 raw min', price: '$255' },
  { length: 'Over 90 min', price: '+$65 / extra 30 min' },
] as const

const RESCUE_ROWS = [
  { length: 'Up to 30 raw min', price: '$95' },
  { length: '31–60 raw min', price: '$149' },
  { length: '61–90 raw min', price: '$209' },
] as const

export function PodcastEditingPage() {
  return (
    <div className="podparlor service-page">
      <p className="kicker">Live service · Powered by PodParlor</p>
      <h1>Podcast editing and audio rescue</h1>
      <p className="lede">
        Hands-on podcast editing and audio rescue, powered by PodParlor. Built for two groups:
      </p>
      <ul className="service-audience">
        <li>
          Podcasters who record their own episodes and don’t want to (or don’t know how to) edit.
        </li>
        <li>
          People who already recorded an episode and need it fixed (“strip and remix”) in a way they
          don’t have the tools to do themselves.
        </li>
      </ul>
      <p className="cta-row">
        <a className="btn btn-primary" href={EDITING_INQUIRY_MAIL}>
          Email about editing
        </a>
        <a className="service-jump" href="#pricing">
          See pricing
        </a>
      </p>
      <p className="service-email">
        Or copy{' '}
        <a href={EDITING_INQUIRY_MAIL}>{CONTACT_EMAIL}</a>
        {' '}if you do not have a default mail client.
      </p>

      <section id="pricing" className="service-section" aria-labelledby="pricing-heading">
        <h2 id="pricing-heading">Two service lanes</h2>
        <p className="price-basis">
          Priced on total raw recording length, not finished length.
        </p>
        <p className="lede">Per-episode pricing only. No monthly bundle.</p>
        <div className="service-lanes">
          <article className="service-lane" aria-labelledby="full-service-heading">
            <p className="lane-kicker">Lane 1 · 48-hour / 2-business-day turnaround</p>
            <h3 id="full-service-heading">Full-service episode edit</h3>
            <p className="lane-lede">
              Content editing, mix, master, intro/outro assembly, and show notes — for episodes you
              recorded and want published without doing the edit yourself.
            </p>
            <h4>What’s included</h4>
            <ul>
              <li>Audio cleanup, mixing, and loudness mastering</li>
              <li>Content editing (cuts, filler words/ums, dead air, pacing)</li>
              <li>Intro/outro and music assembly</li>
              <li>Show notes with timestamps or chapters</li>
              <li>1 revision round included</li>
            </ul>
            <div className="table-wrap">
              <table>
                <caption>Full-service pricing by raw recording length</caption>
                <thead>
                  <tr>
                    <th scope="col">Raw length</th>
                    <th scope="col">Price</th>
                  </tr>
                </thead>
                <tbody>
                  {FULL_SERVICE_ROWS.map((row) => (
                    <tr key={row.length}>
                      <th scope="row">{row.length}</th>
                      <td>{row.price}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="lane-note">Over 90 min can also be a custom quote.</p>
            <p className="cta-row">
              <a className="btn btn-primary" href={FULL_SERVICE_MAIL}>
                Email for a full-service edit
              </a>
            </p>
          </article>

          <article id="rescue" className="service-lane" aria-labelledby="rescue-heading">
            <p className="lane-kicker">Lane 2 · Powered by PodParlor</p>
            <h3 id="rescue-heading">Strip &amp; remix audio rescue</h3>
            <p className="lane-lede">
              Built for rough or single-track recordings that need voices separated, mic bleed and
              room noise reduced, levels balanced, and the episode remixed cleanly.
            </p>
            <h4>What’s included</h4>
            <ul>
              <li>Voice separation</li>
              <li>Bleed and noise cleanup</li>
              <li>Level balancing, remix, and loudness mastering</li>
            </ul>
            <p className="lane-note">
              No content cuts, intro/outro assembly, or show notes. This is a rescue mix, not a
              full-service edit.
            </p>
            <div className="table-wrap">
              <table>
                <caption>Audio rescue pricing by raw recording length</caption>
                <thead>
                  <tr>
                    <th scope="col">Raw length</th>
                    <th scope="col">Price</th>
                  </tr>
                </thead>
                <tbody>
                  {RESCUE_ROWS.map((row) => (
                    <tr key={row.length}>
                      <th scope="row">{row.length}</th>
                      <td>{row.price}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul className="rescue-notes">
              <li>
                <strong>Free 2-minute sample check</strong> before quoting — with an honest heads-up
                if the audio cannot be saved.
              </li>
              <li>
                Adding full editing to a rescue job simply pays the difference up to the full-service
                tier.
              </li>
              <li>
                Severely clipped or distorted audio, 4+ speakers, or music under speech is quoted
                separately after the sample listen.
              </li>
            </ul>
            <p className="cta-row">
              <a className="btn btn-primary" href={RESCUE_SAMPLE_MAIL}>
                Send a 2-minute sample
              </a>
            </p>
          </article>
        </div>
      </section>

      <section className="service-section" aria-labelledby="how-heading">
        <h2 id="how-heading">How it works</h2>
        <ol className="service-steps">
          <li>
            Send a note (or a 2-minute rescue sample) to{' '}
            <a href={EDITING_INQUIRY_MAIL}>{CONTACT_EMAIL}</a> with your raw length and what you
            need.
          </li>
          <li>We confirm the exact tier and turnaround before any work starts.</li>
          <li>
            Your audio is stripped, cleaned, edited, mixed, and mastered using PodParlor + hands-on
            engineering review.
          </li>
          <li>
            Delivered publish-ready (plus show notes/chapters on full-service edits) within 48 hours
            (2 business days) for standard episodes.
          </li>
        </ol>
      </section>

      <section className="service-section" aria-labelledby="faq-heading">
        <h2 id="faq-heading">Pricing rules &amp; FAQ</h2>
        <dl className="service-faq">
          <dt>How raw length is counted</dt>
          <dd>
            Raw length is the longest track of the session. Synced multitrack files from the same
            session count once; separate recordings joined into one episode are added together.
          </dd>
          <dt>If your files run over a tier</dt>
          <dd>We confirm the next tier with you before starting work.</dd>
          <dt>Revisions</dt>
          <dd>
            1 revision round is included. Additional rounds or brand-new content cuts are billed
            separately.
          </dd>
          <dt>Turnaround</dt>
          <dd>
            48 hours means 2 business days for full-service episodes. Severely damaged rescue jobs
            get a turnaround estimate after the free 2-minute sample listen.
          </dd>
          <dt>Powered by PodParlor</dt>
          <dd>
            Editing and rescue use PodParlor plus hands-on review. PodParlor itself is a local Mac
            suite still coming soon — see{' '}
            <Link to="/apps/">the rooms on /apps/</Link> if you want to follow that build.
          </dd>
        </dl>
      </section>
    </div>
  )
}
