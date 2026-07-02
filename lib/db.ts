import { createClient } from '@supabase/supabase-js';

// Define TS types for the platform
export interface Profile {
  id: string;
  name: string;
  email: string;
  role: 'subscriber' | 'administrator';
  status: 'active' | 'suspended';
  created_at: string;
}

export interface Charity {
  id: string;
  name: string;
  description: string;
  logo_url: string;
  featured: boolean;
  impact_text: string;
  impact_value_per_dollar: number;
  target_amount: number;
  raised_amount: number;
  events: { title: string; date: string; location: string }[];
  gallery_images: string[];
  created_at: string;
}

export interface Subscription {
  id: string;
  user_id: string;
  plan_type: 'monthly' | 'yearly';
  status: 'active' | 'grace_period' | 'cancelled' | 'expired';
  amount: number;
  charity_id: string;
  charity_percentage: number;
  starts_at: string;
  ends_at: string;
  cancelled_at?: string;
  grace_ends_at?: string;
  created_at: string;
}

export interface Payment {
  id: string;
  user_id: string;
  subscription_id?: string;
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed';
  payment_method: string;
  type: 'subscription' | 'donation';
  stripe_charge_id: string;
  created_at: string;
}

export interface Score {
  id: string;
  user_id: string;
  score: number;
  score_date: string;
  created_at: string;
}

export interface ScoreAudit {
  id: string;
  score_id: string;
  user_id: string;
  old_score: number | null;
  new_score: number | null;
  old_score_date: string | null;
  new_score_date: string | null;
  action: 'UPDATE' | 'DELETE';
  changed_at: string;
}

export interface Draw {
  id: string;
  draw_date: string;
  winning_numbers: number[];
  status: 'draft' | 'published';
  mode: 'random' | 'weighted';
  jackpot_amount: number;
  total_prize_pool: number;
  created_at: string;
  published_at?: string;
}

export interface Winner {
  id: string;
  draw_id: string;
  user_id: string;
  match_tier: number; // 3, 4, 5
  prize_amount: number;
  proof_url?: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Paid';
  created_at: string;
  updated_at: string;
  // Join properties (for convenience)
  profile_name?: string;
  profile_email?: string;
  draw_date?: string;
  winning_numbers?: number[];
}

export interface Donation {
  id: string;
  user_id: string;
  charity_id: string;
  amount: number;
  status: string;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface AuditLog {
  id: string;
  user_id?: string;
  action: string;
  details: string;
  ip_address?: string;
  created_at: string;
}

// In-Memory Database Fallback for server-side state persistence in development
class LocalMockDatabase {
  profiles: Profile[] = [];
  charities: Charity[] = [];
  subscriptions: Subscription[] = [];
  payments: Payment[] = [];
  scores: Score[] = [];
  scoresAudit: ScoreAudit[] = [];
  draws: Draw[] = [];
  winners: Winner[] = [];
  donations: Donation[] = [];
  notifications: Notification[] = [];
  auditLogs: AuditLog[] = [];
  analytics: Record<string, number> = {};

  constructor() {
    this.seed();
  }

