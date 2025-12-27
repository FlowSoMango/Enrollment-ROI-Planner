import { NextResponse } from 'next/server';
import { scenarios } from '@/lib/db';
import type { Scenario } from '@/types';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const scenario = scenarios.findById(id);
    
    if (!scenario) {
      return NextResponse.json(
        { success: false, error: 'Scenario not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ success: true, data: scenario });
  } catch (error) {
    console.error('Error fetching scenario:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch scenario' },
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
    const body = await request.json() as Partial<Scenario>;
    const scenario = scenarios.update(id, body);
    
    if (!scenario) {
      return NextResponse.json(
        { success: false, error: 'Scenario not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ success: true, data: scenario });
  } catch (error) {
    console.error('Error updating scenario:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update scenario' },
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
    const deleted = scenarios.delete(id);
    
    if (!deleted) {
      return NextResponse.json(
        { success: false, error: 'Cannot delete baseline scenario or scenario not found' },
        { status: 400 }
      );
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting scenario:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete scenario' },
      { status: 500 }
    );
  }
}
