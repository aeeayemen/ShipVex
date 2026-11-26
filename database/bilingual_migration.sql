-- ==============================================================================
-- SHIPVEX LOGISTICS BILINGUAL (EN / AR) SCHEMA MIGRATION & BACKFILL
-- ==============================================================================

-- 1. svx_rate_rules: Bilingual tier names
ALTER TABLE svx_rate_rules
  ADD COLUMN IF NOT EXISTS tier_name_en TEXT,
  ADD COLUMN IF NOT EXISTS tier_name_ar TEXT;

UPDATE svx_rate_rules SET tier_name_en = COALESCE(tier_name_en, tier_name);
UPDATE svx_rate_rules SET tier_name_ar = 'الشحن البري القياسي' WHERE tier_code = 'STANDARD_GROUND';
UPDATE svx_rate_rules SET tier_name_ar = 'الشحن الجوي السريع' WHERE tier_code = 'AIR_EXPRESS';
UPDATE svx_rate_rules SET tier_name_ar = 'توصيل الأولوية في نفس اليوم' WHERE tier_code = 'SAME_DAY';

-- 2. svx_shipments: Keep tracking_number & current_step language-agnostic, add bilingual text columns
ALTER TABLE svx_shipments
  ADD COLUMN IF NOT EXISTS origin_en TEXT,
  ADD COLUMN IF NOT EXISTS origin_ar TEXT,
  ADD COLUMN IF NOT EXISTS destination_en TEXT,
  ADD COLUMN IF NOT EXISTS destination_ar TEXT,
  ADD COLUMN IF NOT EXISTS status_note_en TEXT,
  ADD COLUMN IF NOT EXISTS status_note_ar TEXT,
  ADD COLUMN IF NOT EXISTS carrier_note_en TEXT,
  ADD COLUMN IF NOT EXISTS carrier_note_ar TEXT;

UPDATE svx_shipments
SET
  origin_en = COALESCE(origin_en, origin_hub),
  destination_en = COALESCE(destination_en, destination_city),
  status_note_en = COALESCE(status_note_en, status_text),
  carrier_note_en = COALESCE(carrier_note_en, last_checkpoint)
WHERE origin_en IS NULL OR destination_en IS NULL OR status_note_en IS NULL;

-- Backfill realistic Arabic labels for seeded ShipVex shipments
UPDATE svx_shipments SET
  origin_ar = 'مدينة دبي للشحن (DXB)',
  destination_ar = 'مركز أوستن، تكساس المتروبوليتان',
  status_note_ar = 'قيد النقل — وصلت إلى مركز الفرز الإقليمي',
  carrier_note_ar = 'محطة الفرز الجوي بأوستن، تكساس · تم التخليص الجمركي'
WHERE tracking_number IN ('SVX-84920', 'SVX-84920-RYD');

UPDATE svx_shipments SET
  origin_ar = 'مركز ميناء سان فرانسيسكو، كاليفورنيا التجاري',
  destination_ar = 'منطقة سان فرانسيسكو، كاليفورنيا الساحلية',
  status_note_ar = 'خرجت للتوصيل — المندوب في الطريق مع جهاز دفع إلكتروني',
  carrier_note_ar = 'غادرت مستودع التوزيع المحلي (مركبة #14)'
WHERE tracking_number IN ('SVX-30194', 'SVX-30194-JED');

UPDATE svx_shipments SET
  origin_ar = 'مركز شيكاغو، إلينوي الشرقي',
  destination_ar = 'حي العليا، أوستن، تكساس',
  status_note_ar = 'تم التسليم — تم التوقيع من المستلم',
  carrier_note_ar = 'تم تأكيد التسليم النهائي'
WHERE tracking_number IN ('SVX-99412', 'SVX-99412-RYD');

UPDATE svx_shipments SET
  origin_ar = 'مستودع التوزيع المركزي',
  destination_ar = 'نيويورك، نيويورك — المنطقة الشرقية',
  status_note_ar = 'تم الاستلام من الناقل — تم الفحص والوزن',
  carrier_note_ar = 'مستودع اللوجستيات المركزي · اكتمل مسح الاستلام'
WHERE tracking_number = 'SVX-95167-RYD';

-- 3. svx_tracking_checkpoints: Bilingual checkpoint descriptions & locations
ALTER TABLE svx_tracking_checkpoints
  ADD COLUMN IF NOT EXISTS location_en TEXT,
  ADD COLUMN IF NOT EXISTS location_ar TEXT,
  ADD COLUMN IF NOT EXISTS description_en TEXT,
  ADD COLUMN IF NOT EXISTS description_ar TEXT;

UPDATE svx_tracking_checkpoints
SET
  location_en = COALESCE(location_en, location),
  description_en = COALESCE(description_en, description)
WHERE location_en IS NULL OR description_en IS NULL;
