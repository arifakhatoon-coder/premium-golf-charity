import { NextResponse } from 'next/server';
import { db } from '../../../lib/db';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type') || 'kpis'; // kpis, payments, audit_logs, scores_audit

  try {
    if (type === 'kpis') {
      const stats = await db.getAnalytics();
      return NextResponse.json({ stats });
    }

    if (type === 'payments') {
      const payments = await db.getPayments();
      return NextResponse.json({ payments });
    }

    if (type === 'audit_logs') {
      const logs = await db.getAuditLogs();
      return NextResponse.json({ logs });
    }

    if (type === 'scores_audit') {
      const logs = await db.getScoreAuditLogs();
      return NextResponse.json({ logs });
    }

    return NextResponse.json({ error: 'Invalid analytics type' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, userId, subId, status, charityPercentage, charityId } = body;

    // User or Admin editing user's subscription configuration
    if (action === 'update_subscription') {
      if (!subId) {
        return NextResponse.json({ error: 'Subscription ID is required' }, { status: 400 });
      }

      const updates: any = {};
      if (charityPercentage !== undefined) {
        if (charityPercentage < 10 || charityPercentage > 100) {
          return NextResponse.json({ error: 'Charity percentage must be at least 10%.' }, { status: 400 });
        }
        updates.charity_percentage = Number(charityPercentage);
      }
      if (charityId !== undefined) {
        updates.charity_id = charityId;
      }
      if (status !== undefined) {
        updates.status = status;
      }

      const updated = await db.updateSubscriptionStatus(subId, status || 'active', updates);

      // If action done by admin, log it
      if (userId) {
        const prof = await db.getProfile(userId);
        if (prof && prof.role === 'administrator') {
          await db.logAdminAction(
            userId,
            'MANAGE_SUBSCRIPTION',
            `Admin updated subscription ${subId}. Status: ${status || 'unchanged'}, charityPct: ${charityPercentage || 'unchanged'}`
          );
        }
      }

      return NextResponse.json({ success: true, subscription: updated });
    }

    // Direct subscription lifecycle cancel/renew from dashboard
    if (action === 'cancel_subscription') {
      if (!subId) return NextResponse.json({ error: 'Subscription ID is required' }, { status: 400 });
      const updated = await db.updateSubscriptionStatus(subId, 'cancelled', { cancelled_at: new Date().toISOString() });
      return NextResponse.json({ success: true, subscription: updated });
    }

    if (action === 'renew_subscription') {
      if (!subId) return NextResponse.json({ error: 'Subscription ID is required' }, { status: 400 });
      const updated = await db.updateSubscriptionStatus(subId, 'active', { cancelled_at: undefined });
      return NextResponse.json({ success: true, subscription: updated });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
