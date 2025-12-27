import { NextResponse } from 'next/server';
import { scenarios } from '@/lib/db';
import type { Scenario } from '@/types';

export async function GET() {
  try {
    const data = scenarios.findMany();
    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('Error fetching scenarios:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch scenarios' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json() as Partial<Scenario>;
    const scenario = scenarios.create(body);
    return NextResponse.json({ success: true, data: scenario });
  } catch (error) {
    console.error('Error creating scenario:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create scenario' },
      { status: 500 }
    );
  }
}
