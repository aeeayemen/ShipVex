import type {
  AgentNode,
  BYOKConfig,
  ChatMessage,
  NeuroSanNetwork,
} from '../types/peerAgent';
import {
  lookupShipmentAsync,
  formatTrackingMarkdown,
} from './trackingService';
import { shipvexDb } from '../db/shipvexDb';

export interface RunPeerExecutionParams {
  userTask: string;
  mode: 'demo' | 'byok';
  byokConfig: BYOKConfig;
  network: NeuroSanNetwork;
  onStreamChunk?: (agentId: string, chunk: string) => void;
}

export class PeerRuntimeEngine {
  /**
   * Executes a standalone test run of the shipvex_shipping peer network
   */
  public static async execute(params: RunPeerExecutionParams): Promise<ChatMessage[]> {
    const { userTask, mode, byokConfig, network, onStreamChunk } = params;
    const messages: ChatMessage[] = [];

    const streamHelper = async (agentId: string, text: string) => {
      const words = text.split(' ');
      for (let i = 0; i < words.length; i++) {
        onStreamChunk?.(agentId, words[i] + (i === words.length - 1 ? '' : ' '));
        await new Promise((r) => setTimeout(r, 12));
      }
    };

    const lower = userTask.toLowerCase();
    const svxMatch = userTask.match(/SVX-[A-Za-z0-9-]+/i);
    const isTrackingTask =
      Boolean(svxMatch) ||
      lower.includes('track') ||
      lower.includes('where is') ||
      lower.includes('status') ||
      lower.includes('checkpoint');

    // 1. rate_calculator execution (front_man)
    const rateCalc = network.agents['rate_calculator'];
    let rateText = '';

    if (mode === 'byok' && byokConfig.apiKey && rateCalc) {
      rateText = await this.callLLM(rateCalc, userTask, byokConfig, onStreamChunk);
    } else if (isTrackingTask) {
      const trackingId = svxMatch ? svxMatch[0].toUpperCase() : 'SVX-84920';
      rateText = `### 📍 Shipment Tracking Dispatch — ShipVex Logistics
**Front Man:** \`rate_calculator\`  
**Tracking Identifier:** \`${trackingId}\`
**Inquiry Type:** Real-Time Package GPS Coordinates & Checkpoint Verification

Validating tracking token against ShipVex Distributed Carrier Database (\`svx_shipments\` & \`svx_tracking_checkpoints\`). Delegating final mile telemetry, checkpoint inspection, and carrier SLA status to internal agent \`delivery_advisor\`...`;
      await streamHelper('rate_calculator', rateText);
    } else {
      // Dynamic parameter extraction from user query
      let dest = 'New York, NY 10118';
      let weight = 1.2;
      let subtotal = 120;
      let itemCount = 2;

      if (lower.includes('san francisco')) dest = 'Ontario Logistics Hub Zone';
      else if (lower.includes('dubai')) dest = 'Dubai Cargo City / Marina';
      else if (lower.includes('new york')) dest = 'New York Distribution Hub';
      else if (lower.includes('london')) dest = 'London Gateway Facility';
      else if (lower.includes('chicago')) dest = 'Chicago, IL 60601';

      const weightMatch = lower.match(/([0-9]+(?:\.[0-9]+)?)\s*kg/);
      if (weightMatch) weight = parseFloat(weightMatch[1]);

      const subtotalMatch = lower.match(/\$([0-9]+(?:\.[0-9]+)?)/);
      if (subtotalMatch) subtotal = parseFloat(subtotalMatch[1]);

      const itemsMatch = lower.match(/([0-9]+)\s*(?:apparel\s*)?items?/);
      if (itemsMatch) itemCount = parseInt(itemsMatch[1], 10);

      // Query live database rates from shipvexDb (svx_rate_rules)
      const calculatedTiers = await shipvexDb.calculateRates(weight, subtotal, dest);
      const dbStatus = shipvexDb.getDbStatus();

      const tierLines = calculatedTiers
        .map((tier) => {
          const costStr = tier.is_free ? '**$0.00** *(FREE)*' : `**$${tier.cost.toFixed(2)}**`;
          const partnerStr = tier.carrier_partner ? ` *(Via ${tier.carrier_partner})*` : '';
          const noteStr = tier.free_threshold_note ? ` — *${tier.free_threshold_note}*` : '';
          return `- 📦 **${tier.tier_name} (${tier.sla_days}):** ${costStr}${partnerStr}${noteStr}`;
        })
        .join('\n');

      rateText = `### 🚚 Freight & Carrier Rate Quote — ShipVex Logistics
**Front Man:** \`rate_calculator\`  
**Destination & Route:** Central Hub ➔ **${dest}**
**Cargo Assessment:** **${itemCount} item(s)** · Weight: **${weight} kg** · Subtotal: **$${subtotal.toFixed(2)}**
**Database Source:** ${dbStatus.usingSupabase ? '🟢 Supabase Cloud (`svx_rate_rules`)' : '🔵 ShipVex Local Ledger (`svx_rate_rules`)'}

#### 1. Dynamic Carrier Route Calculations
${tierLines}

#### 2. Delegation to Delivery Advisor
Delegating fulfillment advisory, dispatch cutoffs, and tracking configuration to internal agent \`delivery_advisor\`...`;
      await streamHelper('rate_calculator', rateText);
    }

    messages.push({
      id: 'msg-rate-' + Date.now(),
      role: 'assistant',
      agentId: 'rate_calculator',
      content: rateText,
      timestamp: new Date().toISOString(),
    });

    // 2. delivery_advisor execution
    const deliveryAdvisor = network.agents['delivery_advisor'];
    let advisorText = '';

    if (mode === 'byok' && byokConfig.apiKey && deliveryAdvisor) {
      advisorText = await this.callLLM(
        deliveryAdvisor,
        `Provide fulfillment, dispatch cutoff, and tracking advice for: ${userTask}`,
        byokConfig,
        onStreamChunk
      );
    } else if (isTrackingTask) {
      const trackingId = svxMatch ? svxMatch[0].toUpperCase() : 'SVX-84920';
      const trackingData = await lookupShipmentAsync(trackingId);
      advisorText = formatTrackingMarkdown(trackingData);
      await streamHelper('delivery_advisor', advisorText);
    } else {
      advisorText = `### 📋 Fulfillment & Regional Dispatch Guidance
**Agent:** \`delivery_advisor\`

- ⏰ **Same-Day Cutoff:** Orders placed before **2:00 PM** local time dispatch from our automated ShipVex fulfillment center on the same business day.
- 📲 **Real-Time GPS Tracking:** Live status updates and tracking links delivered via automated SMS and email notifications upon carrier handoff.
- 📦 **Protective Packaging:** Garments shipped in recyclable, weatherproof FSC-certified apparel mailers with moisture barriers.
- 💵 **Cash on Delivery (COD):** Available for metro zones with contactless mobile POS terminal on arrival.

#### Final Logistics Consensus
✅ **STATUS: [RATES CALCULATED & DISPATCH CONFIRMED]**  
*Compliant with Worldwide Agentic Web MVP Profile 0.3 peer logistics standards for Aislexa & open web.*`;
      await streamHelper('delivery_advisor', advisorText);
    }

    messages.push({
      id: 'msg-adv-' + Date.now(),
      role: 'assistant',
      agentId: 'delivery_advisor',
      content: advisorText,
      timestamp: new Date().toISOString(),
    });

    return messages;
  }

