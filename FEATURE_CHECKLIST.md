# RMS Feature & Integration Readiness Checklist

Inspected directly against `https://github.com/Das-R10/RestaurantManagementSystem.git` (`rms-ref`) before building this company website.

## Live Operational RMS Product Modules (Verified in Source)
- **Owner Command Center (`/`, `/dashboard`)**: Live 7:00 AM Morning Brief, KPIs, channel revenue splits, Needs-You approvals, and module health.
- **Manager Desk (`/manager`)**: Live dining-room occupancy, active queue, attendance, and permission-scoped oversight.
- **Waiter Mobile POS PWA (`/waiter`)**: Floor grid, digital order intake, item split/transfer/merge/void, offline draft queue, PWA manifest/service worker.
- **Station-Routed KDS & Digital KOT (`/kds`)**: Multi-station ticket splitting (`MAIN_KITCHEN`, `BEVERAGE`, `DESSERT`, `GRILL`, `BAKERY`), priority & delay flags, duplicate-print guard, browser thermal print.
- **POS Billing & Cash Reconciliation (`/billing`)**: GST/VAT & service charges, split Cash/UPI/Card settlement recording, permission-gated refunds, Cash Drawer Z-reports.
- **HMAC-Signed Table QR Menu & Ordering (`/qr`, `/order/[tenantSlug]`)**: Cryptographic table QR verification, guest web/QR checkout, live item-level tracking.
- **Host & Reception (`/host`, `/reservations`, `/waitlist`)**: Walk-in seating, waitlist cascade, turnover clocks, automatic no-show backfill.
- **Recipe BOM Inventory & Supplier POs (`/inventory`, `/settings/menu`)**: Automatic BOM ingredient deduction & low-stock draft Purchase Orders.
- **Customer Profiles, Review Routing & Demand-Dip Promos (`/reviews`, `/promos`)**: Guest segments, 4–5★ Google routing, 1–3★ private escalation with recovery vouchers, automated slow-day promo drafts.
- **Staff Rosters, Attendance & Access Control (`/roster`, `/employees`, `/profile`)**: Employee ID login, clock-in/out, standby shift cover requests, device session revocation.
- **SaaS Multi-Outlet Operator Console (`/super-admin`)**: Tenant directory, tenant status toggles, authorized branch switching.

## Configurable / Beta Capabilities (Require Credentials or Relay Setup)
- **WhatsApp Cloud API**: Runs in Interactive Sandbox Mode out-of-the-box; connecting live WhatsApp requires Meta Graph credentials (`WHATSAPP_CLOUD_API_TOKEN`, phone number ID, app secret).
- **Direct LAN ESC/POS Silent Thermal Printing**: Browser thermal printing is live; silent LAN `:9100` printing requires running a local network bridge/tunnel.
- **Live Online Card/UPI Gateways**: Storefront & billing currently record sandbox transactions (`UPI_SANDBOX`, `CARD_SANDBOX`); live settlement requires Razorpay/Stripe webhook wiring.

## Planned / Scoped Roadmap Capabilities (Not Wired Live in RMS Yet)
- **AI Voice Receptionist & Advance Voice Preorders**: Documented roadmap item for Twilio / Vapi / LiveKit voice integration; clearly labeled as `Upcoming / Custom Scope` across the website without fake live call screenshots.
- **Digital Loyalty Punch Cards & Birthday Automation**: Built upon live `Customer` profile & voucher recovery models; standalone card/birthday rules labeled `Upcoming / Custom Scope`.
- **Company Website Lead Notification Delivery**: `POST /api/leads` always persists leads in PostgreSQL CRM and fires `LEAD_NOTIFICATION_WEBHOOK_URL` when configured.
