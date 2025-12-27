import { NextResponse } from 'next/server';
import { specialists } from '@/lib/db';
import type { EnrollmentSpecialist } from '@/types';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const specialist = specialists.findById(id);
    
    if (!specialist) {
      return NextResponse.json(
        { success: false, error: 'Specialist not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ success: true, data: specialist });
  } catch (error) {
    console.error('Error fetching specialist:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch specialist' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json() as Partial<EnrollmentSpecialist>;
    const specialist = specialists.update(id, body);
    
    if (!specialist) {
      return NextResponse.json(
        { success: false, error: 'Specialist not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ success: true, data: specialist });
  } catch (error) {
    console.error('Error updating specialist:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update specialist' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const deleted = specialists.delete(id);
    
    if (!deleted) {
      return NextResponse.json(
        { success: false, error: 'Specialist not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting specialist:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete specialist' },
      { status: 500 }
    );
  }
}
