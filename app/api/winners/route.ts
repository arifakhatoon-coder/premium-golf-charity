import { NextResponse } from 'next/server';
import { db } from '../../../lib/db';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId');

  try {
    if (userId) {
      const winners = await db.getWinnersByUserId(userId);
      return NextResponse.json({ winners });
    }
    const winners = await db.getWinners();
    return NextResponse.json({ winners });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { winnerId, proofUrl, userId } = body;

    if (!winnerId || !proofUrl || !userId) {
      return NextResponse.json({ error: 'Missing required fields: winnerId, proofUrl, userId' }, { status: 400 });
    }

    // Verify winner belongs to this user or user is admin
    const winners = await db.getWinners();
    const winner = winners.find(w => w.id === winnerId);
    if (!winner) {
      return NextResponse.json({ error: 'Winner record not found' }, { status: 404 });
    }

    if (winner.user_id !== userId) {
      const profile = await db.getProfile(userId);
      if (!profile || profile.role !== 'administrator') {
        return NextResponse.json({ error: 'Forbidden: You cannot upload proof for another subscriber.' }, { status: 403 });
      }
    }

    const updatedWinner = await db.uploadWinnerProof(winnerId, proofUrl);
    return NextResponse.json({ success: true, winner: updatedWinner });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { winnerId, action, adminUserId, status } = body; // action: 'verify' or 'pay'

    if (!winnerId || !adminUserId) {
      return NextResponse.json({ error: 'Missing required fields: winnerId, adminUserId' }, { status: 400 });
    }

    // Verify admin role
    const adminProfile = await db.getProfile(adminUserId);
    if (!adminProfile || adminProfile.role !== 'administrator') {
      return NextResponse.json({ error: 'Forbidden: Admin access only.' }, { status: 403 });
    }

    if (action === 'verify') {
      if (status !== 'Approved' && status !== 'Rejected') {
        return NextResponse.json({ error: 'Invalid status choice. Must be Approved or Rejected.' }, { status: 400 });
      }
      const updated = await db.verifyWinner(winnerId, status);
      await db.logAdminAction(
        adminUserId,
        'VERIFY_WINNER',
        `Admin marked winner submission ID ${winnerId} as ${status}`
      );
      return NextResponse.json({ success: true, winner: updated });
    }

    if (action === 'pay') {
      const updated = await db.payWinner(winnerId);
      await db.logAdminAction(
        adminUserId,
        'PAY_WINNER',
        `Admin paid winner ID ${winnerId}`
      );
      return NextResponse.json({ success: true, winner: updated });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
