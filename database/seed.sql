-- ==============================================================================
-- ShipVex Logistics Database Seed Script (Idempotent)
-- Populates default carrier rate rules, sample shipments, and checkpoint telemetry.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. Seed Rate Rules
-- ------------------------------------------------------------------------------
INSERT INTO svx_rate_rules (tier_code, tier_name, carrier_partner, base_fee, per_kg_fee, sla_days, free_threshold, cutoff_time)
VALUES
    ('STANDARD_GROUND', 'Standard Ground', 'ShipVex Ground Fleet', 8.50, 0.00, '3–5 Business Days', 100.00, '18:00'),
    ('AIR_EXPRESS', 'Priority Air Express', 'ShipVex Air Express (Partner: DHL)', 14.50, 3.00, '1–2 Business Days', NULL, '16:00'),
    ('SAME_DAY', 'Same-Day Priority Metro Dispatch', 'ShipVex Same-Day Fleet', 24.00, 4.50, 'Same-Day (Hours)', NULL, '14:00')
ON CONFLICT (tier_code) DO UPDATE SET
    tier_name = EXCLUDED.tier_name,
    carrier_partner = EXCLUDED.carrier_partner,
    base_fee = EXCLUDED.base_fee,
    per_kg_fee = EXCLUDED.per_kg_fee,
    sla_days = EXCLUDED.sla_days,
    free_threshold = EXCLUDED.free_threshold,
    cutoff_time = EXCLUDED.cutoff_time;

-- ------------------------------------------------------------------------------
-- 2. Seed Sample Shipments
-- ------------------------------------------------------------------------------

-- Shipment 1: SVX-84920 (Step 3: In Transit Hub)
INSERT INTO svx_shipments (
    tracking_number, carrier_name, service_tier, origin_hub, destination_city,
    destination_address, weight_kg, item_count, declared_value, shipping_cost,
    current_step, status_text, last_checkpoint, estimated_arrival, external_order_ref, notes
) VALUES (
    'SVX-84920',
    'ShipVex Air Express (Partner: DHL)',
    'Priority Air Express (1–2 Days)',
    'Dubai Cargo City (DXB)',
    'New York, NY 10118',
    '350 Fifth Ave, New York, NY 10118',
    1.25,
    2,
    145.00,
    14.50,
    3,
    'In Transit — Arrived at Regional Cargo Sort Hub',
    'Newark Air Sorting Terminal (EWR) · Customs Cleared',
    'Tomorrow by 2:00 PM',
    'ALX-2026-8491',
    'Delivered via Aislexa Shopping Concierge. High-priority parcel.'
) ON CONFLICT (tracking_number) DO UPDATE SET
    current_step = EXCLUDED.current_step,
    status_text = EXCLUDED.status_text,
    last_checkpoint = EXCLUDED.last_checkpoint,
    estimated_arrival = EXCLUDED.estimated_arrival;

-- Checkpoints for SVX-84920
DELETE FROM svx_tracking_checkpoints WHERE tracking_number = 'SVX-84920';
INSERT INTO svx_tracking_checkpoints (tracking_number, step_number, time_label, location, description, completed, active)
VALUES
    ('SVX-84920', 1, 'Yesterday 10:30 AM', 'Dubai Cargo City (DXB)', 'Manifest Created & Electronic Data Received via Aislexa Checkout', true, false),
    ('SVX-84920', 2, 'Yesterday 04:00 PM', 'Dubai Sorting Facility', 'Carrier Package Intake & Weight Verification', true, false),
    ('SVX-84920', 3, 'Today 04:15 AM', 'Newark Air Sorting Terminal (EWR)', 'Customs Cleared · Arrived at Regional Sorting Hub', true, true),
    ('SVX-84920', 4, 'Scheduled', 'Newark Local Depot', 'Out for Delivery with Courier Van', false, false),
    ('SVX-84920', 5, 'Pending', 'New York, NY 10118', 'Final Delivery & Digital Proof of Receipt', false, false);

