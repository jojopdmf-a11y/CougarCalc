import { Link } from 'react-router-dom'
import { PodParlorSiteLink } from '../components/podparlor'
import { SitePage } from '../components/SitePage'

export function AboutPage() {
  return (
    <SitePage
      title="About"
      description="CougarCalc is a focused toolbox of free browser-based calculators for audio and live-sound engineers and guitar builders, alongside PodParlor (https://podparlor.com) local Mac podcast apps."
      kicker="CougarCalc"
    >
      <div className="prose">
        <p>
          CougarCalc is a focused toolbox of free browser-based calculators for audio and live-sound
          engineers and guitar builders, alongside <PodParlorSiteLink />, a suite of local Mac
          podcast apps.
        </p>
        <p>
          The calculators run in your browser. There are twelve audio / live-sound tools and twelve
          guitar-building tools, plus a 3D guitar visualizer preview. PodParlor is a set of native
          macOS 14+ apps for Apple Silicon that run locally on your Mac; those apps are coming soon.
        </p>
        <p>
          <Link to="/tools/">Free tools</Link>
          {' · '}
          <PodParlorSiteLink />
          {' · '}
          <Link to="/apps/">Apps</Link>
          {' · '}
          <Link to="/methodology/">How the tools are built</Link>
        </p>
      </div>
      <section id="contact" className="prose">
        <h2>Contact</h2>
        <p>
          Email{' '}
          <a href="mailto:hello@cougarcalc.com">hello@cougarcalc.com</a>
          . That address is for CougarCalc and PodParlor, including the waitlist.
        </p>
      </section>
    </SitePage>
  )
}
