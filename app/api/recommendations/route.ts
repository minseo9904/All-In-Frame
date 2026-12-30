import { getLatest } from '../../../lib/latest.ts';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET() {
  const result = await getLatest(process.env.GENRANK_API_KEY);
  // Only public, filtered recommendations may be cached by a shared host.
  const cache = result.status === 'api'
    ? 'public, max-age=0, s-maxage=3600, stale-while-revalidate=60'
    : 'no-store';
  return Response.json(result, { headers: { 'Cache-Control': cache } });
}