  seed() {
    // 1. Seed Charities
    this.charities = [
      {
        id: 'c1111111-1111-1111-1111-111111111111',
        name: 'EcoForest Fund',
        description: 'EcoForest Fund is dedicated to restoring global forest ecosystems, combating climate change, and restoring habitats for endangered species.',
        logo_url: 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=200&h=200&fit=crop',
        featured: true,
        impact_text: 'plants 1 tree',
        impact_value_per_dollar: 0.2,
        target_amount: 50000.00,
        raised_amount: 12500.00,
        events: [
          { title: 'Annual Tree Planting Drive', date: '2026-08-15', location: 'Portland, OR' },
          { title: 'Forest Conservation Web Seminar', date: '2026-09-02', location: 'Online' }
        ],
        gallery_images: [
          'https://images.unsplash.com/photo-1448375240586-882707db888b?w=600&h=400&fit=crop',
          'https://images.unsplash.com/photo-1473448912268-2022ce9509d8?w=600&h=400&fit=crop'
        ],
        created_at: new Date().toISOString()
      },
      {
        id: 'c2222222-2222-2222-2222-222222222222',
        name: 'CleanWater Initiative',
        description: 'CleanWater Initiative implements clean drinking water projects in remote communities across the globe, constructing water filtration systems.',
        logo_url: 'https://images.unsplash.com/photo-1548247416-ec66f4900b2e?w=200&h=200&fit=crop',
        featured: true,
        impact_text: 'provides 5 days of clean water',
        impact_value_per_dollar: 2.5,
        target_amount: 35000.00,
        raised_amount: 8750.00,
        events: [
          { title: 'Water Access Charity Golf Classic', date: '2026-07-25', location: 'Pebble Beach, CA' }
        ],
        gallery_images: [
          'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=600&h=400&fit=crop',
          'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=600&h=400&fit=crop'
        ],
        created_at: new Date().toISOString()
      },
      {
        id: 'c3333333-3333-3333-3333-333333333333',
        name: 'Global Meal Share',
        description: 'Global Meal Share is on a mission to eliminate child hunger by providing nutritious school meals to children in low-income areas.',
        logo_url: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=200&h=200&fit=crop',
        featured: false,
        impact_text: 'provides 3 hot meals',
        impact_value_per_dollar: 1.5,
        target_amount: 20000.00,
        raised_amount: 4200.00,
        events: [
          { title: 'Zero Hunger Auction Night', date: '2026-10-10', location: 'New York, NY' }
        ],
        gallery_images: [
          'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=600&h=400&fit=crop'
        ],
        created_at: new Date().toISOString()
      }
    ];

    // 2. Seed Default Profiles
    this.profiles = [
      {
        id: 'u1111111-1111-1111-1111-111111111111',
        name: 'System Administrator',
        email: 'admin@platform.com',
        role: 'administrator',
        status: 'active',
        created_at: new Date().toISOString()
      },
      {
        id: 'u2222222-2222-2222-2222-222222222222',
        name: 'John Doe',
        email: 'john@golf.com',
        role: 'subscriber',
        status: 'active',
        created_at: new Date().toISOString()
      },
      {
        id: 'u3333333-3333-3333-3333-333333333333',
        name: 'Sarah Jenkins',
        email: 'sarah@golf.com',
        role: 'subscriber',
        status: 'active',
        created_at: new Date().toISOString()
      }
    ];

    // 3. Seed Subscriptions
    this.subscriptions = [
      {
        id: 's1111111-1111-1111-1111-111111111111',
        user_id: 'u2222222-2222-2222-2222-222222222222',
        plan_type: 'monthly',
        status: 'active',
        amount: 19.99,
        charity_id: 'c1111111-1111-1111-1111-111111111111',
        charity_percentage: 10.00,
        starts_at: '2026-06-15T00:00:00.000Z',
        ends_at: '2026-07-15T00:00:00.000Z',
        created_at: new Date().toISOString()
      },
      {
        id: 's2222222-2222-2222-2222-222222222222',
        user_id: 'u3333333-3333-3333-3333-333333333333',
        plan_type: 'yearly',
        status: 'active',
        amount: 179.99,
        charity_id: 'c2222222-2222-2222-2222-222222222222',
        charity_percentage: 25.00,
        starts_at: '2026-01-01T00:00:00.000Z',
        ends_at: '2027-01-01T00:00:00.000Z',
        created_at: new Date().toISOString()
      }
    ];

    // 4. Seed Payments
    this.payments = [
      {
        id: 'p1111111-1111-1111-1111-111111111111',
        user_id: 'u2222222-2222-2222-2222-222222222222',
        subscription_id: 's1111111-1111-1111-1111-111111111111',
        amount: 19.99,
        currency: 'USD',
        status: 'completed',
        payment_method: 'card',
        type: 'subscription',
        stripe_charge_id: 'ch_mock_stripe_john_01',
        created_at: '2026-06-15T00:00:00.000Z'
      },
      {
        id: 'p2222222-2222-2222-2222-222222222222',
        user_id: 'u3333333-3333-3333-3333-333333333333',
        subscription_id: 's2222222-2222-2222-2222-222222222222',
        amount: 179.99,
        currency: 'USD',
        status: 'completed',
        payment_method: 'card',
        type: 'subscription',
        stripe_charge_id: 'ch_mock_stripe_sarah_01',
        created_at: '2026-01-01T00:00:00.000Z'
      }
    ];

    // 5. Seed Golf Scores (5 per user)
    this.scores = [
      // John Doe
      { id: 'sc11', user_id: 'u2222222-2222-2222-2222-222222222222', score: 36, score_date: '2026-06-01', created_at: '2026-06-01T08:00:00Z' },
      { id: 'sc12', user_id: 'u2222222-2222-2222-2222-222222222222', score: 38, score_date: '2026-06-05', created_at: '2026-06-05T08:00:00Z' },
      { id: 'sc13', user_id: 'u2222222-2222-2222-2222-222222222222', score: 40, score_date: '2026-06-10', created_at: '2026-06-10T08:00:00Z' },
      { id: 'sc14', user_id: 'u2222222-2222-2222-2222-222222222222', score: 42, score_date: '2026-06-15', created_at: '2026-06-15T08:00:00Z' },
      { id: 'sc15', user_id: 'u2222222-2222-2222-2222-222222222222', score: 35, score_date: '2026-06-20', created_at: '2026-06-20T08:00:00Z' },
      // Sarah Jenkins
      { id: 'sc21', user_id: 'u3333333-3333-3333-3333-333333333333', score: 38, score_date: '2026-06-02', created_at: '2026-06-02T08:00:00Z' },
      { id: 'sc22', user_id: 'u3333333-3333-3333-3333-333333333333', score: 40, score_date: '2026-06-06', created_at: '2026-06-06T08:00:00Z' },
      { id: 'sc23', user_id: 'u3333333-3333-3333-3333-333333333333', score: 42, score_date: '2026-06-12', created_at: '2026-06-12T08:00:00Z' },
      { id: 'sc24', user_id: 'u3333333-3333-3333-3333-333333333333', score: 35, score_date: '2026-06-18', created_at: '2026-06-18T08:00:00Z' },
      { id: 'sc25', user_id: 'u3333333-3333-3333-3333-333333333333', score: 45, score_date: '2026-06-22', created_at: '2026-06-22T08:00:00Z' }
    ];

    // 6. Seed Analytics
    this.analytics = {
      active_subscribers: 2,
      total_revenue: 199.98,
      charity_contributions: 46.99,
      draw_participation: 2,
      total_prize_pool: 99.99,
      jackpot_rollover: 1500.00 // Seed with some jackpot starting value
    };

    // 7. Seed initial draw
    this.draws = [
      {
        id: 'd1111111-1111-1111-1111-111111111111',
        draw_date: '2026-06-30',
        winning_numbers: [35, 38, 40, 42, 45],
        status: 'published',
        mode: 'random',
        jackpot_amount: 1500.00,
        total_prize_pool: 99.99,
        created_at: '2026-06-30T00:00:00Z',
        published_at: '2026-06-30T20:00:00Z'
      }
    ];

    // Seed Winners from the first draw
    // John matches 35, 38, 40, 42 -> 4 numbers matched
    // Sarah matches 38, 40, 42, 35, 45 -> 5 numbers matched
    this.winners = [
      {
        id: 'w1111111-1111-1111-1111-111111111111',
        draw_id: 'd1111111-1111-1111-1111-111111111111',
        user_id: 'u3333333-3333-3333-3333-333333333333',
        match_tier: 5,
        prize_amount: 1539.99, // Rollover jackpot + 40% of pool
        status: 'Pending',
        created_at: '2026-06-30T21:00:00Z',
        updated_at: '2026-06-30T21:00:00Z'
      },
      {
        id: 'w2222222-2222-2222-2222-222222222222',
        draw_id: 'd1111111-1111-1111-1111-111111111111',
        user_id: 'u2222222-2222-2222-2222-222222222222',
        match_tier: 4,
        prize_amount: 34.99, // 35% of pool
        status: 'Paid',
        proof_url: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600',
        created_at: '2026-06-30T21:00:00Z',
        updated_at: '2026-06-30T23:00:00Z'
      }
    ];

    // Seed notifications
    this.notifications = [
      {
        id: 'n1',
        user_id: 'u3333333-3333-3333-3333-333333333333',
        title: 'Congratulations!',
        message: 'You matched 5 numbers in the June 30 Draw! Upload your score screenshot to claim your $1,539.99 prize.',
        is_read: false,
        created_at: new Date().toISOString()
      }
    ];
  }
}

// Global variable representing local mock db
let mockDb: LocalMockDatabase;
if (typeof global !== 'undefined') {
  if (!(global as any)._mockDb) {
    (global as any)._mockDb = new LocalMockDatabase();
  }
  mockDb = (global as any)._mockDb;
} else {
  mockDb = new LocalMockDatabase();
}

// Check if we should use live Supabase database
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const isSupabaseConfigured = supabaseUrl !== '' && supabaseAnonKey !== '';

export const supabase = isSupabaseConfigured 
  ? createClient(supabaseUrl, supabaseAnonKey) 
  : null;

// Database Access Wrapper Service (Hybrid Layer)
export const db = {
  isMock: !isSupabaseConfigured,

  // --- CHARITIES ---
  async getCharities(): Promise<Charity[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('charities').select('*');
      if (error) throw error;
      return data || [];
    }
    return mockDb.charities;
  },

