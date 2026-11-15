import { MissionsPage } from '../../components/static-pages';
export const metadata = { title: 'Mission Map' };
export const dynamic = 'force-dynamic';
export default function Page() {
  return <MissionsPage playable />;
}
