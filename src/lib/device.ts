import { type Platform, type ReleaseAsset, isDownloadAsset, platformForAsset } from './releases'

export type CpuArchitecture = 'arm64' | 'x64'

export interface Device {
  platform: Exclude<Platform, 'Other'> | null
  architecture: CpuArchitecture | null
}

type UserAgentData = {
  platform?: string
  architecture?: string
  bitness?: string
  getHighEntropyValues?: (hints: string[]) => Promise<{ platform?: string; architecture?: string; bitness?: string }>
}

function platformFromText(value: string): Device['platform'] {
  const text = value.toLowerCase()
  if (/mac|ios/.test(text)) return 'macOS'
  if (/win/.test(text)) return 'Windows'
  if (/linux|x11/.test(text)) return 'Linux'
  return null
}

function architectureFromText(value: string): CpuArchitecture | null {
  const text = value.toLowerCase()
  if (/arm|aarch64/.test(text)) return 'arm64'
  if (/x64|x86_64|amd64|intel|win64/.test(text)) return 'x64'
  return null
}

export function deviceFromUserAgent(userAgent: string, platform = ''): Device {
  return {
    platform: platformFromText(platform) ?? platformFromText(userAgent),
    architecture: architectureFromText(userAgent),
  }
}

export async function detectDevice(): Promise<Device> {
  const initial = deviceFromUserAgent(navigator.userAgent, navigator.platform)
  const userAgentData = (navigator as Navigator & { userAgentData?: UserAgentData }).userAgentData
  if (!userAgentData?.getHighEntropyValues) return initial

  try {
    const values = await userAgentData.getHighEntropyValues(['platform', 'architecture', 'bitness'])
    return {
      platform: platformFromText(values.platform ?? '') ?? initial.platform,
      architecture: architectureFromText(values.architecture ?? '') ?? initial.architecture,
    }
  } catch {
    return initial
  }
}

function assetArchitecture(asset: ReleaseAsset): CpuArchitecture | null {
  return architectureFromText(asset.name)
}

function assetPriority(asset: ReleaseAsset): number {
  const name = asset.name.toLowerCase()
  if (name.endsWith('.dmg') || /setup.*\.exe$/.test(name) || name.endsWith('.appimage')) return 0
  if (name.endsWith('.exe') || name.endsWith('.deb')) return 1
  return 2
}

export function recommendedAsset(assets: ReleaseAsset[], device: Device): ReleaseAsset | null {
  if (!device.platform || !device.architecture) return null
  const matches = assets
    .filter(isDownloadAsset)
    .filter((asset) => platformForAsset(asset.name) === device.platform)
    .filter((asset) => {
      const architecture = assetArchitecture(asset)
      return architecture === device.architecture
        || (device.platform === 'Windows' && device.architecture === 'x64' && architecture === null)
    })
    .sort((first, second) => assetPriority(first) - assetPriority(second))
  return matches[0] ?? null
}

export function deviceLabel(device: Device): string {
  if (!device.platform) return 'your device'
  const architecture = device.architecture === 'arm64'
    ? device.platform === 'macOS' ? 'Apple silicon' : 'ARM64'
    : device.architecture === 'x64' ? device.platform === 'macOS' ? 'Intel Mac' : 'x64'
    : null
  return architecture ? `${device.platform} · ${architecture}` : device.platform
}
