import { NextResponse } from 'next/server';
import { specialists, seedDatabase } from '@/lib/db';
import type { EnrollmentSpecialist } from '@/types';

export async function GET() {
  try {
    // Seed database if empty
    seedDatabase();
    
    const data = specialists.findMany();
    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('Error fetching specialists:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch specialists' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json() as Partial<EnrollmentSpecialist>;
    const specialist = specialists.create(body);
    return NextResponse.json({ success: true, data: specialist });
  } catch (error) {
    console.error('Error creating specialist:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create specialist' },
      { status: 500 }
    );
  }
}
