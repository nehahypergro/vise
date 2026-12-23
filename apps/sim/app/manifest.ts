// Modified for Vise branding.
import { INTEGRATION_COUNT_LABEL } from '@sim/deployment-config/integration-claims'
import type { MetadataRoute } from 'next'
import { WORKSPACES_PATH } from '@/lib/navigation/paths'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Vise',
    short_name: 'Vise',
    description: `Vise translates company workflows into background agents. It automates the business processes best suited for AI agents. Connect ${INTEGRATION_COUNT_LABEL} integrations and every major LLM.`,
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#244FC2',
    orientation: 'portrait-primary',
    icons: [
      {
        src: '/favicon/web-app-manifest-192x192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/favicon/web-app-manifest-512x512.png',
        sizes: '512x512',
        type: 'image/png',
      },
      {
        src: '/favicon/apple-touch-icon.png',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
    categories: ['productivity', 'developer', 'business'],
    shortcuts: [
      {
        name: 'Create Workflow',
        short_name: 'New',
        description: 'Create a new AI workflow',
        url: WORKSPACES_PATH,
      },
    ],
    lang: 'en-US',
    dir: 'ltr',
  }
}
