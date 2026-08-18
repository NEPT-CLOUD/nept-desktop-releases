import { describe, expect, it } from 'vitest'
import { deviceFromUserAgent, deviceLabel, recommendedAsset } from './device'

const assets = [
  { name: 'nept-arm64.dmg', browser_download_url: 'https://example.com/mac-arm', size: 1 },
  { name: 'nept-x64.dmg', browser_download_url: 'https://example.com/mac-x64', size: 1 },
  { name: 'nept-setup.exe', browser_download_url: 'https://example.com/windows', size: 1 },
  { name: 'nept-arm64.AppImage', browser_download_url: 'https://example.com/linux-arm', size: 1 },
  { name: 'nept-x86_64.AppImage', browser_download_url: 'https://example.com/linux-x64', size: 1 },
]

describe('device detection', () => {
  it('detects common platforms and architectures from browser signals', () => {
    expect(deviceFromUserAgent('Mozilla/5.0 (Macintosh; ARM64)', 'MacIntel')).toEqual({ platform: 'macOS', architecture: 'arm64' })
    expect(deviceFromUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 'Win32')).toEqual({ platform: 'Windows', architecture: 'x64' })
    expect(deviceFromUserAgent('Mozilla/5.0 (X11; Linux x86_64)', 'Linux x86_64')).toEqual({ platform: 'Linux', architecture: 'x64' })
  })

  it('selects the correct installer and does not guess an unknown architecture', () => {
    expect(recommendedAsset(assets, { platform: 'macOS', architecture: 'arm64' })?.name).toBe('nept-arm64.dmg')
    expect(recommendedAsset(assets, { platform: 'Linux', architecture: 'x64' })?.name).toBe('nept-x86_64.AppImage')
    expect(recommendedAsset(assets, { platform: 'Windows', architecture: 'x64' })?.name).toBe('nept-setup.exe')
    expect(recommendedAsset(assets, { platform: 'macOS', architecture: null })).toBeNull()
    expect(deviceLabel({ platform: 'macOS', architecture: 'arm64' })).toBe('macOS · Apple silicon')
  })
})
