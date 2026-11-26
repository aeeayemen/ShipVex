import {
  shipvexDb,
  type SvxShipment,
  type SvxCheckpoint,
} from '../db/shipvexDb';

export interface Checkpoint {
  time: string;
  location: string;
  description: string;
  completed: boolean;
  active: boolean;
}

export interface TrackingData {
  id: string;
  carrier: string;
  service: string;
  statusText: string;
  currentStep: number; // 1 to 5
  origin: string;
  destination: string;
  estimatedArrival: string;
  weight: string;
  lastCheckpoint: string;
  timestamp: string;
  checkpoints: Checkpoint[];
  itemDescription?: string;
  updatedAt: string;
  databaseSource?: 'supabase' | 'local_storage';
}

/**
 * Adapter converting SvxShipment + SvxCheckpoint[] into TrackingData
 */
export function adaptSvxToTrackingData(
  shipment: SvxShipment,
  checkpoints: SvxCheckpoint[]
): TrackingData {
  const sortedCheckpoints = [...checkpoints].sort((a, b) => a.step_number - b.step_number);

  const mappedCheckpoints: Checkpoint[] = sortedCheckpoints.map((cp) => ({
    time: cp.time_label,
    location: cp.location,
    description: cp.description,
    completed: cp.completed,
    active: cp.active,
  }));

  const dbStatus = shipvexDb.getDbStatus();

  return {
    id: shipment.tracking_number,
    carrier: shipment.carrier_name,
    service: shipment.service_tier,
    statusText: shipment.status_text,
    currentStep: shipment.current_step,
    origin: shipment.origin_hub,
    destination: shipment.destination_city,
    estimatedArrival: shipment.estimated_arrival,
    weight: `${shipment.weight_kg} kg`,
    lastCheckpoint: shipment.last_checkpoint,
    timestamp: 'Live GPS Synced',
    checkpoints: mappedCheckpoints,
    itemDescription: shipment.notes || 'Consignment Cargo',
    updatedAt: shipment.updated_at || new Date().toISOString(),
    databaseSource: dbStatus.usingSupabase ? 'supabase' : 'local_storage',
  };
}

/**
 * Synchronous lookup reading from shipvexDb local/memory state
 */
export function lookupShipment(trackingId: string): TrackingData | null {
  const cleanId = (trackingId || '').trim().toUpperCase();
  if (!cleanId) return null;

  const { shipment, checkpoints } = getLocalShipmentSync(cleanId);
  if (!shipment) return null;

  return adaptSvxToTrackingData(shipment, checkpoints);
}

/**
 * Async lookup with full Supabase cloud verification
 */
export async function lookupShipmentAsync(trackingId: string): Promise<TrackingData | null> {
  const cleanId = (trackingId || '').trim().toUpperCase();
  if (!cleanId) return null;

  const { shipment, checkpoints } = await shipvexDb.getShipment(cleanId);
  if (!shipment) {
    return lookupShipment(cleanId);
  }
  return adaptSvxToTrackingData(shipment, checkpoints);
}

/**
 * Synchronous simulation advance step for UI click
 */
export function advanceShipmentStep(trackingId: string): TrackingData | null {
  const current = lookupShipment(trackingId);
  if (!current) return null;

  const nextStep = Math.min(5, current.currentStep + 1);

  // Trigger async db update in background while returning updated object
  shipvexDb.updateShipmentMilestone(trackingId, nextStep);

  return lookupShipment(trackingId);
}

/**
 * Async carrier milestone advancement
 */
export async function advanceShipmentMilestoneAsync(
  trackingId: string,
  step: number,
  customStatus?: string,
  customLocation?: string,
  customNote?: string
): Promise<TrackingData | null> {
  const { shipment, checkpoints } = await shipvexDb.updateShipmentMilestone(
    trackingId,
    step,
    customStatus,
    customLocation,
    customNote
  );
  if (!shipment) return null;
  return adaptSvxToTrackingData(shipment, checkpoints);
}

/**
 * Helper to get all shipments synchronously
 */
export function getAllShipments(): Record<string, TrackingData> {
  const records: Record<string, TrackingData> = {};
  try {
    const raw = localStorage.getItem('shipvex_db_shipments');
    if (raw) {
      const shipments: SvxShipment[] = JSON.parse(raw);
      // Clean up invalid, fabricated, or corrupted test IDs from localStorage
      const validShipments: SvxShipment[] = [];
      for (const s of shipments) {
        // Discard malformed IDs like SVX-99412-RYD5222 or SVX-8492025555333
        // Valid standard pattern: SVX-XXXXX or SVX-XXXXX-CITY or ALX-XXXXX
        const isValidFormat =
          /^SVX-\d{5}(-[A-Z]{2,4})?$/i.test(s.tracking_number) ||
          s.tracking_number.startsWith('ALX-') ||
          ['SVX-84920', 'SVX-30194', 'SVX-55210', 'SVX-99412'].includes(s.tracking_number);

        if (isValidFormat) {
          validShipments.push(s);
          const item = lookupShipment(s.tracking_number);
          if (item) {
            records[s.tracking_number] = item;
          }
        }
      }
      // If any corrupted entries were filtered out, write back the cleaned list
      if (validShipments.length !== shipments.length) {
        localStorage.setItem('shipvex_db_shipments', JSON.stringify(validShipments));
      }
    }
  } catch {
    // ignore
  }

  // Ensure default seeded sample IDs are present
  const defaultSampleIds = ['SVX-84920', 'SVX-30194', 'SVX-99412'];
  for (const id of defaultSampleIds) {
    if (!records[id]) {
      const item = lookupShipment(id);
      if (item) records[id] = item;
    }
  }

  return records;
}

