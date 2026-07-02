-- Seeding Script for Premium Golf & Charity Platform (Supabase-Optimized)

-- 1. Seed Charities
-- We'll use fixed UUIDs so they are easy to reference in subsequent seeds and application logic
INSERT INTO public.charities (id, name, description, logo_url, featured, impact_text, impact_value_per_dollar, target_amount, raised_amount, events, gallery_images) VALUES
('c1111111-1111-1111-1111-111111111111', 'EcoForest Fund', 'EcoForest Fund is dedicated to restoring global forest ecosystems, combating climate change, and restoring habitats for endangered species. Every contribution helps plant native trees and manage carbon sinks.', 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=200&h=200&fit=crop', TRUE, 'plants 1 tree', 0.2000, 50000.00, 12500.00, 
'[{"title": "Annual Tree Planting Drive", "date": "2026-08-15", "location": "Portland, OR"}, {"title": "Forest Conservation Web Seminar", "date": "2026-09-02", "location": "Online"}]'::jsonb,
'["https://images.unsplash.com/photo-1448375240586-882707db888b?w=600&h=400&fit=crop", "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?w=600&h=400&fit=crop"]'::jsonb),

('c2222222-2222-2222-2222-222222222222', 'CleanWater Initiative', 'CleanWater Initiative implements clean drinking water projects in remote communities across the globe, constructing water filtration systems, clean wells, and teaching sanitation practices.', 'https://images.unsplash.com/photo-1548247416-ec66f4900b2e?w=200&h=200&fit=crop', TRUE, 'provides 5 days of clean water', 2.5000, 35000.00, 8750.00,
'[{"title": "Water Access Charity Golf Classic", "date": "2026-07-25", "location": "Pebble Beach, CA"}]'::jsonb,
'["https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=600&h=400&fit=crop", "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=600&h=400&fit=crop"]'::jsonb),

('c3333333-3333-3333-3333-333333333333', 'Global Meal Share', 'Global Meal Share is on a mission to eliminate child hunger by providing nutritious school meals to children in low-income areas, encouraging school enrollment and local agricultural supply chains.', 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=200&h=200&fit=crop', FALSE, 'provides 3 hot meals', 1.5000, 20000.00, 4200.00,
'[{"title": "Zero Hunger Auction Night", "date": "2026-10-10", "location": "New York, NY"}]'::jsonb,
'["https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=600&h=400&fit=crop"]'::jsonb)
ON CONFLICT (id) DO NOTHING;

-- 2. Seed Initial KPI Analytics
INSERT INTO public.analytics (key, value) VALUES
('active_subscribers', 2.00),
('total_revenue', 199.98),
('charity_contributions', 46.99), -- 10% of 19.99 ($2.00) + 25% of 179.99 ($44.99)
('draw_participation', 2.00),
('total_prize_pool', 99.99)
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
