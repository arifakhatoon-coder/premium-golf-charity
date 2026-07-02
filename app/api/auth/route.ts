import { NextResponse } from 'next/server';
import { db } from '../../../lib/db';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const email = searchParams.get('email');

  if (!email) {
    return NextResponse.json({ error: 'Email parameter is required' }, { status: 400 });
  }

  try {
    const profile = await db.getProfileByEmail(email);
    if (!profile) {
      return NextResponse.json({ error: 'User profile not found' }, { status: 444 });
    }
    const subscription = await db.getSubscriptionByUserId(profile.id);
    return NextResponse.json({ profile, subscription });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, email, name, charityId, percentage, plan } = body;

    if (action === 'login') {
      const profile = await db.getProfileByEmail(email);
      if (!profile) {
        // Auto register in dev fallback to keep onboarding smooth
        const newId = crypto.randomUUID();
        const newProfile = {
          id: newId,
          name: email.split('@')[0],
          email: email,
          role: 'subscriber' as const,
          status: 'active' as const,
          created_at: new Date().toISOString()
        };
        await db.createProfile(newProfile);
        return NextResponse.json({ success: true, profile: newProfile, isNew: true });
      }
      return NextResponse.json({ success: true, profile });
    }

    if (action === 'register') {
      const existing = await db.getProfileByEmail(email);
      if (existing) {
        return NextResponse.json({ error: 'Email already exists' }, { status: 400 });
      }

      const newId = crypto.randomUUID();
      const newProfile = {
        id: newId,
        name,
        email,
        role: 'subscriber' as const,
        status: 'active' as const,
        created_at: new Date().toISOString()
      };
      await db.createProfile(newProfile);

      // Create Subscription
      const amount = plan === 'yearly' ? 179.99 : 19.99;
      const now = new Date();
      const ends = new Date();
      if (plan === 'yearly') ends.setFullYear(now.getFullYear() + 1);
      else ends.setMonth(now.getMonth() + 1);

      const subscription = await db.createSubscription({
        user_id: newId,
        plan_type: plan,
        status: 'active',
        amount,
        charity_id: charityId,
        charity_percentage: percentage || 10,
        starts_at: now.toISOString(),
        ends_at: ends.toISOString()
      });

      return NextResponse.json({ success: true, profile: newProfile, subscription });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
