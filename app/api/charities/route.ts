import { NextResponse } from 'next/server';
import { db } from '../../../lib/db';

export async function GET() {
  try {
    const charities = await db.getCharities();
    return NextResponse.json({ charities });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, userId, charityId, amount, name, description, logoUrl, impactText, targetAmount, featured } = body;

    // Direct Donation Flow
    if (action === 'donate') {
      if (!userId || !charityId || !amount) {
        return NextResponse.json({ error: 'Missing donation fields: userId, charityId, amount' }, { status: 400 });
      }
      const donation = await db.createDonation({
        user_id: userId,
        charity_id: charityId,
        amount: Number(amount),
        status: 'completed'
      });
      return NextResponse.json({ success: true, donation });
    }

    // Admin Flow: Create Charity
    if (action === 'create') {
      if (!userId) return NextResponse.json({ error: 'Admin user ID required' }, { status: 401 });
      const admin = await db.getProfile(userId);
      if (!admin || admin.role !== 'administrator') {
        return NextResponse.json({ error: 'Forbidden: Admin access only' }, { status: 403 });
      }

      const charity = await db.createCharity({
        name,
        description,
        logo_url: logoUrl || 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=200&h=200&fit=crop',
        featured: !!featured,
        impact_text: impactText || 'helps families in need',
        impact_value_per_dollar: 1.0,
        target_amount: Number(targetAmount) || 10000.00,
        raised_amount: 0.00,
        events: [],
        gallery_images: []
      });

      await db.logAdminAction(userId, 'CREATE_CHARITY', `Created charity: ${name}`);
      return NextResponse.json({ success: true, charity });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { userId, charityId, updates } = body;

    if (!userId || !charityId || !updates) {
      return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 });
    }

    const admin = await db.getProfile(userId);
    if (!admin || admin.role !== 'administrator') {
      return NextResponse.json({ error: 'Forbidden: Admin access only' }, { status: 403 });
    }

    const updated = await db.updateCharity(charityId, updates);
    await db.logAdminAction(userId, 'UPDATE_CHARITY', `Updated charity ID ${charityId}`);
    return NextResponse.json({ success: true, charity: updated });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const charityId = searchParams.get('charityId');
  const userId = searchParams.get('userId');

  if (!charityId || !userId) {
    return NextResponse.json({ error: 'Charity ID and User ID are required' }, { status: 400 });
  }

  try {
    const admin = await db.getProfile(userId);
    if (!admin || admin.role !== 'administrator') {
      return NextResponse.json({ error: 'Forbidden: Admin access only' }, { status: 403 });
    }

    const success = await db.deleteCharity(charityId);
    if (!success) {
      return NextResponse.json({ error: 'Charity not found' }, { status: 404 });
    }

    await db.logAdminAction(userId, 'DELETE_CHARITY', `Deleted charity ID ${charityId}`);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
