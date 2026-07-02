import { NextResponse } from 'next/server';
import { db } from '../../../lib/db';

export async function GET() {
  try {
    const draws = await db.getDraws();
    return NextResponse.json({ draws });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, mode, date, adminUserId } = body;

    if (!adminUserId) {
      return NextResponse.json({ error: 'Unauthorized: Admin actions require authentication.' }, { status: 401 });
    }

    // Verify admin role
    const adminProfile = await db.getProfile(adminUserId);
    if (!adminProfile || adminProfile.role !== 'administrator') {
      return NextResponse.json({ error: 'Forbidden: Admin access only.' }, { status: 403 });
    }

    if (action === 'simulate') {
      const simulation = await db.runDrawSimulation(mode || 'random', date || new Date().toISOString().split('T')[0]);
      
      // Log simulator command
      await db.logAdminAction(
        adminUserId,
        'SIMULATE_DRAW',
        `Admin simulated a ${mode} draw for date ${date || 'today'}`
      );

      return NextResponse.json({ success: true, simulation });
    }

    if (action === 'publish') {
      const drawDate = date || new Date().toISOString().split('T')[0];
      const draw = await db.publishDraw(mode || 'random', drawDate);

      // Log publish action
      await db.logAdminAction(
        adminUserId,
        'PUBLISH_DRAW',
        `Admin officially published a ${mode} draw for date ${drawDate}. Draw ID: ${draw.id}`
      );

      return NextResponse.json({ success: true, draw });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
