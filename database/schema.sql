-- PostgreSQL Schema for Premium Golf & Charity Platform (Supabase-Optimized)

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Drop existing triggers and functions if they exist to start fresh
DROP TRIGGER IF EXISTS trg_limit_user_scores ON public.scores;
DROP TRIGGER IF EXISTS trg_audit_scores ON public.scores;
DROP FUNCTION IF EXISTS public.limit_user_scores();
DROP FUNCTION IF EXISTS public.audit_scores();

-- Drop tables if they exist
DROP TABLE IF EXISTS public.analytics CASCADE;
DROP TABLE IF EXISTS public.audit_logs CASCADE;
DROP TABLE IF EXISTS public.notifications CASCADE;
DROP TABLE IF EXISTS public.donations CASCADE;
DROP TABLE IF EXISTS public.winners CASCADE;
DROP TABLE IF EXISTS public.draws CASCADE;
DROP TABLE IF EXISTS public.scores_audit CASCADE;
DROP TABLE IF EXISTS public.scores CASCADE;
DROP TABLE IF EXISTS public.payments CASCADE;
DROP TABLE IF EXISTS public.subscriptions CASCADE;
DROP TABLE IF EXISTS public.charities CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;

-- 1. Profiles Table (Linked to Supabase Auth `auth.users`)
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    role TEXT NOT NULL DEFAULT 'subscriber' CHECK (role IN ('subscriber', 'administrator')),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for Profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Create basic policies for profiles
-- Allow anyone to read profiles (needed for leaderboard or public verification)
CREATE POLICY "Public profiles are viewable by everyone" ON public.profiles
    FOR SELECT USING (true);

-- Allow users to update their own profile
CREATE POLICY "Users can update their own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

-- 2. Charities Table
CREATE TABLE public.charities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    logo_url TEXT,
    featured BOOLEAN DEFAULT FALSE,
    impact_text TEXT NOT NULL, -- e.g., "plants 1 tree"
    impact_value_per_dollar NUMERIC(10, 4) DEFAULT 1.0, -- impact metric units per dollar
    target_amount NUMERIC(12, 2) DEFAULT 10000.00,
    raised_amount NUMERIC(12, 2) DEFAULT 0.00,
    events JSONB DEFAULT '[]'::jsonb, -- Array of objects: {title, date, location}
    gallery_images JSONB DEFAULT '[]'::jsonb, -- Array of image URLs
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX idx_charities_featured ON public.charities(featured);

-- 3. Subscriptions Table
CREATE TABLE public.subscriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    plan_type TEXT NOT NULL CHECK (plan_type IN ('monthly', 'yearly')),
    status TEXT NOT NULL CHECK (status IN ('active', 'grace_period', 'cancelled', 'expired')),
    amount NUMERIC(10, 2) NOT NULL,
    charity_id UUID NOT NULL REFERENCES public.charities(id) ON DELETE RESTRICT,
    charity_percentage NUMERIC(5, 2) DEFAULT 10.00 CHECK (charity_percentage >= 10.00 AND charity_percentage <= 100.00),
    starts_at TIMESTAMP WITH TIME ZONE NOT NULL,
    ends_at TIMESTAMP WITH TIME ZONE NOT NULL,
    cancelled_at TIMESTAMP WITH TIME ZONE,
    grace_ends_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX idx_subscriptions_user ON public.subscriptions(user_id);
CREATE INDEX idx_subscriptions_status ON public.subscriptions(status);

-- 4. Payments Table
CREATE TABLE public.payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    subscription_id UUID REFERENCES public.subscriptions(id) ON DELETE SET NULL,
    amount NUMERIC(10, 2) NOT NULL,
    currency TEXT DEFAULT 'USD',
    status TEXT NOT NULL CHECK (status IN ('pending', 'completed', 'failed')),
    payment_method TEXT DEFAULT 'card',
    type TEXT NOT NULL CHECK (type IN ('subscription', 'donation')),
    stripe_charge_id TEXT UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX idx_payments_user ON public.payments(user_id);

