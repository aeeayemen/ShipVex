# ShipVex — Smart Logistics & Shipping Peer
### Worldwide Agentic Web (MVP Profile 0.3) · Logistics Peer Agent Site for Aislexa

[![Spec: Worldwide Agentic Web MVP 0.3](https://img.shields.io/badge/Spec-Worldwide%20Agentic%20Web%20MVP%200.3-00A8E8?style=for-the-badge)](/agents/agent-manifest.json)
[![Neuro SAN Compatible](https://img.shields.io/badge/Architecture-Neuro%20SAN%20HOCON-0057A8?style=for-the-badge)](/agents/shipvex_shipping.network.json)
[![Zero Secret Leakage](https://img.shields.io/badge/Security-Zero%20Secret%20Leakage-10B981?style=for-the-badge)](#trust--isolation-guarantees)
[![CORS Enabled](https://img.shields.io/badge/CORS-Access--Control--Allow--Origin%3A%20*-0057A8?style=for-the-badge)](/agents/agent-manifest.json)

---

## 🌟 Executive Overview
**ShipVex** is an authoritative, independent **Smart Logistics & Shipping Peer Agent Site** implementing the **Worldwide Agentic Web (MVP Profile 0.3)** specification. It acts as the dedicated external shipping & delivery peer for **Aislexa** and any compliant caller site.

It publishes static, CORS-enabled, data-only JSON artifacts matching the Neuro SAN HOCON data model. Any storefront or caller site (such as **Aislexa**) can discover this site, request user origin consent, fetch the network graph over standard HTTPS, sanitize private `sly_data` state (blocking payment cards and credentials), and **locally execute the `shipvex_shipping` peer agents inside the user's browser runtime**.

---

## 🚀 Copy-Ready Peer Endpoints

| Resource | URL Path | Description |
| :--- | :--- | :--- |
| **ShipVex Peer Network URL** | `<origin>/agents/shipvex_shipping` | Target logistics network URL to connect from Aislexa |
| **Discovery Manifest** | `<origin>/agents/agent-manifest.json` | CORS-enabled machine-readable MVP 0.3 manifest |
| **Resolved Graph** | `<origin>/agents/shipvex_shipping.network.json` | Neuro SAN network with `rate_calculator` & `delivery_advisor` |

---

## 🚚 Published Peer Network: `shipvex_shipping`

- **`rate_calculator` (`front_man`)**:
  - Front-man entry point for parcel logistics and carrier quote estimation.
  - Computes Standard Ground, Priority Air Express, and Same-Day Metro rates based on destination zone, parcel weight, and order subtotal.
  - Delegates fulfillment advisory and tracking details to `delivery_advisor`.
- **`delivery_advisor`**:
  - Logistics fulfillment specialist.
  - Advises on same-day order cutoffs (2:00 PM cutoff), real-time GPS tracking notifications, protective packaging standards, and cash-on-delivery (COD) regional rules.

---

## 🔒 Trust & Isolation Guarantees

1. **In-Browser Local Execution**:
   - This peer site does NOT execute code on an untrusted remote server.
   - The caller storefront fetches this network definition over CORS and instantiates our agents directly inside the user's browser tab.
2. **Zero Caller Key Access**:
   - Our peer network inherits the caller's active router and model.
   - We NEVER ask for, receive, or store caller BYOK API keys. Zero credential leakage is architecturally guaranteed.
3. **Deny-by-Default Sly_Data Boundary**:
   - All private session tokens, credit card details, passwords, and sensitive store state are denied by default across the boundary.
   - Only explicitly allowed non-sensitive fields (`destination_city`, `package_weight_kg`, `item_count`, `order_subtotal`, `postal_code`, `cart_items_summary`) are received.
4. **Permissive CORS for Machine Discovery**:
   - All public endpoints (`/agents/...`) serve `Access-Control-Allow-Origin: *` with `GET` and `OPTIONS` methods.

---

## 💻 Local Run & Build

```bash
# Navigate to directory
cd "D:\من اعمالي للنشر\sitecallagenthikthon"

# Install dependencies (if not already installed)
npm install

# Start Vite dev server on port 5174 (runs alongside Aislexa on 5173)
npm run dev

# Build production bundle
npm run build
```

---

## 🔗 Connecting from Aislexa

1. Ensure both sites are running:
   - Primary Storefront (Aislexa): `http://localhost:5173`
   - Shipping Peer Site (ShipVex): `http://localhost:5174`
2. Open **Aislexa** (`http://localhost:5173`).
3. In the peer connection area or top banner, click **Connect ShipVex Peer** or paste:
   ```text
   http://localhost:5174/agents/shipvex_shipping
   ```
4. Ask the store concierge in chat:
   > *"Can you calculate shipping to Austin, TX for my selected items using ShipVex?"*
5. Observe the **Third-Party Origin Consent Modal** pop up, approve the session, verify private credit card tokens are blocked by the `sly_data` filter, and watch `rate_calculator` and `delivery_advisor` execute locally inside your browser!
