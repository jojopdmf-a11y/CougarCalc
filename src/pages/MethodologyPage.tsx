import { Link } from 'react-router-dom'
import { SitePage } from '../components/SitePage'

export function MethodologyPage() {
  return (
    <SitePage
      title="Methodology"
      description="CougarCalc tools use published acoustic, audio, and luthier formulas, with worked examples, explicit units and rounding, cited primary sources, and educational disclaimers."
      kicker="CougarCalc"
    >
      <div className="prose">
        <p>
          Each calculator is a reference tool. The math is published acoustic, audio, or luthier
          formula work, not a private model and not a manufacturer preset.
        </p>
        <h2>What we publish on each tool</h2>
        <ul>
          <li>The formula or method, with units written out.</li>
          <li>Rounding shown in the result, not hidden in the code path.</li>
          <li>A worked example you can recompute.</li>
          <li>Assumptions and limitations next to the inputs.</li>
          <li>Primary sources cited on the page that uses them.</li>
          <li>An educational / reference disclaimer. These are not measurement systems, shop
            procedures, or compliance tools unless a page says otherwise in plain language.</li>
        </ul>
        <p>
          Live SVG diagrams follow the same inputs as the numeric result. They are there to show the
          geometry, not to replace a tape, a meter, or a manufacturer spec.
        </p>
        <p>
          If a constant, mapping, or length is not in a cited source, the tool stays empty or fails
          closed instead of inventing a number.
        </p>
        <p>
          <Link to="/tools/">Free tools</Link>
          {' · '}
          <Link to="/audio-live-sound/">Audio / live sound</Link>
          {' · '}
          <Link to="/guitar-building/">Guitar building</Link>
        </p>
      </div>
    </SitePage>
  )
}
