import type { Metadata, Viewport } from 'next';
import { features } from '@astraflame/shared';
import { siteFonts } from '../components/fonts';
import { Shell } from '../components/shell';
import './globals.css';
export const metadata: Metadata = {
  title: { default: 'AstraFlame · SI-Powered Microgravity Fire Safety Observatory', template: '%s · AstraFlame' },
  description: 'Interactive super-intelligence (SI) powered dashboard summarizing, ranking, and interpreting NASA microgravity combustion experiments for human space exploration. Built by Team Ocean for NASA Space Apps Challenge 2026.',
  authors: [{ name: 'Team Ocean' }],
};
export const viewport: Viewport = { themeColor: '#060a17' };
// Destinations with no working tool yet say so in the navigation (research tools are implemented for review).
const tags = Object.fromEntries(['/missions'].flatMap((route) => {
  const state = features.find((f) => f.route === route)?.state;
  return state === 'coming_soon' ? [[route, 'Soon']] : state === 'preview' ? [[route, 'Preview']] : [];
}));
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={siteFonts}><body><Shell tags={tags}>{children}</Shell></body></html>;
}