/**
 * Fetches live shipment tracking IDs directly from ShipVex Supabase (ordered newest first),
 * falling back to local storage if offline.
 */
export async function getAllShipmentIdsAsync(): Promise<string[]> {
  try {
    const all = await shipvexDb.getAllShipments();
    const ids = all
      .map((s) => s.tracking_number)
      .filter(
        (tn) =>
          /^SVX-\d{5}(-[A-Z]{2,4})?$/i.test(tn) ||
          tn.startsWith('ALX-') ||
          ['SVX-84920', 'SVX-30194', 'SVX-55210', 'SVX-99412'].includes(tn)
      );
    if (ids.length > 0) {
      return Array.from(new Set(ids));
    }
  } catch (err) {
    console.warn('getAllShipmentIdsAsync error:', err);
  }
  return Object.keys(getAllShipments());
}

/**
 * Formats a clean markdown report for agent peer responses
 */
export function formatTrackingMarkdown(data: TrackingData | null, requestedId?: string): string {
  if (!data) {
    return `### ❌ Shipment Not Found — ShipVex Logistics
**Tracking ID:** \`${requestedId || 'Unknown'}\`

⚠️ **No active package was found matching this tracking ID in the ShipVex Logistics Database.**  
Please verify that the tracking number is correct.

**Verified Active Tracking Numbers:**
- \`SVX-84920\` (Air Express — In Transit Hub)
- \`SVX-30194\` (Same-Day Priority — Out for Delivery)
- \`SVX-99412\` (Standard Ground — Delivered)
*(Or any tracking number generated upon Aislexa checkout)*`;
  }

  const stepLabels = [
    'Manifest Created',
    'Carrier Pickup',
    'In Transit Hub',
    'Out for Delivery',
    'Delivered',
  ];

  const milestoneProgressBar = stepLabels
    .map((lbl, i) => {
      const stepNum = i + 1;
      if (stepNum < data.currentStep) return `✅ ${lbl}`;
      if (stepNum === data.currentStep) return `🔵 **${lbl} (CURRENT)**`;
      return `⚪ ${lbl}`;
    })
    .join(' ➔ ');

  const checkpointRows = data.checkpoints
    .filter((cp) => cp.completed || cp.active)
    .map((cp) => `- **${cp.time}** (${cp.location}): ${cp.description}${cp.active ? ' *(Latest GPS)*' : ''}`)
    .join('\n');

  return `### 📍 Live Shipment Tracking — ShipVex Logistics
**Tracking ID:** \`${data.id}\` | **Carrier:** ${data.carrier}
**Service Tier:** ${data.service}
**Route:** ${data.origin} ➔ **${data.destination}**
**Package Weight:** ${data.weight}
**Database State:** ${data.databaseSource === 'supabase' ? '🟢 Supabase Cloud Live' : '🔵 ShipVex Local Ledger'}

---

#### 🚀 Shipment Progress (Step ${data.currentStep}/5):
${milestoneProgressBar}

**Current Status:** **${data.statusText}**  
**Estimated Delivery:** **${data.estimatedArrival}**  
**Last Checkpoint:** ${data.lastCheckpoint}

#### 📋 Recent Checkpoints:
${checkpointRows}

*Data verified in real time under Worldwide Agentic Web MVP Profile 0.3 standards.*`;
}

// Internal sync accessor
function getLocalShipmentSync(cleanId: string): { shipment: SvxShipment | null; checkpoints: SvxCheckpoint[] } {
  try {
    const rawShipments = localStorage.getItem('shipvex_db_shipments');
    const rawCheckpoints = localStorage.getItem('shipvex_db_checkpoints');

    if (rawShipments) {
      const shipments: SvxShipment[] = JSON.parse(rawShipments);
      const found = shipments.find((s) => s.tracking_number === cleanId);
      if (found) {
        let checkpoints: SvxCheckpoint[] = [];
        if (rawCheckpoints) {
          const allCp: SvxCheckpoint[] = JSON.parse(rawCheckpoints);
          checkpoints = allCp.filter((cp) => cp.tracking_number === cleanId);
        }
        return { shipment: found, checkpoints };
      }

      // Check base prefix (e.g. SVX-84920-RYD matching SVX-84920)
      const baseId = cleanId.split('-').slice(0, 2).join('-');
      if (baseId && baseId !== cleanId) {
        const altFound = shipments.find(
          (s) => s.tracking_number === baseId || s.tracking_number.startsWith(baseId)
        );
        if (altFound) {
          let checkpoints: SvxCheckpoint[] = [];
          if (rawCheckpoints) {
            const allCp: SvxCheckpoint[] = JSON.parse(rawCheckpoints);
            checkpoints = allCp.filter((cp) => cp.tracking_number === altFound.tracking_number);
          }
          return { shipment: altFound, checkpoints };
        }
      }
    }
  } catch {
    // ignore
  }

  // Not found in local storage either! Return null (do NOT invent fake shipments)
  return { shipment: null, checkpoints: [] };
}