  private static async callLLM(
    agent: AgentNode,
    prompt: string,
    byokConfig: BYOKConfig,
    onStreamChunk?: (agentId: string, chunk: string) => void
  ): Promise<string> {
    const activeLang =
      typeof localStorage !== 'undefined' && localStorage.getItem('app_lang') === 'ar' ? 'ar' : 'en';
    const langInstruction =
      activeLang === 'ar'
        ? '\n\nIMPORTANT: The user UI language is Arabic (ar). Respond strictly in clear, concise, operational Arabic without AI filler phrases.'
        : '\n\nIMPORTANT: The user UI language is English (en). Respond strictly in clear, concise, operational English without AI filler phrases.';

    const endpoint = byokConfig.routerUrl.replace(/\/+$/, '') + '/chat/completions';
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${byokConfig.apiKey.trim()}`,
      },
      body: JSON.stringify({
        model: byokConfig.model,
        messages: [
          { role: 'system', content: agent.instruction + langInstruction },
          { role: 'user', content: prompt },
        ],
        temperature: 0.2,
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error(`LLM call failed (${res.status}): ${err}`);
    }

    const data = await res.json();
    const content = data.choices?.[0]?.message?.content || 'No response generated.';

    if (onStreamChunk) {
      onStreamChunk(agent.agent_id, content);
    }

    return content;
  }
}
