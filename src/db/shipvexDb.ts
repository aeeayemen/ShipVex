import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export interface SvxRateRule {
  id?: string;
  tier_code: string;
  tier_name: string;
  carrier_partner: string;
  base_fee: number;
  per_kg_fee: number;
  sla_days: string;
  free_threshold: number | null;
  cutoff_time: string;
  active: boolean;
}

export interface SvxShipment {
  id?: string;
  tracking_number: string;
  carrier_name: string;
  service_tier: string;
  origin_hub: string;
  destination_city: string;
  destination_address?: string;
  weight_kg: number;
  item_count: number;
  declared_value: number;
  shipping_cost: number;
  current_step: number; // 1 to 5
  status_text: string;
  last_checkpoint: string;
  estimated_arrival: string;
  external_order_ref?: string;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

export interface SvxCheckpoint {
  id?: string;
  tracking_number: string;
  step_number: number;
  time_label: string;
  location: string;
  description: string;
  completed: boolean;
  active: boolean;
  created_at?: string;
}

export interface CalculatedRateResult {
  tier_code: string;
  tier_name: string;
  carrier_partner: string;
  sla_days: string;
  cost: number;
  is_free: boolean;
  free_threshold_note?: string;
}

export interface ShipvexDbStatus {
  isConfigured: boolean;
  usingSupabase: boolean;
  supabaseUrl: string;
  activeShipmentCount: number;
  lastSyncTime: string;
}

// Local storage keys for resilient fallback
const STORAGE_PREFIX = 'shipvex_db_';
const LS_SHIPMENTS = `${STORAGE_PREFIX}shipments`;
const LS_CHECKPOINTS = `${STORAGE_PREFIX}checkpoints`;
const LS_RATE_RULES = `${STORAGE_PREFIX}rate_rules`;
const LS_URL_KEY = 'shipvex_supabase_url';
const LS_KEY_KEY = 'shipvex_supabase_anon_key';

// Default seeded rate rules
const DEFAULT_RATE_RULES: SvxRateRule[] = [
  {
    tier_code: 'STANDARD_GROUND',
    tier_name: 'Standard Ground',
    carrier_partner: 'ShipVex Ground Fleet',
    base_fee: 8.50,
    per_kg_fee: 0.00,
    sla_days: '3–5 Business Days',
    free_threshold: 100.00,
    cutoff_time: '18:00',
    active: true,
  },
  {
    tier_code: 'AIR_EXPRESS',
    tier_name: 'Priority Air Express',
    carrier_partner: 'ShipVex Air Express (Partner: DHL)',
    base_fee: 14.50,
    per_kg_fee: 3.00,
    sla_days: '1–2 Business Days',
    free_threshold: null,
    cutoff_time: '16:00',
    active: true,
  },
  {
    tier_code: 'SAME_DAY',
    tier_name: 'Same-Day Priority Metro Dispatch',
    carrier_partner: 'ShipVex Same-Day Fleet',
    base_fee: 24.00,
    per_kg_fee: 4.50,
    sla_days: 'Same-Day (Hours)',
    free_threshold: null,
    cutoff_time: '14:00',
    active: true,
  },
];

// Default sample shipments
const DEFAULT_SHIPMENTS: SvxShipment[] = [
  {
    tracking_number: 'SVX-84920',
    carrier_name: 'ShipVex Air Express (Partner: DHL)',
    service_tier: 'Priority Air Express (1–2 Days)',
    origin_hub: 'Dubai Cargo City (DXB)',
    destination_city: 'New York, NY 10118',
    destination_address: '350 Fifth Ave, New York, NY 10118',
    weight_kg: 1.25,
    item_count: 2,
    declared_value: 145.00,
    shipping_cost: 14.50,
    current_step: 3,
    status_text: 'In Transit — Arrived at Regional Cargo Sort Hub',
    last_checkpoint: 'Newark Air Sorting Terminal (EWR) · Customs Cleared',
    estimated_arrival: 'Tomorrow by 2:00 PM',
    external_order_ref: 'ALX-2026-8491',
    notes: 'Delivered via Aislexa Shopping Concierge. High-priority parcel.',
    created_at: new Date(Date.now() - 86400000).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    tracking_number: 'SVX-30194',
    carrier_name: 'ShipVex Same-Day Fleet',
    service_tier: 'Same-Day Priority Dispatch',
    origin_hub: 'Ontario, CA 91761',
    destination_city: 'San Francisco, CA 94102',
    destination_address: '1200 Market St, San Francisco, CA 94102',
    weight_kg: 3.50,
    item_count: 1,
    declared_value: 210.00,
    shipping_cost: 24.00,
    current_step: 4,
    status_text: 'Out for Delivery — Driver on Route with Mobile POS',
    last_checkpoint: 'Departed Local Delivery Depot (Van #14)',
    estimated_arrival: 'Today by 5:30 PM',
    external_order_ref: 'ALX-2026-3022',
    notes: 'Contactless payment terminal on courier delivery.',
    created_at: new Date(Date.now() - 28800000).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    tracking_number: 'SVX-99412',
    carrier_name: 'ShipVex Ground Logistics',
    service_tier: 'Standard Ground Delivery',
    origin_hub: 'Austin, TX 78701',
    destination_city: 'Austin, TX 78701',
    destination_address: '1200 Market St, San Francisco, CA 94102',
    weight_kg: 0.85,
    item_count: 1,
    declared_value: 75.00,
    shipping_cost: 0.00,
    current_step: 5,
    status_text: 'Delivered — Signed by Recipient at Reception',
    last_checkpoint: 'Final Delivery Confirmed (Signature: A. Rahman)',
    estimated_arrival: 'Delivered Successfully',
    external_order_ref: 'ALX-2026-1189',
    notes: 'Received and signed by front desk concierge.',
    created_at: new Date(Date.now() - 172800000).toISOString(),
    updated_at: new Date().toISOString(),
  },
];

// Default sample checkpoints
const DEFAULT_CHECKPOINTS: Record<string, SvxCheckpoint[]> = {
  'SVX-84920': [
    { tracking_number: 'SVX-84920', step_number: 1, time_label: 'Yesterday 10:30 AM', location: 'Dubai Cargo City (DXB)', description: 'Manifest Created & Electronic Data Received via Aislexa Checkout', completed: true, active: false },
    { tracking_number: 'SVX-84920', step_number: 2, time_label: 'Yesterday 04:00 PM', location: 'Dubai Sorting Facility', description: 'Carrier Package Intake & Weight Verification', completed: true, active: false },
    { tracking_number: 'SVX-84920', step_number: 3, time_label: 'Today 04:15 AM', location: 'Newark Air Sorting Terminal (EWR)', description: 'Customs Cleared · Arrived at Regional Sorting Hub', completed: true, active: true },
    { tracking_number: 'SVX-84920', step_number: 4, time_label: 'Scheduled', location: 'Newark Local Depot', description: 'Out for Delivery with Courier Van', completed: false, active: false },
    { tracking_number: 'SVX-84920', step_number: 5, time_label: 'Pending', location: 'New York, NY 10118', description: 'Final Delivery & Digital Proof of Receipt', completed: false, active: false },
  ],
  'SVX-30194': [
    { tracking_number: 'SVX-30194', step_number: 1, time_label: 'Today 06:00 AM', location: 'Ontario Logistics Hub (CA)', description: 'Manifest Created & Priority Label Affixed', completed: true, active: false },
    { tracking_number: 'SVX-30194', step_number: 2, time_label: 'Today 07:15 AM', location: 'Oakland Regional Depot', description: 'Package Loaded onto Metro Dispatch Unit', completed: true, active: false },
    { tracking_number: 'SVX-30194', step_number: 3, time_label: 'Today 08:00 AM', location: 'Bay Area Sorting Bay', description: 'Route Assignment & Inspection Completed', completed: true, active: false },
    { tracking_number: 'SVX-30194', step_number: 4, time_label: 'Today 08:30 AM', location: 'En Route — San Francisco Bay', description: 'Out for Delivery · Courier Contactless Mobile POS Ready', completed: true, active: true },
    { tracking_number: 'SVX-30194', step_number: 5, time_label: 'Estimated 05:30 PM', location: 'SoMa District, San Francisco', description: 'Delivery & Customer Handover', completed: false, active: false },
  ],
  'SVX-99412': [
    { tracking_number: 'SVX-99412', step_number: 1, time_label: '2 Days Ago 09:00 AM', location: 'Austin, TX 78701', description: 'Manifest Created & Ground Logistics Pickup', completed: true, active: false },
    { tracking_number: 'SVX-99412', step_number: 2, time_label: '2 Days Ago 08:00 PM', location: 'Highway Central Transit', description: 'Freight Linehaul Transit to Central Hub', completed: true, active: false },
    { tracking_number: 'SVX-99412', step_number: 3, time_label: 'Yesterday 06:30 AM', location: 'Austin Local Depot', description: 'Package Sorted into Olaya Delivery Sector', completed: true, active: false },
    { tracking_number: 'SVX-99412', step_number: 4, time_label: 'Yesterday 11:00 AM', location: 'Austin Metro Area', description: 'Courier Dispatched for Final Mile', completed: true, active: false },
    { tracking_number: 'SVX-99412', step_number: 5, time_label: 'Yesterday 03:45 PM', location: 'Suite 400 Reception', description: 'Delivered & Signed by Recipient (A. Rahman)', completed: true, active: true },
  ],
};

class ShipvexDatabaseService {
  private client: SupabaseClient | null = null;
  private isConnected = false;

