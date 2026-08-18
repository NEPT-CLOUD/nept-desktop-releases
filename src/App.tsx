import { useEffect, useState } from 'react'
import { ReleaseCard } from './components/ReleaseCard'
import { detectDevice, type Device } from './lib/device'
import { getReleases, type Release } from './lib/releases'
import './styles.css'

const fallback = 'https://github.com/NEPT-CLOUD/nept-desktop-releases/releases'
export default function App() {
  const [releases, setReleases] = useState<Release[] | null>(null)
  const [error, setError] = useState(false)
  const [device, setDevice] = useState<Device | null>(null)
  useEffect(() => { const controller = new AbortController(); getReleases(controller.signal).then(setReleases).catch((e: unknown) => { if ((e as Error).name !== 'AbortError') setError(true) }); return () => controller.abort() }, [])
  useEffect(() => { detectDevice().then(setDevice) }, [])
  const stable = releases?.find((release) => !release.prerelease)
  return <><header><a className="brand" href="https://nept.cloud" aria-label="Nept home"><span className="brand-mark" aria-hidden="true">N</span><span>NEPT</span><span className="brand-product">DESKTOP</span></a><a className="github" href={fallback}>GitHub Releases <span aria-hidden="true">↗</span></a></header>
  <main><section className="hero"><p className="eyebrow">NEPT DESKTOP · DOWNLOADS</p><h1>Download.<br /><em>Ship Green.</em></h1><p>Nept Desktop brings your cloud workspace into one fast, focused native app.</p></section>
  <section className="mobile-coming" aria-labelledby="mobile-heading"><div><p className="eyebrow">NEPT MOBILE</p><h2 id="mobile-heading">Your workspace,<br />in your pocket.</h2><p>Nept Mobile is coming soon for iPhone and Android.</p></div><div className="store-badges" aria-label="Coming soon on mobile app stores"><span className="store-badge"><small>Coming soon on the</small><strong>App Store</strong></span><span className="store-badge"><small>Coming soon on</small><strong>Google Play</strong></span></div></section>
  {!releases && !error && <section className="state" aria-live="polite"><span className="spinner" aria-hidden="true" />Loading available releases…</section>}
  {error && <section className="state error" role="alert"><h2>Releases are temporarily unavailable.</h2><p>Try again shortly, or download directly from GitHub.</p><a className="button" href={fallback}>Open GitHub Releases <span aria-hidden="true">↗</span></a></section>}
  {releases && releases.length === 0 && <section className="state"><h2>No releases yet.</h2><p>Published Nept Desktop releases will appear here.</p><a className="button" href={fallback}>Open GitHub Releases <span aria-hidden="true">↗</span></a></section>}
  {releases && releases.length > 0 && <section className="release-section">{stable && <ReleaseCard release={stable} featured device={device} />}{stable && <h2 className="archive-title">All releases</h2>}{releases.filter((release) => release.id !== stable?.id).map((release) => <ReleaseCard key={release.id} release={release} />)}</section>}
  </main><footer><span>© {new Date().getFullYear()} Nept Cloud</span><a href="https://github.com/NEPT-CLOUD/nept-desktop-releases">Repository</a><a href={fallback}>Release archive</a></footer></>
}
