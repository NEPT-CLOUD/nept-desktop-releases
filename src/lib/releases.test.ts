import { describe, expect, it, vi } from 'vitest'
import { architectureForAsset, formatForAsset, formatSize, getReleases, isDownloadAsset, platformForAsset, type Release } from './releases'
describe('release asset classification', () => {
  it('identifies supported operating-system packages', () => {
    expect(platformForAsset('Nept-1.0.0-arm64.dmg')).toBe('macOS')
    expect(platformForAsset('Nept Setup 1.0.0.exe')).toBe('Windows')
    expect(platformForAsset('Nept-1.0.0-x86_64.AppImage')).toBe('Linux')
    expect(platformForAsset('checksums.txt')).toBe('Other')
  })
  it('provides download metadata', () => {
    expect(architectureForAsset('Nept-arm64.dmg')).toBe('Apple silicon')
    expect(architectureForAsset('Nept-x64.dmg')).toBe('Intel Mac')
    expect(architectureForAsset('Nept-arm64.AppImage')).toBe('ARM64')
    expect(architectureForAsset('Nept-amd64.deb')).toBe('x64')
    expect(formatForAsset('Nept-Setup.exe')).toBe('Setup EXE')
    expect(formatForAsset('Nept-Portable.exe')).toBe('Portable EXE')
    expect(formatForAsset('Nept.AppImage')).toBe('AppImage')
    expect(formatSize(2_621_440)).toBe('2.5 MB')
  })
  it('excludes updater metadata and blockmaps from download assets', () => {
    expect(isDownloadAsset({ name: 'latest.yml', browser_download_url: '', size: 0 })).toBe(false)
    expect(isDownloadAsset({ name: 'Nept.dmg.blockmap', browser_download_url: '', size: 0 })).toBe(false)
    expect(isDownloadAsset({ name: 'Nept.dmg', browser_download_url: '', size: 0 })).toBe(true)
  })
  it('fetches every GitHub release page', async () => {
    const firstPage = Array.from({ length: 100 }, (_, id) => ({ id, tag_name: `v${id}`, name: null, body: null, html_url: '', published_at: null, prerelease: false, draft: false, assets: [] })) satisfies Release[]
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify(firstPage)))
      .mockResolvedValueOnce(new Response(JSON.stringify([{ ...firstPage[0], id: 101, tag_name: 'v101' }])))
    vi.stubGlobal('fetch', fetchMock)
    await expect(getReleases()).resolves.toHaveLength(101)
    expect(fetchMock).toHaveBeenNthCalledWith(1, expect.stringContaining('per_page=100&page=1'), expect.any(Object))
    expect(fetchMock).toHaveBeenNthCalledWith(2, expect.stringContaining('per_page=100&page=2'), expect.any(Object))
    vi.unstubAllGlobals()
  })
})