-- 5. Scores Table (Golf Stableford performance data)
CREATE TABLE public.scores (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    score INTEGER NOT NULL CHECK (score >= 1 AND score <= 45),
    score_date DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT uq_user_score_date UNIQUE (user_id, score_date)
);

CREATE INDEX idx_scores_user_date ON public.scores(user_id, score_date DESC);

-- 6. Scores Audit Table
CREATE TABLE public.scores_audit (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    score_id UUID NOT NULL,
    user_id UUID NOT NULL,
    old_score INTEGER,
    new_score INTEGER,
    old_score_date DATE,
    new_score_date DATE,
    action TEXT NOT NULL CHECK (action IN ('UPDATE', 'DELETE')),
    changed_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 7. Draws Table
CREATE TABLE public.draws (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    draw_date DATE NOT NULL,
    winning_numbers INTEGER[] NOT NULL, -- Array of 5 numbers (Stableford-like range)
    status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
    mode TEXT DEFAULT 'random' CHECK (mode IN ('random', 'weighted')),
    jackpot_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    total_prize_pool NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    published_at TIMESTAMP WITH TIME ZONE
);

-- 8. Winners Table
CREATE TABLE public.winners (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    draw_id UUID NOT NULL REFERENCES public.draws(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    match_tier INTEGER NOT NULL CHECK (match_tier IN (3, 4, 5)),
    prize_amount NUMERIC(12, 2) NOT NULL,
    proof_url TEXT,
    status TEXT DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Rejected', 'Paid')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX idx_winners_draw_user ON public.winners(draw_id, user_id);

-- 9. Donations Table (One-time separate charity contributions)
CREATE TABLE public.donations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    charity_id UUID NOT NULL REFERENCES public.charities(id) ON DELETE RESTRICT,
    amount NUMERIC(10, 2) NOT NULL,
    status TEXT DEFAULT 'completed',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 10. Notifications Table
CREATE TABLE public.notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX idx_notifications_user_unread ON public.notifications(user_id) WHERE is_read = FALSE;

-- 11. Audit Logs Table (Admin Actions)
CREATE TABLE public.audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    action TEXT NOT NULL,
    details TEXT,
    ip_address TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 12. Analytics Table (KPI cache)
CREATE TABLE public.analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    key TEXT UNIQUE NOT NULL,
    value NUMERIC(15, 2) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);


-- =========================================================================
-- TRIGGERS & PROCEDURES
-- =========================================================================

-- A. Rolling 5-Score Trigger (Maintains only latest 5 scores based on score_date DESC)
CREATE OR REPLACE FUNCTION public.limit_user_scores()
RETURNS TRIGGER AS $$
BEGIN
    DELETE FROM public.scores
    WHERE id IN (
        SELECT id FROM (
            SELECT id, row_number() OVER (PARTITION BY user_id ORDER BY score_date DESC, created_at DESC) as rn
            FROM public.scores
            WHERE user_id = NEW.user_id
        ) sub
        WHERE rn > 5
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_limit_user_scores
AFTER INSERT ON public.scores
FOR EACH ROW
EXECUTE FUNCTION public.limit_user_scores();


-- B. Scores Audit Trigger
CREATE OR REPLACE FUNCTION public.audit_scores()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'UPDATE' THEN
        INSERT INTO public.scores_audit(score_id, user_id, old_score, new_score, old_score_date, new_score_date, action)
        VALUES (OLD.id, OLD.user_id, OLD.score, NEW.score, OLD.score_date, NEW.score_date, 'UPDATE');
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        INSERT INTO public.scores_audit(score_id, user_id, old_score, new_score, old_score_date, new_score_date, action)
        VALUES (OLD.id, OLD.user_id, OLD.score, NULL, OLD.score_date, NULL, 'DELETE');
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_audit_scores
AFTER UPDATE OR DELETE ON public.scores
FOR EACH ROW
EXECUTE FUNCTION public.audit_scores();