  async getCharityById(id: string): Promise<Charity | null> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('charities').select('*').eq('id', id).single();
      if (error) return null;
      return data;
    }
    return mockDb.charities.find(c => c.id === id) || null;
  },

  async createCharity(charity: Omit<Charity, 'id' | 'created_at'>): Promise<Charity> {
    const newCharity: Charity = {
      ...charity,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString()
    };
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('charities').insert([newCharity]).select().single();
      if (error) throw error;
      return data;
    }
    mockDb.charities.push(newCharity);
    return newCharity;
  },

  async updateCharity(id: string, charity: Partial<Charity>): Promise<Charity> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('charities').update(charity).eq('id', id).select().single();
      if (error) throw error;
      return data;
    }
    const idx = mockDb.charities.findIndex(c => c.id === id);
    if (idx === -1) throw new Error('Charity not found');
    mockDb.charities[idx] = { ...mockDb.charities[idx], ...charity };
    return mockDb.charities[idx];
  },

  async deleteCharity(id: string): Promise<boolean> {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('charities').delete().eq('id', id);
      if (error) throw error;
      return true;
    }
    const idx = mockDb.charities.findIndex(c => c.id === id);
    if (idx === -1) return false;
    mockDb.charities.splice(idx, 1);
    return true;
  },

  // --- PROFILES ---
  async getProfiles(): Promise<Profile[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('profiles').select('*');
      if (error) throw error;
      return data || [];
    }
    return mockDb.profiles;
  },

  async getProfile(id: string): Promise<Profile | null> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('profiles').select('*').eq('id', id).single();
      if (error) return null;
      return data;
    }
    return mockDb.profiles.find(p => p.id === id) || null;
  },

  async getProfileByEmail(email: string): Promise<Profile | null> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('profiles').select('*').eq('email', email).single();
      if (error) return null;
      return data;
    }
    return mockDb.profiles.find(p => p.email.toLowerCase() === email.toLowerCase()) || null;
  },

  async createProfile(profile: Profile): Promise<Profile> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('profiles').insert([profile]).select().single();
      if (error) throw error;
      return data;
    }
    mockDb.profiles.push(profile);
    return profile;
  },

  async updateProfile(id: string, updates: Partial<Profile>): Promise<Profile> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('profiles').update(updates).eq('id', id).select().single();
      if (error) throw error;
      return data;
    }
    const idx = mockDb.profiles.findIndex(p => p.id === id);
    if (idx === -1) throw new Error('Profile not found');
    mockDb.profiles[idx] = { ...mockDb.profiles[idx], ...updates };
    return mockDb.profiles[idx];
  },

  // --- SUBSCRIPTIONS ---
  async getSubscriptions(): Promise<Subscription[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('subscriptions').select('*');
      if (error) throw error;
      return data || [];
    }
    return mockDb.subscriptions;
  },

  async getSubscriptionByUserId(userId: string): Promise<Subscription | null> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('subscriptions').select('*').eq('user_id', userId).single();
      if (error) return null;
      return data;
    }
    return mockDb.subscriptions.find(s => s.user_id === userId) || null;
  },

  async createSubscription(sub: Omit<Subscription, 'id' | 'created_at'>): Promise<Subscription> {
    const newSub: Subscription = {
      ...sub,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString()
    };
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('subscriptions').insert([newSub]).select().single();
      if (error) throw error;
      return data;
    }
    // Remove any existing subscription for this user
    mockDb.subscriptions = mockDb.subscriptions.filter(s => s.user_id !== sub.user_id);
    mockDb.subscriptions.push(newSub);

    // Track Payment record for subscription initiation
    await this.createPayment({
      user_id: sub.user_id,
      subscription_id: newSub.id,
      amount: sub.amount,
      currency: 'USD',
      status: 'completed',
      payment_method: 'card',
      type: 'subscription',
      stripe_charge_id: 'ch_mock_' + Math.random().toString(36).substring(7)
    });

    // Update analytics
    mockDb.analytics.active_subscribers = mockDb.subscriptions.filter(s => s.status === 'active' || s.status === 'grace_period').length;
    mockDb.analytics.total_revenue = (mockDb.analytics.total_revenue || 0) + sub.amount;
    const charityContribution = (sub.amount * sub.charity_percentage) / 100;
    mockDb.analytics.charity_contributions = (mockDb.analytics.charity_contributions || 0) + charityContribution;
    mockDb.analytics.total_prize_pool = (mockDb.analytics.total_prize_pool || 0) + (sub.amount * 0.50); // Allocate 50% of revenue to prize pool

    // Update charity raised amount
    const charityIdx = mockDb.charities.findIndex(c => c.id === sub.charity_id);
    if (charityIdx !== -1) {
      mockDb.charities[charityIdx].raised_amount += charityContribution;
    }

    return newSub;
  },

  async updateSubscriptionStatus(id: string, status: Subscription['status'], extra?: Partial<Subscription>): Promise<Subscription> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('subscriptions').update({ status, ...extra, updated_at: new Date().toISOString() }).eq('id', id).select().single();
      if (error) throw error;
      return data;
    }
    const idx = mockDb.subscriptions.findIndex(s => s.id === id);
    if (idx === -1) throw new Error('Subscription not found');
    mockDb.subscriptions[idx] = { ...mockDb.subscriptions[idx], status, ...extra };
    
    // Update active subscriber counts
    mockDb.analytics.active_subscribers = mockDb.subscriptions.filter(s => s.status === 'active' || s.status === 'grace_period').length;

    return mockDb.subscriptions[idx];
  },

  // --- GOLF SCORES ---
  async getScores(userId: string): Promise<Score[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('scores').select('*').eq('user_id', userId).order('score_date', { ascending: false });
      if (error) throw error;
      return data || [];
    }
    return mockDb.scores
      .filter(s => s.user_id === userId)
      .sort((a, b) => new Date(b.score_date).getTime() - new Date(a.score_date).getTime());
  },

  async getAllScores(): Promise<Score[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('scores').select('*').order('score_date', { ascending: false });
      if (error) throw error;
      return data || [];
    }
    return mockDb.scores;
  },

  async addScore(userId: string, scoreVal: number, scoreDate: string): Promise<Score> {
    if (scoreVal < 1 || scoreVal > 45) {
      throw new Error('Stableford score must be between 1 and 45.');
    }

    // Verify no duplicate score on the same date
    const existingScores = await this.getScores(userId);
    const dateExists = existingScores.some(s => s.score_date === scoreDate);
    if (dateExists) {
      throw new Error('A score has already been logged for this date. No duplicates allowed.');
    }

    const newScore: Score = {
      id: crypto.randomUUID(),
      user_id: userId,
      score: scoreVal,
      score_date: scoreDate,
      created_at: new Date().toISOString()
    };

    if (isSupabaseConfigured && supabase) {
      // Direct Supabase insert
      // Note: The rolling trigger in the schema will delete the oldest if we go > 5
      const { data, error } = await supabase.from('scores').insert([newScore]).select().single();
      if (error) throw error;
      return data;
    }

    // Local Mock Trigger Implementation
    mockDb.scores.push(newScore);

    // Enforce rolling 5-score limit
    const userScores = mockDb.scores
      .filter(s => s.user_id === userId)
      .sort((a, b) => new Date(b.score_date).getTime() - new Date(a.score_date).getTime()); // newest first

    if (userScores.length > 5) {
      // Find oldest scores beyond index 4 (latest 5 kept)
      const oldestToDiscard = userScores.slice(5);
      const discardIds = oldestToDiscard.map(s => s.id);
      
      // Perform deletion
      mockDb.scores = mockDb.scores.filter(s => !discardIds.includes(s.id));
    }

    return newScore;
  },

  async updateScore(scoreId: string, scoreVal: number, scoreDate: string): Promise<Score> {
    if (scoreVal < 1 || scoreVal > 45) {
      throw new Error('Stableford score must be between 1 and 45.');
    }

    if (isSupabaseConfigured && supabase) {
      // Trigger trg_audit_scores will fire automatically on Postgres
      const { data, error } = await supabase.from('scores').update({ score: scoreVal, score_date: scoreDate }).eq('id', scoreId).select().single();
      if (error) throw error;
      return data;
    }

    const idx = mockDb.scores.findIndex(s => s.id === scoreId);
    if (idx === -1) throw new Error('Score record not found');
    
    const oldScore = mockDb.scores[idx];

    // Check duplicate date constraint (excluding itself)
    const userScores = mockDb.scores.filter(s => s.user_id === oldScore.user_id && s.id !== scoreId);
    if (userScores.some(s => s.score_date === scoreDate)) {
      throw new Error('A score is already recorded for that date.');
    }

    // Audit logs entry
    const auditEntry: ScoreAudit = {
      id: crypto.randomUUID(),
      score_id: scoreId,
      user_id: oldScore.user_id,
      old_score: oldScore.score,
      new_score: scoreVal,
      old_score_date: oldScore.score_date,
      new_score_date: scoreDate,
      action: 'UPDATE',
      changed_at: new Date().toISOString()
    };
    mockDb.scoresAudit.push(auditEntry);

    // Apply update
    mockDb.scores[idx] = {
      ...oldScore,
      score: scoreVal,
      score_date: scoreDate
    };

    return mockDb.scores[idx];
  },

  async deleteScore(scoreId: string): Promise<boolean> {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('scores').delete().eq('id', scoreId);
      if (error) throw error;
      return true;
    }

    const idx = mockDb.scores.findIndex(s => s.id === scoreId);
    if (idx === -1) return false;

    const oldScore = mockDb.scores[idx];

    // Audit logs entry
    const auditEntry: ScoreAudit = {
      id: crypto.randomUUID(),
      score_id: scoreId,
      user_id: oldScore.user_id,
      old_score: oldScore.score,
      new_score: null,
      old_score_date: oldScore.score_date,
      new_score_date: null,
      action: 'DELETE',
      changed_at: new Date().toISOString()
    };
    mockDb.scoresAudit.push(auditEntry);

    // Apply deletion
    mockDb.scores.splice(idx, 1);
    return true;
  },

  async getScoreAuditLogs(): Promise<ScoreAudit[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('scores_audit').select('*').order('changed_at', { ascending: false });
      if (error) throw error;
      return data || [];
    }
    return mockDb.scoresAudit.sort((a, b) => new Date(b.changed_at).getTime() - new Date(a.changed_at).getTime());
  },

  // --- DRAWS & REWARDS ENGINE ---
  async getDraws(): Promise<Draw[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('draws').select('*').order('draw_date', { ascending: false });
      if (error) throw error;
      return data || [];
    }
    return mockDb.draws.sort((a, b) => new Date(b.draw_date).getTime() - new Date(a.draw_date).getTime());
  },

  async createDraw(draw: Omit<Draw, 'id' | 'created_at'>): Promise<Draw> {
    const newDraw: Draw = {
      ...draw,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString()
    };
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('draws').insert([newDraw]).select().single();
      if (error) throw error;
      return data;
    }
    mockDb.draws.push(newDraw);
    return newDraw;
  },

  // Runs Draw Algorithm in Simulation Mode
  async runDrawSimulation(mode: 'random' | 'weighted', date: string): Promise<{
    winningNumbers: number[];
    prizePool: number;
    jackpot: number;
    winners: Omit<Winner, 'id' | 'created_at' | 'updated_at'>[];
  }> {
    // 1. Calculate prize pool based on current month's subscriptions
    // Dynamic Pool = 50% of monthly revenues + Carry Forward Jackpot
    const monthlySubs = mockDb.subscriptions.filter(s => s.status === 'active' || s.status === 'grace_period');
    const totalRevenue = monthlySubs.reduce((acc, sub) => acc + sub.amount, 0);
    const calculatedPrizePool = totalRevenue * 0.50; // Allocate 50%

    // Carry forward jackpot amount
    const carryForwardJackpot = mockDb.analytics.jackpot_rollover || 1000.00;

    // 2. Select Winning Numbers (1-45 Stableford range)
    let winningNumbers: number[] = [];

    if (mode === 'random') {
      const numbers = Array.from({ length: 45 }, (_, i) => i + 1);
      // Shuffle & pick 5
      for (let i = 0; i < 5; i++) {
        const randIdx = Math.floor(Math.random() * numbers.length);
        winningNumbers.push(numbers.splice(randIdx, 1)[0]);
      }
    } else {
      // Weighted mode: Count frequency of active subscribers' scores
      const activeUserIds = monthlySubs.map(s => s.user_id);
      const activeScores = mockDb.scores.filter(s => activeUserIds.includes(s.user_id));
      
      const freqMap: Record<number, number> = {};
      // Fill all numbers with frequency 1 baseline
      for (let i = 1; i <= 45; i++) freqMap[i] = 1;
      
      // Increment based on user scores
      activeScores.forEach(s => {
        if (freqMap[s.score] !== undefined) {
          freqMap[s.score] += 10; // High weight booster
        }
      });

      // Select 5 numbers based on weights
      const pool: number[] = [];
      Object.entries(freqMap).forEach(([numStr, freq]) => {
        const num = parseInt(numStr);
        for (let i = 0; i < freq; i++) {
          pool.push(num);
        }
      });

      while (winningNumbers.length < 5) {
        const randIdx = Math.floor(Math.random() * pool.length);
        const selected = pool[randIdx];
        if (!winningNumbers.includes(selected)) {
          winningNumbers.push(selected);
        }
      }
    }

    winningNumbers.sort((a, b) => a - b);

    // 3. Evaluate Winners
    const simulatedWinners: Omit<Winner, 'id' | 'created_at' | 'updated_at'>[] = [];
    const subscribers = mockDb.profiles.filter(p => p.role === 'subscriber' && p.status === 'active');
    
    const matchedUsers: Record<number, string[]> = {
      3: [],
      4: [],
      5: []
    };

    for (const sub of subscribers) {
      // Check subscription
      const subscription = mockDb.subscriptions.find(s => s.user_id === sub.id && (s.status === 'active' || s.status === 'grace_period'));
      if (!subscription) continue;

      const userScores = mockDb.scores
        .filter(s => s.user_id === sub.id)
        .map(s => s.score);

      // Count matches between user's scores and winning numbers
      const matches = userScores.filter(score => winningNumbers.includes(score)).length;
      
      if (matches >= 3) {
        matchedUsers[matches].push(sub.id);
      }
    }

    // Allocate Prize splits
    // 5-match: 40% of pool + Rollover Jackpot
    // 4-match: 35% of pool
    // 3-match: 25% of pool
    const pool5 = calculatedPrizePool * 0.40;
    const pool4 = calculatedPrizePool * 0.35;
    const pool3 = calculatedPrizePool * 0.25;

    // 5-match winners splits
    const winners5Count = matchedUsers[5].length;
    let actualJackpotAmount = carryForwardJackpot;
    if (winners5Count > 0) {
      const splitAmount = (carryForwardJackpot + pool5) / winners5Count;
      matchedUsers[5].forEach(userId => {
        simulatedWinners.push({
          draw_id: '', // Empty in simulation
          user_id: userId,
          match_tier: 5,
          prize_amount: Number(splitAmount.toFixed(2)),
          status: 'Pending'
        });
      });
    }

    // 4-match winners splits
    const winners4Count = matchedUsers[4].length;
    if (winners4Count > 0) {
      const splitAmount = pool4 / winners4Count;
      matchedUsers[4].forEach(userId => {
        simulatedWinners.push({
          draw_id: '',
          user_id: userId,
          match_tier: 4,
          prize_amount: Number(splitAmount.toFixed(2)),
          status: 'Pending'
        });
      });
    }

    // 3-match winners splits
    const winners3Count = matchedUsers[3].length;
    if (winners3Count > 0) {
      const splitAmount = pool3 / winners3Count;
      matchedUsers[3].forEach(userId => {
        simulatedWinners.push({
          draw_id: '',
          user_id: userId,
          match_tier: 3,
          prize_amount: Number(splitAmount.toFixed(2)),
          status: 'Pending'
        });
      });
    }

    return {
      winningNumbers,
      prizePool: calculatedPrizePool,
      jackpot: carryForwardJackpot,
      winners: simulatedWinners
    };
  },

  // Publishes Draw results and records actual winners
  async publishDraw(mode: 'random' | 'weighted', date: string): Promise<Draw> {
    const sim = await this.runDrawSimulation(mode, date);

    // Save Draw record
    const newDraw = await this.createDraw({
      draw_date: date,
      winning_numbers: sim.winningNumbers,
      status: 'published',
      mode,
      jackpot_amount: sim.jackpot,
      total_prize_pool: sim.prizePool,
      published_at: new Date().toISOString()
    });

    if (isSupabaseConfigured && supabase) {
      // For Supabase, write to PG
      for (const simWinner of sim.winners) {
        const winnerObj = {
          ...simWinner,
          id: crypto.randomUUID(),
          draw_id: newDraw.id,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        await supabase.from('winners').insert([winnerObj]);
        
        // Notify
        await this.createNotification(
          simWinner.user_id,
          'You Won a Draw Prize!',
          `Congratulations! You matched ${simWinner.match_tier} numbers in the draw of ${date}. You won $${simWinner.prize_amount}. Please upload screenshot proof to verify.`
        );
      }

      // If no 5-match winner, add 40% of this month's pool to rollover jackpot
      const winners5Count = sim.winners.filter(w => w.match_tier === 5).length;
      if (winners5Count === 0) {
        const pool5 = sim.prizePool * 0.40;
        const newJackpot = sim.jackpot + pool5;
        // In real PostgreSQL, we would update analytics/config
        await supabase.from('analytics').upsert({ key: 'jackpot_rollover', value: newJackpot, updated_at: new Date().toISOString() });
      } else {
        // Reset jackpot rollover
        await supabase.from('analytics').upsert({ key: 'jackpot_rollover', value: 1000.00, updated_at: new Date().toISOString() });
      }

      return newDraw;
    }

    // Local Mock DB Write
    for (const simWinner of sim.winners) {
      const winnerObj: Winner = {
        ...simWinner,
        id: crypto.randomUUID(),
        draw_id: newDraw.id,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      mockDb.winners.push(winnerObj);

      // Create Notification
      mockDb.notifications.push({
        id: crypto.randomUUID(),
        user_id: simWinner.user_id,
        title: 'You Won a Draw Prize!',
        message: `Congratulations! You matched ${simWinner.match_tier} numbers in the draw of ${date}. You won $${simWinner.prize_amount}. Please upload screenshot proof to verify.`,
        is_read: false,
        created_at: new Date().toISOString()
      });
    }

    const winners5Count = sim.winners.filter(w => w.match_tier === 5).length;
    if (winners5Count === 0) {
      const pool5 = sim.prizePool * 0.40;
      mockDb.analytics.jackpot_rollover = (mockDb.analytics.jackpot_rollover || 1000.00) + pool5;
    } else {
      mockDb.analytics.jackpot_rollover = 1000.00; // Reset
    }

    return newDraw;
  },

  // --- WINNERS & PAYOUTS ---
  async getWinners(): Promise<Winner[]> {
    let rawWinners: Winner[] = [];
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('winners').select(`
        *,
        profiles!winners_user_id_fkey(name, email),
        draws!winners_draw_id_fkey(draw_date, winning_numbers)
      `).order('created_at', { ascending: false });
      if (error) throw error;
      
      rawWinners = (data || []).map((w: any) => ({
        ...w,
        profile_name: w.profiles?.name,
        profile_email: w.profiles?.email,
        draw_date: w.draws?.draw_date,
        winning_numbers: w.draws?.winning_numbers
      }));
      return rawWinners;
    }

    // Mock implementation with profile and draw joins
    return mockDb.winners.map(w => {
      const prof = mockDb.profiles.find(p => p.id === w.user_id);
      const dr = mockDb.draws.find(d => d.id === w.draw_id);
      return {
        ...w,
        profile_name: prof?.name,
        profile_email: prof?.email,
        draw_date: dr?.draw_date,
        winning_numbers: dr?.winning_numbers
      };
    }).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  async getWinnersByUserId(userId: string): Promise<Winner[]> {
    const all = await this.getWinners();
    return all.filter(w => w.user_id === userId);
  },

  async uploadWinnerProof(winnerId: string, proofUrl: string): Promise<Winner> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('winners').update({ proof_url: proofUrl, status: 'Pending', updated_at: new Date().toISOString() }).eq('id', winnerId).select().single();
      if (error) throw error;
      return data;
    }
    const idx = mockDb.winners.findIndex(w => w.id === winnerId);
    if (idx === -1) throw new Error('Winner record not found');
    
    mockDb.winners[idx].proof_url = proofUrl;
    mockDb.winners[idx].status = 'Pending';
    mockDb.winners[idx].updated_at = new Date().toISOString();

    return mockDb.winners[idx];
  },

  async verifyWinner(winnerId: string, status: 'Approved' | 'Rejected'): Promise<Winner> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('winners').update({ status, updated_at: new Date().toISOString() }).eq('id', winnerId).select().single();
      if (error) throw error;
      return data;
    }
    const idx = mockDb.winners.findIndex(w => w.id === winnerId);
    if (idx === -1) throw new Error('Winner record not found');
    
    mockDb.winners[idx].status = status;
    mockDb.winners[idx].updated_at = new Date().toISOString();

    // Create a notification for user
    await this.createNotification(
      mockDb.winners[idx].user_id,
      `Prize Submission ${status}`,
      `Your screenshot proof upload for the draw prize has been ${status.toLowerCase()} by the administration.`
    );

    return mockDb.winners[idx];
  },

  async payWinner(winnerId: string): Promise<Winner> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('winners').update({ status: 'Paid', updated_at: new Date().toISOString() }).eq('id', winnerId).select().single();
      if (error) throw error;
      return data;
    }
    const idx = mockDb.winners.findIndex(w => w.id === winnerId);
    if (idx === -1) throw new Error('Winner record not found');
    
    mockDb.winners[idx].status = 'Paid';
    mockDb.winners[idx].updated_at = new Date().toISOString();

    // Track payment payout
    await this.createPayment({
      user_id: mockDb.winners[idx].user_id,
      amount: mockDb.winners[idx].prize_amount,
      currency: 'USD',
      status: 'completed',
      payment_method: 'bank_transfer',
      type: 'donation', // Payout
      stripe_charge_id: 'payout_mock_' + Math.random().toString(36).substring(7)
    });

    await this.createNotification(
      mockDb.winners[idx].user_id,
      'Prize Paid Out!',
      `Congratulations! Your prize amount of $${mockDb.winners[idx].prize_amount} has been successfully paid out.`
    );

    return mockDb.winners[idx];
  },

  // --- PAYMENTS & DONATIONS ---
  async getPayments(): Promise<Payment[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('payments').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    }
    return mockDb.payments.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  async createPayment(pay: Omit<Payment, 'id' | 'created_at'>): Promise<Payment> {
    const newPay: Payment = {
      ...pay,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString()
    };
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('payments').insert([newPay]).select().single();
      if (error) throw error;
      return data;
    }
    mockDb.payments.push(newPay);
    return newPay;
  },

  async getDonations(): Promise<Donation[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('donations').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    }
    return mockDb.donations.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  async createDonation(donation: Omit<Donation, 'id' | 'created_at'>): Promise<Donation> {
    const newDonation: Donation = {
      ...donation,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString()
    };
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('donations').insert([newDonation]).select().single();
      if (error) throw error;
      
      // Update raised amount on charity
      const { data: charity } = await supabase.from('charities').select('raised_amount').eq('id', donation.charity_id).single();
      if (charity) {
        await supabase.from('charities').update({ raised_amount: charity.raised_amount + donation.amount }).eq('id', donation.charity_id);
      }
      return data;
    }

    mockDb.donations.push(newDonation);

    // Track payment
    await this.createPayment({
      user_id: donation.user_id,
      amount: donation.amount,
      currency: 'USD',
      status: 'completed',
      payment_method: 'card',
      type: 'donation',
      stripe_charge_id: 'ch_mock_donation_' + Math.random().toString(36).substring(7)
    });

    // Update analytics
    mockDb.analytics.total_revenue = (mockDb.analytics.total_revenue || 0) + donation.amount;
    mockDb.analytics.charity_contributions = (mockDb.analytics.charity_contributions || 0) + donation.amount;

    // Update charity raised amount
    const charityIdx = mockDb.charities.findIndex(c => c.id === donation.charity_id);
    if (charityIdx !== -1) {
      mockDb.charities[charityIdx].raised_amount += donation.amount;
    }

    return newDonation;
  },

  // --- NOTIFICATIONS ---
  async getNotifications(userId: string): Promise<Notification[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('notifications').select('*').eq('user_id', userId).order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    }
    return mockDb.notifications
      .filter(n => n.user_id === userId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  async createNotification(userId: string, title: string, message: string): Promise<Notification> {
    const newNotif: Notification = {
      id: crypto.randomUUID(),
      user_id: userId,
      title,
      message,
      is_read: false,
      created_at: new Date().toISOString()
    };
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('notifications').insert([newNotif]).select().single();
      if (error) throw error;
      return data;
    }
    mockDb.notifications.push(newNotif);
    return newNotif;
  },

  async markNotificationRead(id: string): Promise<boolean> {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('notifications').update({ is_read: true }).eq('id', id);
      if (error) throw error;
      return true;
    }
    const idx = mockDb.notifications.findIndex(n => n.id === id);
    if (idx === -1) return false;
    mockDb.notifications[idx].is_read = true;
    return true;
  },

  // --- AUDIT LOGGING ---
  async getAuditLogs(): Promise<AuditLog[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('audit_logs').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    }
    return mockDb.auditLogs.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  async logAdminAction(userId: string, action: string, details: string, ipAddress?: string): Promise<AuditLog> {
    const log: AuditLog = {
      id: crypto.randomUUID(),
      user_id: userId,
      action,
      details,
      ip_address: ipAddress || '127.0.0.1',
      created_at: new Date().toISOString()
    };
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('audit_logs').insert([log]).select().single();
      if (error) throw error;
      return data;
    }
    mockDb.auditLogs.push(log);
    return log;
  },

  // --- ANALYTICS & STATS ---
  async getAnalytics(): Promise<Record<string, number>> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('analytics').select('*');
      if (error) throw error;
      const stats: Record<string, number> = {};
      (data || []).forEach((row: any) => {
        stats[row.key] = Number(row.value);
      });
      return stats;
    }
    // Dynamically calculate some stats to ensure accuracy in mock mode
    const subs = mockDb.subscriptions;
    const activeSubs = subs.filter(s => s.status === 'active' || s.status === 'grace_period');
    mockDb.analytics.active_subscribers = activeSubs.length;
    mockDb.analytics.total_revenue = mockDb.payments.filter(p => p.status === 'completed').reduce((sum, p) => sum + p.amount, 0);
    
    // Total contributions = sum of charity percentages on payments + one-time donations
    let totalContrib = 0;
    mockDb.payments.forEach(p => {
      if (p.status === 'completed') {
        if (p.type === 'subscription') {
          const sub = mockDb.subscriptions.find(s => s.id === p.subscription_id);
          if (sub) {
            totalContrib += (p.amount * sub.charity_percentage) / 100;
          } else {
            totalContrib += p.amount * 0.10; // Fallback
          }
        } else {
          totalContrib += p.amount; // One-time donations go 100% to charity
        }
      }
    });
    mockDb.analytics.charity_contributions = Number(totalContrib.toFixed(2));
    mockDb.analytics.draw_participation = activeSubs.length;
    mockDb.analytics.total_prize_pool = Number((mockDb.payments.filter(p => p.type === 'subscription').reduce((sum, p) => sum + p.amount, 0) * 0.50).toFixed(2));

    return mockDb.analytics;
  }
};
