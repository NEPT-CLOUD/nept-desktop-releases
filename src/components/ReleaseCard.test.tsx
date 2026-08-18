import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ReleaseCard } from './ReleaseCard'

describe('ReleaseCard', () => {
  it('renders grouped platform-specific download links', () => {
    render(<ReleaseCard featured device={{ platform: 'macOS', architecture: 'arm64' }} release={{
      id: 1, tag_name: 'v0.7.5', name: 'Nept Desktop 0.7.5', body: null,
      html_url: 'https://github.com/example/release', published_at: '2026-08-18T00:00:00Z', prerelease: false, draft: false,
      assets: [
        { name: 'Nept-0.7.5-arm64.dmg', browser_download_url: 'https://example.com/mac', size: 1000 },
        { name: 'Nept-Setup-0.7.5.exe', browser_download_url: 'https://example.com/windows', size: 2000 },
        { name: 'latest.yml', browser_download_url: 'https://example.com/metadata', size: 100 },
        { name: 'Nept.dmg.blockmap', browser_download_url: 'https://example.com/blockmap', size: 100 },
      ],
    }} />)
    expect(screen.getByText('Latest stable release')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /dmgapple silicon/i })).toHaveAttribute('href', 'https://example.com/mac')
    expect(screen.getByRole('link', { name: /recommended for macos.*download dmg/i })).toHaveAttribute('href', 'https://example.com/mac')
    expect(screen.getByRole('link', { name: /setup exe/i })).toHaveAttribute('href', 'https://example.com/windows')
    expect(screen.queryByRole('link', { name: /latest\.yml|blockmap/i })).not.toBeInTheDocument()
  })
})
