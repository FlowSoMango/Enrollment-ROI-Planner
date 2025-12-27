import { NextResponse } from 'next/server';
import { assumptions } from '@/lib/db';
import type { Assumptions } from '@/types';

export async function GET() {
  try {
    const data = assumptions.get();
    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('Error fetching assumptions:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch assumptions' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json() as Partial<Assumptions>;
    const updated = assumptions.update(body);
    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error('Error updating assumptions:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update assumptions' },
      { status: 500 }
    );
  }
}
