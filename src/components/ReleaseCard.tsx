import type { Release } from '../lib/releases'
import { architectureForAsset, formatForAsset, formatSize, isDownloadAsset, platformForAsset, releaseTitle } from '../lib/releases'

export function ReleaseCard({ release, featured = false }: { release: Release; featured?: boolean }) {
  const downloads = release.assets.filter(isDownloadAsset)
  const grouped = downloads.reduce<Record<string, typeof release.assets>>((groups, asset) => {
    const platform = platformForAsset(asset.name)
    groups[platform] = [...(groups[platform] ?? []), asset]
    return groups
  }, {})
  return <article className={`release-card ${featured ? 'featured' : ''}`} aria-label={`${releaseTitle(release)} release`}>
    <div className="release-heading">
      <div><p className="eyebrow">{featured ? 'Latest stable release' : release.prerelease ? 'Pre-release' : 'Release'}</p><h2>{releaseTitle(release)}</h2><p className="release-meta">{release.tag_name} · {release.published_at ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(release.published_at)) : 'Date unavailable'}</p></div>
      <a className="source-link" href={release.html_url}>View on GitHub <span aria-hidden="true">↗</span></a>
    </div>
    {release.body && <p className="notes">{release.body.split('\n').find(Boolean)?.replace(/^#+\s*/, '')}</p>}
    {downloads.length ? <div className="downloads">
      {(['macOS', 'Windows', 'Linux', 'Other'] as const).filter((platform) => grouped[platform]?.length).map((platform) => <section key={platform} className="platform-group" aria-label={`${platform} downloads`}>
        <h3>{platform}</h3><div className="asset-list">{grouped[platform].map((asset) => <a key={asset.browser_download_url} className="asset" href={asset.browser_download_url}>
          <span><strong>{formatForAsset(asset.name)}</strong>{architectureForAsset(asset.name, platform) && <small>{architectureForAsset(asset.name, platform)}</small>}</span><span className="asset-size">{formatSize(asset.size)} <span aria-hidden="true">↓</span></span>
        </a>)}</div>
      </section>)}
    </div> : <p className="empty-assets">No installer downloads are attached to this release.</p>}
  </article>
}
