import { NextResponse } from 'next/server';
import { db } from '../../../lib/db';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId');

  try {
    if (userId) {
      const scores = await db.getScores(userId);
      return NextResponse.json({ scores });
    }
    const scores = await db.getAllScores();
    return NextResponse.json({ scores });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId, score, date } = body;

    if (!userId || !score || !date) {
      return NextResponse.json({ error: 'Missing required fields: userId, score, date' }, { status: 400 });
    }

    // Verify user has an active subscription (Real-time check)
    const subscription = await db.getSubscriptionByUserId(userId);
    if (!subscription || (subscription.status !== 'active' && subscription.status !== 'grace_period')) {
      return NextResponse.json({ error: 'Access denied: Active subscription required to enter scores.' }, { status: 403 });
    }

    if (score < 1 || score > 45) {
      return NextResponse.json({ error: 'Stableford score must be between 1 and 45.' }, { status: 400 });
    }

    // Check duplicate date
    const userScores = await db.getScores(userId);
    if (userScores.some(s => s.score_date === date)) {
      return NextResponse.json({ error: 'A score is already logged for this date. No duplicates allowed.' }, { status: 400 });
    }

    const newScore = await db.addScore(userId, score, date);
    return NextResponse.json({ success: true, score: newScore });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { scoreId, score, date, adminUserId } = body;

    if (!scoreId || !score || !date) {
      return NextResponse.json({ error: 'Missing required fields: scoreId, score, date' }, { status: 400 });
    }

    if (score < 1 || score > 45) {
      return NextResponse.json({ error: 'Stableford score must be between 1 and 45.' }, { status: 400 });
    }

    const updatedScore = await db.updateScore(scoreId, score, date);

    // If an admin performs the edit, log it in the audit logs
    if (adminUserId) {
      await db.logAdminAction(
        adminUserId,
        'EDIT_SCORE',
        `Admin edited score ID ${scoreId} to value ${score} on ${date}`
      );
    }

    return NextResponse.json({ success: true, score: updatedScore });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const scoreId = searchParams.get('scoreId');
  const adminUserId = searchParams.get('adminUserId');

  if (!scoreId) {
    return NextResponse.json({ error: 'Score ID is required' }, { status: 400 });
  }

  try {
    const success = await db.deleteScore(scoreId);
    if (!success) {
      return NextResponse.json({ error: 'Score record not found' }, { status: 404 });
    }

    // If an admin performs the deletion, log it
    if (adminUserId) {
      await db.logAdminAction(
        adminUserId,
        'DELETE_SCORE',
        `Admin deleted score ID ${scoreId}`
      );
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
