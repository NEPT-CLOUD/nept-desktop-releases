export interface ReleaseAsset { name: string; browser_download_url: string; size: number }
export interface Release {
  id: number
  tag_name: string
  name: string | null
  body: string | null
  html_url: string
  published_at: string | null
  prerelease: boolean
  draft: boolean
  assets: ReleaseAsset[]
}

export type Platform = 'macOS' | 'Windows' | 'Linux' | 'Other'
const DOWNLOAD_EXTENSIONS = /\.(dmg|zip|exe|msi|appimage|deb|rpm|snap|flatpak)$/i

export function platformForAsset(name: string): Platform {
  const lower = name.toLowerCase()
  if (lower.endsWith('.dmg') || /(^|[-_.])(mac|darwin|osx)([-_.]|$)/.test(lower)) return 'macOS'
  if (lower.endsWith('.exe') || lower.endsWith('.msi')) return 'Windows'
  if (/\.(appimage|deb|rpm|snap|flatpak)$/.test(lower) || /(^|[-_.])(linux|ubuntu|fedora)([-_.]|$)/.test(lower)) return 'Linux'
  return 'Other'
}

export function architectureForAsset(name: string, platform = platformForAsset(name)): string | undefined {
  const lower = name.toLowerCase()
  if (/(arm64|aarch64|apple-silicon)/.test(lower)) return platform === 'macOS' ? 'Apple silicon' : 'ARM64'
  if (/(x64|x86_64|amd64|win32)/.test(lower)) return platform === 'macOS' ? 'Intel Mac' : 'x64'
  if (/\barmv?7\b/.test(lower)) return 'ARM 32-bit'
  return undefined
}

export function formatForAsset(name: string): string {
  const extension = name.toLowerCase().match(/\.([a-z0-9]+)$/)?.[1]
  if (extension === 'exe') {
    if (/portable/.test(name.toLowerCase())) return 'Portable EXE'
    if (/(setup|installer)/.test(name.toLowerCase())) return 'Setup EXE'
  }
  return extension === 'appimage' ? 'AppImage' : extension?.toUpperCase() ?? 'Download'
}

export function isDownloadAsset(asset: ReleaseAsset): boolean { return DOWNLOAD_EXTENSIONS.test(asset.name) }

export function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  const units = ['KB', 'MB', 'GB']
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)) - 1, units.length - 1)
  return `${(bytes / 1024 ** (index + 1)).toFixed(index === 0 ? 0 : 1)} ${units[index]}`
}

export function releaseTitle(release: Release): string { return release.name?.trim() || release.tag_name }

export async function getReleases(signal?: AbortSignal): Promise<Release[]> {
  const releases: Release[] = []
  for (let page = 1; ; page += 1) {
    const response = await fetch(`https://api.github.com/repos/NEPT-CLOUD/nept-desktop-releases/releases?per_page=100&page=${page}`, {
      signal,
      headers: { Accept: 'application/vnd.github+json' },
    })
    if (!response.ok) throw new Error(`GitHub returned ${response.status}`)
    const batch = await response.json() as Release[]
    releases.push(...batch)
    if (batch.length < 100) return releases.filter((release) => !release.draft)
  }
}