  constructor() {
    this.initClient();
    this.ensureLocalBootstrap();
  }

  private initClient(): void {
    const envUrl = (import.meta.env.VITE_SHIPVEX_SUPABASE_URL as string) || '';
    const envKey = (import.meta.env.VITE_SHIPVEX_SUPABASE_ANON_KEY as string) || '';
    const lsUrl = typeof localStorage !== 'undefined' ? localStorage.getItem(LS_URL_KEY) || '' : '';
    const lsKey = typeof localStorage !== 'undefined' ? localStorage.getItem(LS_KEY_KEY) || '' : '';

    const finalUrl = (lsUrl || envUrl).trim();
    const finalKey = (lsKey || envKey).trim();

    if (finalUrl && finalKey && finalUrl.startsWith('http')) {
      try {
        this.client = createClient(finalUrl, finalKey);
        this.isConnected = true;
      } catch (err) {
        console.warn('ShipVex: Failed to initialize Supabase client:', err);
        this.client = null;
        this.isConnected = false;
      }
    } else {
      this.client = null;
      this.isConnected = false;
    }
  }

  public setCustomConfig(url: string, anonKey: string): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(LS_URL_KEY, url.trim());
      localStorage.setItem(LS_KEY_KEY, anonKey.trim());
    }
    this.initClient();
  }

  public getDbStatus(): ShipvexDbStatus {
    const envUrl = (import.meta.env.VITE_SHIPVEX_SUPABASE_URL as string) || '';
    const lsUrl = typeof localStorage !== 'undefined' ? localStorage.getItem(LS_URL_KEY) || '' : '';
    const finalUrl = lsUrl || envUrl || 'Local Indexed Fallback';
    const shipments = this.getLocalShipments();

    return {
      isConfigured: Boolean(this.client),
      usingSupabase: this.isConnected,
      supabaseUrl: finalUrl,
      activeShipmentCount: shipments.length,
      lastSyncTime: new Date().toLocaleTimeString(),
    };
  }

  /**
   * Ensure standard baseline seed is present in local storage
   */
  private ensureLocalBootstrap(): void {
    if (typeof localStorage === 'undefined') return;

    if (!localStorage.getItem(LS_RATE_RULES)) {
      localStorage.setItem(LS_RATE_RULES, JSON.stringify(DEFAULT_RATE_RULES));
    }

    if (!localStorage.getItem(LS_SHIPMENTS)) {
      localStorage.setItem(LS_SHIPMENTS, JSON.stringify(DEFAULT_SHIPMENTS));
    }

    if (!localStorage.getItem(LS_CHECKPOINTS)) {
      const allCheckpoints: SvxCheckpoint[] = [];
      Object.values(DEFAULT_CHECKPOINTS).forEach((cps) => allCheckpoints.push(...cps));
      localStorage.setItem(LS_CHECKPOINTS, JSON.stringify(allCheckpoints));
    }
  }

  // --------------------------------------------------------------------------
  // Rate Rules & Calculation
  // --------------------------------------------------------------------------
  public async getRateRules(): Promise<SvxRateRule[]> {
    if (this.client) {
      try {
        const { data, error } = await this.client
          .from('svx_rate_rules')
          .select('*')
          .eq('active', true);
        if (!error && data && data.length > 0) {
          return data as SvxRateRule[];
        }
      } catch {
        // fallback to local
      }
    }
    return this.getLocalRateRules();
  }

  public async calculateRates(
    weightKg: number,
    subtotal: number,
    _destinationCity?: string
  ): Promise<CalculatedRateResult[]> {
    const rules = await this.getRateRules();
    const cleanWeight = Math.max(0.2, Number(weightKg) || 1.0);
    const cleanSubtotal = Math.max(0, Number(subtotal) || 0);

    return rules.map((rule) => {
      let cost = Number(rule.base_fee);
      if (cleanWeight > 1.0 && Number(rule.per_kg_fee) > 0) {
        cost += (cleanWeight - 1.0) * Number(rule.per_kg_fee);
      }

      const isFree = Boolean(rule.free_threshold && cleanSubtotal >= Number(rule.free_threshold));
      if (isFree) {
        cost = 0;
      }

      let freeThresholdNote: string | undefined = undefined;
      if (rule.free_threshold) {
        if (isFree) {
          freeThresholdNote = `FREE Ground Delivery qualified (Subtotal: $${cleanSubtotal.toFixed(2)})`;
        } else {
          const diff = Number(rule.free_threshold) - cleanSubtotal;
          freeThresholdNote = `Add $${diff.toFixed(2)} to qualify for FREE Ground Shipping`;
        }
      }

      return {
        tier_code: rule.tier_code,
        tier_name: rule.tier_name,
        carrier_partner: rule.carrier_partner,
        sla_days: rule.sla_days,
        cost: Number(cost.toFixed(2)),
        is_free: isFree,
        free_threshold_note: freeThresholdNote,
      };
    });
  }

  // --------------------------------------------------------------------------
  // Shipments & Checkpoints Query
  // --------------------------------------------------------------------------
  public async getShipment(
    trackingNumber: string
  ): Promise<{ shipment: SvxShipment | null; checkpoints: SvxCheckpoint[] }> {
    const cleanId = (trackingNumber || '').trim().toUpperCase();
    if (!cleanId) {
      return { shipment: null, checkpoints: [] };
    }

    // 1. Try Supabase Cloud Database (svx_shipments)
    if (this.client) {
      try {
        const { data: shipmentData, error: sErr } = await this.client
          .from('svx_shipments')
          .select('*')
          .eq('tracking_number', cleanId)
          .maybeSingle();

        if (!sErr && shipmentData) {
          const { data: cpData } = await this.client
            .from('svx_tracking_checkpoints')
            .select('*')
            .eq('tracking_number', shipmentData.tracking_number)
            .order('step_number', { ascending: true });

          return {
            shipment: shipmentData as SvxShipment,
            checkpoints: (cpData || []) as SvxCheckpoint[],
          };
        }

        // Check if query is with or without suffix (e.g. SVX-84920 vs SVX-84920-RYD)
        const baseId = cleanId.split('-').slice(0, 2).join('-');
        if (baseId && baseId !== cleanId) {
          const { data: altData } = await this.client
            .from('svx_shipments')
            .select('*')
            .or(`tracking_number.eq.${baseId},tracking_number.ilike.${baseId}%`)
            .order('updated_at', { ascending: false })
            .limit(1)
            .maybeSingle();

          if (altData) {
            const { data: cpData } = await this.client
              .from('svx_tracking_checkpoints')
              .select('*')
              .eq('tracking_number', altData.tracking_number)
              .order('step_number', { ascending: true });

            return {
              shipment: altData as SvxShipment,
              checkpoints: (cpData || []) as SvxCheckpoint[],
            };
          }
        }
      } catch {
        // fallback to local
      }
    }

    // 2. Check Local Storage
    const localShipments = this.getLocalShipments();
    const found = localShipments.find((s) => s.tracking_number === cleanId);
    if (found) {
      const localCheckpoints = this.getLocalCheckpoints(found.tracking_number);
      return { shipment: found, checkpoints: localCheckpoints };
    }

    // Try baseId match in local storage
    const baseId = cleanId.split('-').slice(0, 2).join('-');
    if (baseId && baseId !== cleanId) {
      const altFound = localShipments.find(
        (s) => s.tracking_number === baseId || s.tracking_number.startsWith(baseId)
      );
      if (altFound) {
        const localCheckpoints = this.getLocalCheckpoints(altFound.tracking_number);
        return { shipment: altFound, checkpoints: localCheckpoints };
      }
    }

    // 3. Not found! Return null (NEVER generate fake packages for non-existent IDs)
    return { shipment: null, checkpoints: [] };
  }

  public async saveShipment(
    shipment: SvxShipment,
    checkpoints: SvxCheckpoint[]
  ): Promise<void> {
    // 1. Local Storage first for instant reactivity
    this.saveLocalShipment(shipment, checkpoints);

    // 2. Async sync to Supabase if connected
    if (this.client) {
      try {
        const { error: shipErr } = await this.client.from('svx_shipments').upsert(
          {
            tracking_number: shipment.tracking_number,
            carrier_name: shipment.carrier_name,
            service_tier: shipment.service_tier,
            origin_hub: shipment.origin_hub,
            destination_city: shipment.destination_city,
            destination_address: shipment.destination_address || '',
            weight_kg: shipment.weight_kg,
            item_count: shipment.item_count,
            declared_value: shipment.declared_value,
            shipping_cost: shipment.shipping_cost,
            current_step: shipment.current_step,
            status_text: shipment.status_text,
            last_checkpoint: shipment.last_checkpoint,
            estimated_arrival: shipment.estimated_arrival,
            external_order_ref: shipment.external_order_ref || null,
            notes: shipment.notes || null,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'tracking_number' }
        );

        if (shipErr) {
          console.error('ShipVex: svx_shipments upsert error:', shipErr.message);
          return;
        }

        // Replace checkpoints cleanly (delete-then-insert avoids 42P10 when unique constraint is absent)
        if (checkpoints.length > 0) {
          await this.client
            .from('svx_tracking_checkpoints')
            .delete()
            .eq('tracking_number', shipment.tracking_number);

          const cpRows = checkpoints.map((cp) => ({
            tracking_number: cp.tracking_number,
            step_number: cp.step_number,
            time_label: cp.time_label,
            location: cp.location,
            description: cp.description,
            completed: cp.completed,
            active: cp.active,
          }));
          const { error: cpErr } = await this.client
            .from('svx_tracking_checkpoints')
            .insert(cpRows);
          if (cpErr) {
            console.warn('ShipVex: svx_tracking_checkpoints insert notice:', cpErr.message);
          }
        }
      } catch (err) {
        console.warn('ShipVex: Supabase upsert failed, stored in local fallback:', err);
      }
    }
  }

  /**
   * Advance or set shipment milestone (1 to 5) with custom location and carrier note
   */
  public async updateShipmentMilestone(
    trackingNumber: string,
    step: number,
    customStatus?: string,
    customLocation?: string,
    customNote?: string
  ): Promise<{ shipment: SvxShipment; checkpoints: SvxCheckpoint[] }> {
    const { shipment, checkpoints } = await this.getShipment(trackingNumber);
    if (!shipment) {
      throw new Error(`Shipment ${trackingNumber} not found.`);
    }

    const safeStep = Math.min(5, Math.max(1, step));
    const nowTime = 'Just now';

    const stepStatusMap: Record<number, { status: string; eta: string; desc: string; loc: string }> = {
      1: {
        status: 'Manifest Created & Packaging Underway',
        eta: 'In 3 Business Days',
        desc: 'Shipment manifest registered via Aislexa Shopping checkout',
        loc: shipment.origin_hub,
      },
      2: {
        status: 'Carrier Intake Scanned — Package Handed Over',
        eta: 'In 2 Business Days',
        desc: 'Intake weight scan and carrier routing label verified',
        loc: 'ShipVex Central Freight Depot',
      },
      3: {
        status: 'In Transit — Processing at Regional Hub',
        eta: 'Tomorrow by 2:00 PM',
        desc: 'Customs cleared · Arrived at Regional Cargo Hub',
        loc: 'Newark Air Sorting Terminal (EWR)',
      },
      4: {
        status: 'Out for Delivery — Driver on Route with Courier Van',
        eta: 'Today by 5:30 PM',
        desc: 'Dispatched on final mile · Mobile POS payment terminal on courier unit',
        loc: 'Local District Metro Unit',
      },
      5: {
        status: 'Delivered — Digital Proof of Delivery Confirmed',
        eta: 'Delivered Successfully',
        desc: 'Delivered and signed by recipient at delivery address',
        loc: shipment.destination_city,
      },
    };

    const defaultInfo = stepStatusMap[safeStep];
    const newStatus = customStatus || defaultInfo.status;
    const newLocation = customLocation || defaultInfo.loc;
    const newDesc = customNote || defaultInfo.desc;

    // Update checkpoints array
    const updatedCheckpoints = checkpoints.map((cp) => {
      if (cp.step_number < safeStep) {
        return { ...cp, completed: true, active: false };
      } else if (cp.step_number === safeStep) {
        return {
          ...cp,
          time_label: nowTime,
          location: newLocation,
          description: newDesc,
          completed: true,
          active: true,
        };
      } else {
        return { ...cp, completed: false, active: false };
      }
    });

    const updatedShipment: SvxShipment = {
      ...shipment,
      current_step: safeStep,
      status_text: newStatus,
      last_checkpoint: `${newLocation} · ${newDesc}`,
      estimated_arrival: defaultInfo.eta,
      notes: customNote ? `${shipment.notes ? shipment.notes + ' | ' : ''}${customNote}` : shipment.notes,
      updated_at: new Date().toISOString(),
    };

    await this.saveShipment(updatedShipment, updatedCheckpoints);

    try {
      if (typeof BroadcastChannel !== 'undefined') {
        const bc = new BroadcastChannel('shipvex_tracking_sync');
        bc.postMessage({
          type: 'SHIPMENT_UPDATED',
          trackingNumber,
          step: safeStep,
          statusText: newStatus,
          lastCheckpoint: updatedShipment.last_checkpoint,
        });
        bc.close();
      }
    } catch {
      // ignore
    }

    return { shipment: updatedShipment, checkpoints: updatedCheckpoints };
  }

  public async getAllShipments(): Promise<SvxShipment[]> {
    if (this.client) {
      try {
        const { data, error } = await this.client
          .from('svx_shipments')
          .select('*')
          .order('updated_at', { ascending: false });
        if (!error && data && data.length > 0) {
          return data as SvxShipment[];
        }
      } catch {
        // fallback
      }
    }
    return this.getLocalShipments();
  }

  // --------------------------------------------------------------------------
  // Seed Database (Idempotent 1-Click Seeder)
  // --------------------------------------------------------------------------
  public async seedShipvexDatabase(): Promise<{ success: boolean; message: string }> {
    // 1. Reset and populate Local Storage
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(LS_RATE_RULES, JSON.stringify(DEFAULT_RATE_RULES));
      localStorage.setItem(LS_SHIPMENTS, JSON.stringify(DEFAULT_SHIPMENTS));
      const allCheckpoints: SvxCheckpoint[] = [];
      Object.values(DEFAULT_CHECKPOINTS).forEach((cps) => allCheckpoints.push(...cps));
      localStorage.setItem(LS_CHECKPOINTS, JSON.stringify(allCheckpoints));
    }

    // 2. If Supabase client connected, seed Supabase tables
    if (this.client) {
      try {
        // Seed rates
        for (const rule of DEFAULT_RATE_RULES) {
          await this.client.from('svx_rate_rules').upsert(rule, { onConflict: 'tier_code' });
        }

        // Seed shipments & checkpoints
        for (const shipment of DEFAULT_SHIPMENTS) {
          await this.client.from('svx_shipments').upsert(shipment, { onConflict: 'tracking_number' });
          const cps = DEFAULT_CHECKPOINTS[shipment.tracking_number] || [];
          if (cps.length > 0) {
            await this.client
              .from('svx_tracking_checkpoints')
              .delete()
              .eq('tracking_number', shipment.tracking_number);
            await this.client.from('svx_tracking_checkpoints').insert(cps);
          }
        }
        return {
          success: true,
          message: 'ShipVex Database seeded successfully in Supabase Cloud & Local Mirror!',
        };
      } catch (err: unknown) {
        const errMsg = err instanceof Error ? err.message : String(err);
        return {
          success: true,
          message: `Local mirror seeded! (Supabase notice: ${errMsg})`,
        };
      }
    }

    return {
      success: true,
      message: 'ShipVex Standalone Logistics database seeded with 3 tiers and sample shipments!',
    };
  }

  // --------------------------------------------------------------------------
  // Local Storage Helpers
  // --------------------------------------------------------------------------
  private getLocalRateRules(): SvxRateRule[] {
    try {
      const raw = localStorage.getItem(LS_RATE_RULES);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return DEFAULT_RATE_RULES;
  }

  private getLocalShipments(): SvxShipment[] {
    try {
      const raw = localStorage.getItem(LS_SHIPMENTS);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return DEFAULT_SHIPMENTS;
  }

  private getLocalCheckpoints(trackingNumber: string): SvxCheckpoint[] {
    try {
      const raw = localStorage.getItem(LS_CHECKPOINTS);
      if (raw) {
        const all: SvxCheckpoint[] = JSON.parse(raw);
        return all.filter((cp) => cp.tracking_number === trackingNumber);
      }
    } catch {
      // ignore
    }
    return DEFAULT_CHECKPOINTS[trackingNumber] || [];
  }

  private saveLocalShipment(shipment: SvxShipment, checkpoints: SvxCheckpoint[]): void {
    if (typeof localStorage === 'undefined') return;

    // Update shipments list
    const shipments = this.getLocalShipments();
    const existingIdx = shipments.findIndex((s) => s.tracking_number === shipment.tracking_number);
    if (existingIdx >= 0) {
      shipments[existingIdx] = shipment;
    } else {
      shipments.unshift(shipment);
    }
    localStorage.setItem(LS_SHIPMENTS, JSON.stringify(shipments));

    // Update checkpoints list
    try {
      const raw = localStorage.getItem(LS_CHECKPOINTS);
      let all: SvxCheckpoint[] = raw ? JSON.parse(raw) : [];
      // Remove previous checkpoints for this tracking number
      all = all.filter((cp) => cp.tracking_number !== shipment.tracking_number);
      all.push(...checkpoints);
      localStorage.setItem(LS_CHECKPOINTS, JSON.stringify(all));
    } catch {
      // ignore
    }
  }
}

export const shipvexDb = new ShipvexDatabaseService();
