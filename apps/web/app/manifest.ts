import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'AstraFlame · NASA Space Apps Fire Safety Observatory',
    short_name: 'AstraFlame',
    description: 'SI-powered microgravity combustion research workbench and 3D flight telemetry simulator.',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#2342c7',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
