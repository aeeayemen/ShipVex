-- ==============================================================================
-- ShipVex Logistics Database Schema (PostgreSQL / Supabase Compatible)
-- Dedicated Standalone Logistics Schema for shipvex_shipping Peer Network
-- Completely Decoupled from Client Storefronts (Aislexa / External Peers)
-- Compliant with Worldwide Agentic Web MVP Profile 0.3 Standards
-- ==============================================================================

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ------------------------------------------------------------------------------
-- 1. Table: svx_rate_rules
-- Stores carrier pricing tiers, weight surcharges, and SLA guarantees
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS svx_rate_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tier_code TEXT UNIQUE NOT NULL, -- e.g. 'STANDARD_GROUND', 'AIR_EXPRESS', 'SAME_DAY'
    tier_name TEXT NOT NULL,
    carrier_partner TEXT NOT NULL,
    base_fee NUMERIC(8, 2) NOT NULL DEFAULT 0.00,
    per_kg_fee NUMERIC(8, 2) NOT NULL DEFAULT 0.00,
    sla_days TEXT NOT NULL,
    free_threshold NUMERIC(8, 2) DEFAULT NULL, -- subtotal that unlocks free shipping
    cutoff_time TEXT DEFAULT '14:00',
    active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 2. Table: svx_shipments
-- Primary carrier parcel registry for all dispatched parcels
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS svx_shipments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tracking_number TEXT UNIQUE NOT NULL, -- e.g. 'SVX-84920'
    carrier_name TEXT NOT NULL DEFAULT 'ShipVex Ground Logistics',
    service_tier TEXT NOT NULL DEFAULT 'Standard Ground',
    origin_hub TEXT NOT NULL DEFAULT 'Central Distribution Hub',
    destination_city TEXT NOT NULL,
    destination_address TEXT,
    weight_kg NUMERIC(8, 2) NOT NULL DEFAULT 1.00,
    item_count INTEGER NOT NULL DEFAULT 1,
    declared_value NUMERIC(10, 2) DEFAULT 0.00,
    shipping_cost NUMERIC(8, 2) NOT NULL DEFAULT 0.00,
    current_step INTEGER NOT NULL DEFAULT 1 CHECK (current_step BETWEEN 1 AND 5),
    status_text TEXT NOT NULL,
    last_checkpoint TEXT NOT NULL,
    estimated_arrival TEXT NOT NULL,
    external_order_ref TEXT, -- e.g. 'ALX-2026-8491' from Aislexa
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 3. Table: svx_tracking_checkpoints
-- Granular transit checkpoints, GPS scans, and carrier handover events
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS svx_tracking_checkpoints (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tracking_number TEXT NOT NULL REFERENCES svx_shipments(tracking_number) ON DELETE CASCADE,
    step_number INTEGER NOT NULL CHECK (step_number BETWEEN 1 AND 5),
    time_label TEXT NOT NULL,
    location TEXT NOT NULL,
    description TEXT NOT NULL,
    completed BOOLEAN NOT NULL DEFAULT false,
    active BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_svx_checkpoint_tracking_step UNIQUE (tracking_number, step_number)
);

-- ------------------------------------------------------------------------------
-- Indexes for Optimal Query Performance
-- ------------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_svx_shipments_tracking ON svx_shipments(tracking_number);
CREATE INDEX IF NOT EXISTS idx_svx_shipments_created ON svx_shipments(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_svx_checkpoints_tracking ON svx_tracking_checkpoints(tracking_number, step_number);
CREATE INDEX IF NOT EXISTS idx_svx_rate_rules_active ON svx_rate_rules(active);

-- ------------------------------------------------------------------------------
-- Row Level Security (RLS) Configuration
-- ShipVex operates as a public logistics service provider for peer networks.
-- Anonymous / authenticated peer callers can read rates, create shipments,
-- and query or update tracking telemetry.
-- ------------------------------------------------------------------------------
ALTER TABLE svx_rate_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE svx_shipments ENABLE ROW LEVEL SECURITY;
ALTER TABLE svx_tracking_checkpoints ENABLE ROW LEVEL SECURITY;

-- Allow public read access to rate rules
DROP POLICY IF EXISTS "Public can view active rate rules" ON svx_rate_rules;
CREATE POLICY "Public can view active rate rules"
    ON svx_rate_rules FOR SELECT
    USING (true);

-- Allow public & peer read access to shipments
DROP POLICY IF EXISTS "Public and peers can view shipments" ON svx_shipments;
CREATE POLICY "Public and peers can view shipments"
    ON svx_shipments FOR SELECT
    USING (true);

-- Allow public & peer insert/update of shipments (e.g. from Aislexa checkout or carrier dispatch)
DROP POLICY IF EXISTS "Public and peers can insert shipments" ON svx_shipments;
CREATE POLICY "Public and peers can insert shipments"
    ON svx_shipments FOR INSERT
    WITH CHECK (true);

DROP POLICY IF EXISTS "Public and peers can update shipments" ON svx_shipments;
CREATE POLICY "Public and peers can update shipments"
    ON svx_shipments FOR UPDATE
    USING (true);

-- Checkpoints policies
DROP POLICY IF EXISTS "Public and peers can view checkpoints" ON svx_tracking_checkpoints;
CREATE POLICY "Public and peers can view checkpoints"
    ON svx_tracking_checkpoints FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "Public and peers can insert checkpoints" ON svx_tracking_checkpoints;
CREATE POLICY "Public and peers can insert checkpoints"
    ON svx_tracking_checkpoints FOR INSERT
    WITH CHECK (true);

DROP POLICY IF EXISTS "Public and peers can update checkpoints" ON svx_tracking_checkpoints;
CREATE POLICY "Public and peers can update checkpoints"
    ON svx_tracking_checkpoints FOR UPDATE
    USING (true);

DROP POLICY IF EXISTS "Public and peers can delete checkpoints" ON svx_tracking_checkpoints;
CREATE POLICY "Public and peers can delete checkpoints"
    ON svx_tracking_checkpoints FOR DELETE
    USING (true);