-- Shipment 2: SVX-30194 (Step 4: Out for Delivery)
INSERT INTO svx_shipments (
    tracking_number, carrier_name, service_tier, origin_hub, destination_city,
    destination_address, weight_kg, item_count, declared_value, shipping_cost,
    current_step, status_text, last_checkpoint, estimated_arrival, external_order_ref, notes
) VALUES (
    'SVX-30194',
    'ShipVex Same-Day Fleet',
    'Same-Day Priority Dispatch',
    'Ontario, CA 91761',
    'San Francisco, CA 94102',
    '1200 Market St, San Francisco, CA 94102',
    3.50,
    1,
    210.00,
    24.00,
    4,
    'Out for Delivery — Driver on Route with Mobile POS',
    'Departed Local Delivery Depot (Van #14)',
    'Today by 5:30 PM',
    'ALX-2026-3022',
    'Contactless payment terminal on courier delivery.'
) ON CONFLICT (tracking_number) DO UPDATE SET
    current_step = EXCLUDED.current_step,
    status_text = EXCLUDED.status_text,
    last_checkpoint = EXCLUDED.last_checkpoint,
    estimated_arrival = EXCLUDED.estimated_arrival;

-- Checkpoints for SVX-30194
DELETE FROM svx_tracking_checkpoints WHERE tracking_number = 'SVX-30194';
INSERT INTO svx_tracking_checkpoints (tracking_number, step_number, time_label, location, description, completed, active)
VALUES
    ('SVX-30194', 1, 'Today 06:00 AM', 'Ontario Logistics Hub (CA)', 'Manifest Created & Priority Label Affixed', true, false),
    ('SVX-30194', 2, 'Today 07:15 AM', 'Oakland Regional Depot', 'Package Loaded onto Metro Dispatch Unit', true, false),
    ('SVX-30194', 3, 'Today 08:00 AM', 'Bay Area Sorting Bay', 'Route Assignment & Inspection Completed', true, false),
    ('SVX-30194', 4, 'Today 08:30 AM', 'En Route — San Francisco Bay', 'Out for Delivery · Courier Contactless Mobile POS Ready', true, true),
    ('SVX-30194', 5, 'Estimated 05:30 PM', 'SoMa District, San Francisco', 'Delivery & Customer Handover', false, false);

-- Shipment 3: SVX-99412 (Step 5: Delivered)
INSERT INTO svx_shipments (
    tracking_number, carrier_name, service_tier, origin_hub, destination_city,
    destination_address, weight_kg, item_count, declared_value, shipping_cost,
    current_step, status_text, last_checkpoint, estimated_arrival, external_order_ref, notes
) VALUES (
    'SVX-99412',
    'ShipVex Ground Logistics',
    'Standard Ground Delivery',
    'Austin, TX 78701',
    'Austin, TX 78701',
    '1200 Market St, San Francisco, CA 94102',
    0.85,
    1,
    75.00,
    0.00,
    5,
    'Delivered — Signed by Recipient at Reception',
    'Final Delivery Confirmed (Signature: A. Rahman)',
    'Delivered Successfully',
    'ALX-2026-1189',
    'Received and signed by front desk concierge.'
) ON CONFLICT (tracking_number) DO UPDATE SET
    current_step = EXCLUDED.current_step,
    status_text = EXCLUDED.status_text,
    last_checkpoint = EXCLUDED.last_checkpoint,
    estimated_arrival = EXCLUDED.estimated_arrival;

-- Checkpoints for SVX-99412
DELETE FROM svx_tracking_checkpoints WHERE tracking_number = 'SVX-99412';
INSERT INTO svx_tracking_checkpoints (tracking_number, step_number, time_label, location, description, completed, active)
VALUES
    ('SVX-99412', 1, '2 Days Ago 09:00 AM', 'Austin, TX 78701', 'Manifest Created & Ground Logistics Pickup', true, false),
    ('SVX-99412', 2, '2 Days Ago 08:00 PM', 'Highway Central Transit', 'Freight Linehaul Transit to Central Hub', true, false),
    ('SVX-99412', 3, 'Yesterday 06:30 AM', 'Austin Local Depot', 'Package Sorted into Olaya Delivery Sector', true, false),
    ('SVX-99412', 4, 'Yesterday 11:00 AM', 'Austin Metro Area', 'Courier Dispatched for Final Mile', true, false),
    ('SVX-99412', 5, 'Yesterday 03:45 PM', 'Suite 400 Reception', 'Delivered & Signed by Recipient (A. Rahman)', true, true);
