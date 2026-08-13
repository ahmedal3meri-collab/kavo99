import { NextResponse } from 'next/server';
import { commerce } from '@/lib/commerce';

/** Server-authoritative release state. The client never decides whether a
 *  drop is open, and never uses its own clock for the countdown. */
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const release = await commerce.getRelease();
    return NextResponse.json({ ...release, serverTime: new Date().toISOString() });
  } catch {
    // Fail closed: unknown state renders as OPENING RELEASE, never as OPEN.
    return NextResponse.json({ state: 'PRE_LAUNCH', error: 'RELEASE_UNAVAILABLE' }, { status: 503 });
  }
}
