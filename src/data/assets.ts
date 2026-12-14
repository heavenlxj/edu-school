// Static media (images, GLB models, audio) is hosted on Cloudflare R2 under the
// conut.ai public bucket. Upload them with scripts/upload-r2.py.
export const ASSET_BASE_URL = 'https://storage.conut.ai/public_assets/future_campus'

export function assetUrl(path: string): string {
  return `${ASSET_BASE_URL}/${path.replace(/^\/+/, '')}`
}
