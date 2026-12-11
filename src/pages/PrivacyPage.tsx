import { SitePage } from '../components/SitePage'

export function PrivacyPage() {
  return (
    <SitePage
      title="Privacy"
      description="CougarCalc does not load analytics or tracking cookies. Calculator math runs in your browser. Emails to hello@cougarcalc.com are used only to respond."
      kicker="CougarCalc"
    >
      <div className="prose">
        <p>Last updated 11 December 2026.</p>
        <p>
          This site does not currently load analytics scripts or tracking cookies. Calculator math
          runs locally in your browser. Inputs you type into a calculator are not sent to a CougarCalc
          server.
        </p>
        <p>
          If you email{' '}
          <a href="mailto:hello@cougarcalc.com">hello@cougarcalc.com</a>
          , we use that message only to respond. We do not add you to a marketing list from a
          calculator page.
        </p>
        <p>
          The site is a static web app. Hosting and DNS providers may keep ordinary request logs
          (such as IP address, URL, and user agent) as part of serving the pages.
        </p>
        <p>If this changes, this page will be updated to match what the site actually does.</p>
      </div>
    </SitePage>
  )
}
