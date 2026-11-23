export interface ReportSection {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  subsections: Array<{
    heading: string;
    paragraphs: string[];
    bulletPoints?: string[];
  }>;
}

export const STRATEGY_REPORT_META = {
  courseCodes: 'CIT 3304 / CIT 3301',
  documentTitle: 'E-Business Development & Strategy Plan: Mama Mboga Digital',
  preparedFor: 'Mama Amina’s Fresh Produce Kiosk (Kilimani & Kileleshwa, Nairobi)',
  preparedBy: 'Group Consulting Team — Startup Technology Advisory',
  targetWordRange: '2,000 – 3,000 words',
};

export const REPORT_SECTIONS: ReportSection[] = [
  {
    id: 'business-model',
    number: '01',
    title: 'Business Model Analysis',
    subtitle: 'Transitioning a traditional neighborhood produce kiosk into an omnichannel digital grocery.',
    subsections: [
      {
        heading: '1.1 Chosen E-Commerce Model: B2C & Micro-B2B Hybrid',
        paragraphs: [
          'Mama Mboga Digital transitions an established neighborhood brick-and-mortar fresh produce stall ("Mama Amina’s Soko") into a dual-channel digital enterprise anchored primarily in the Business-to-Consumer (B2C) model, reinforced by a scheduled Micro-Business-to-Business (Micro-B2B) replenishment tier. Under the B2C pillar, urban households in surrounding estates—such as Kilimani, Kileleshwa, Westlands, and Lavington—browse daily harvest inventory via a responsive web storefront and place on-demand orders for same-day doorstep delivery within a 90-minute window.',
          'Under the secondary Micro-B2B pillar, nearby neighbourhood cafés, estate eateries, and student hostels use registered business accounts to schedule recurring early-morning crate deliveries of foundational kitchen staples (Mwea Roma tomatoes, Kienyeji red onions, Limuru sukuma wiki, and coriander). By unifying household retail and small-catering wholesale on one shared digital catalog and inventory ledger, the business raises average order value while smoothing daily demand predictability.',
          'Crucially, the physical roadside kiosk is not abandoned; instead, it is repurposed into a hyperlocal micro-fulfillment and cold-staging node. Walk-in foot traffic continues generating cash and Till revenue during peak evening hours, while online orders are picked, weighed digitally, and dispatched from the same morning farm stock via neighbourhood boda-boda riders.',
        ],
      },
      {
        heading: '1.2 Value Proposition & Customer Migration Drivers',
        paragraphs: [
          'A persistent challenge in African urban fresh produce retail is understanding why time-pressed shoppers will order online rather than walking two hundred metres to a familiar roadside stall. Mama Mboga Digital addresses four concrete friction points inherent in traditional informal produce shopping:',
        ],
        bulletPoints: [
          'Standardized Digital Weight & Transparent Pricing: Traditional stalls rely on visual "fungu" heaps whose quantity fluctuates with seasonal price shocks. Mama Mboga Digital prices every item by verified digital scale weight (e.g., 1.0 kg Roma tomatoes at KES 150, 500g twin greens bundle at KES 80), eliminating haggling uncertainty and hidden shrinkage.',
          'Harvest-Window Provenance & Traceability: Each product listing displays its exact farm cooperative origin (Limuru Highland Cooperative, Kirinyaga Mwea Irrigation, Murang’a Kandara Growers) and morning harvest time. Urban families gain confidence that leafy greens are rinsed in potable water and packed in breathable kraft wrap rather than exposed to roadside exhaust dust.',
          'Zero-Commute Convenience & Time Savings: Working professionals and dual-income households avoid evening traffic, muddy market paths during rainy seasons, and carrying heavy produce bags from matatu stages. A 90-second mobile reorder replaces a 40-minute errand.',
          'Curated Kitchen Bundles & Predictable Budgeting: Registered shoppers can add complete meal preparation kits (such as the Dhania, Ginger & Green Chili Kit or weekly family fruit boxes) in one click, tracking monthly household grocery spend directly through their account order ledger.',
        ],
      },
      {
        heading: '1.3 Revenue Architecture, Unit Economics & Competitive Moat',
        paragraphs: [
          'Revenue is generated primarily from product retail margins (22%–32% gross margin achieved by aggregating smallholder farm purchases directly at Wakulima and Limuru collection hubs rather than buying through secondary urban brokers). Orders under KES 1,000 carry a flat KES 120 hyperlocal rider fee, while baskets above KES 1,000 unlock free neighborhood delivery—creating an organic basket-building incentive that protects delivery unit economics.',
          'In Phase Two, recurring weekly "Sukuma & Staples" subscription boxes will introduce predictable working capital, allowing Mama Mboga Digital to lock in forward harvest commitments with partner farmers at discounted farm-gate rates. Unlike venture-backed dark-store supermarkets that rely on heavy cold-storage leases and high customer acquisition subsidies, Mama Mboga Digital leverages an existing profitable neighborhood stall with established foot traffic, keeping fixed overhead lean while capturing higher-margin digital repeat orders from surrounding apartments.',
        ],
      },
    ],
  },
  {
    id: 'supply-chain-crm',
    number: '02',
    title: 'Supply Chain & CRM Integration',
    subtitle: 'Digital perishable inventory control and automated customer retention loops.',
    subsections: [
      {
        heading: '2.1 Digital Supply Chain Management (SCM) & Inventory Control',
        paragraphs: [
          'Fresh produce is highly perishable; leafy greens lose marketability within 24 hours without disciplined turnover, whereas cured red onions and garlic retain quality for up to 14 days. Mama Mboga Digital replaces paper-notebook guesswork with a relational database-backed inventory ledger integrated directly into the checkout workflow.',
          'Every item in the Products table maintains a live stock_qty column paired with a calibrated reorder_level threshold (for example, 18 bunches for Sukuma Wiki & Baby Spinach, and 20 punnets for Mwea Roma Tomatoes). Whenever a customer completes an order via the POST /api/orders transaction, the application tier executes an atomic SQL transaction that verifies sufficient stock, inserts the order line items, and decrements stock_qty in real time—preventing overselling during evening rush hours.',
        ],
        bulletPoints: [
          'FIFO Perishable Batching & Morning Dispatch: Produce arrives at 05:30 EAT in ventilated plastic crates sorted by harvest timestamp. Older semi-durable stock (onions, mangoes) is staged at the front of the packing bench under First-In, First-Out (FIFO) picking rules.',
          'Automated Low-Stock Procurement Triggers: When stock_qty drops to or below reorder_level, the operations dashboard flags the SKU for next-morning farmer aggregation via SMS purchase orders sent directly to Limuru, Mwea, and Murang’a cooperative leads.',
          'Dynamic Shrinkage & Markdown Recovery: Leafy greens remaining unsold by 17:00 EAT are bundled into discounted "Evening Stew Saver" packs or diverted to Micro-B2B eatery partners, keeping daily spoilage waste below 4% compared to the 15%–20% informal stall average.',
        ],
      },
      {
        heading: '2.2 Customer Relationship Management (CRM) & Retention Strategy',
        paragraphs: [
          'Acquiring an urban grocery shopper is expensive if they purchase only once. Because Mama Mboga Digital captures verified customer profiles—full name, email, Kenyan mobile number, and delivery estate—during secure registration, the platform builds a structured first-party CRM engine tailored to weekly household kitchen rhythms.',
        ],
        bulletPoints: [
          'Mboga Loyalty Points Ledger: Every new registration immediately credits 50 welcome points into the Users table, and each completed order awards 1 point per KES 25 spent. Accumulated points convert into complimentary herb kits or free delivery vouchers on the fifth order, creating measurable switching costs.',
          'Neighborhood Cohort Messaging & Reorder Nudges: Because Kenyan households typically replenish greens every 3 to 4 days, the CRM segments users by estate and purchase cadence. Automated WhatsApp or SMS reminders dispatched on Wednesday afternoons ("Fresh Limuru sukuma just arrived for Kilimani—tap to repeat Monday’s basket") drive habitual repeat orders.',
          'Post-Delivery Quality Loop & Instant Credit: Within two hours of order confirmation, customers receive a one-tap freshness check. Any bruised fruit reported via the account portal triggers an instant wallet credit on the next basket, transforming service recovery into long-term household trust.',
        ],
      },
      {
        heading: '2.3 Cold-Staging & Last-Mile Rider Synchronization',
        paragraphs: [
          'To bridge digital ordering with physical freshness, the back-end system groups confirmed orders into 30-minute neighborhood dispatch waves by delivery estate. Rather than dispatching single small bags across Nairobi traffic, riders collect insulated sisal-lined crates carrying three to five nearby Kilimani or Kileleshwa orders per trip. This route batching lowers per-order delivery cost by nearly 38%, minimizes bruising of delicate Roma tomatoes and ripe Hass avocados in transit, and enables reliable 90-minute arrival windows.',
        ],
      },
    ],
  },
  {
    id: 'payment-security',
    number: '03',
    title: 'Payment Systems & Security Protocol',
    subtitle: 'Local mobile-money settlement paired with defense-in-depth database and transport security.',
    subsections: [
      {
        heading: '3.1 Recommended Payment Gateway: M-Pesa Daraja API (STK Push) + Cards',
        paragraphs: [
          'For Kenya’s urban digital grocery market, the primary payment gateway must match everyday consumer payment habits rather than forcing Western credit-card workflows. Mama Mboga Digital integrates Safaricom’s M-Pesa Daraja API (Lipa na M-Pesa Online / STK Push) as the primary checkout rail, complemented by Pesalink / Visa & Mastercard tokenization for corporate Micro-B2B and diaspora family orders.',
          'M-Pesa STK Push is the optimal local gateway for four decisive reasons: first, mobile money penetration among Nairobi smartphone households exceeds 90%, removing card-ownership barriers; second, the STK Push prompt appears directly on the shopper’s handset pre-populated with the exact Paybill/Till number and order total, eliminating manual Till entry typos; third, settlement confirmation arrives asynchronously via signed webhook callbacks within seconds, enabling immediate rider dispatch; and fourth, mobile-money transactions carry zero credit-card chargeback fraud exposure for thin-margin produce retail.',
        ],
      },
      {
        heading: '3.2 Comprehensive Database & Application Security Plan',
        paragraphs: [
          'Transitioning a neighborhood business online exposes customer personally identifiable information (PII)—names, mobile numbers, residential estates, and purchase histories—to external threat actors. Mama Mboga Digital implements a layered defense-in-depth architecture to protect both the relational database and user sessions:',
        ],
        bulletPoints: [
          'Network Firewalls & Web Application Firewall (WAF): The relational database server is isolated inside a private Virtual Private Cloud (VPC) subnet with zero direct public internet exposure. Host and network firewalls restrict database port access strictly to the application tier’s internal IP address, while an edge WAF filters automated credential stuffing, volumetric DDoS bursts, and malformed HTTP payloads.',
          'Transport Layer Security (TLS 1.3 / SSL Digital Certificates): All browser-to-server traffic—especially POST registration, login, and checkout payloads—is enforced exclusively over HTTPS using CA-signed TLS 1.3 digital certificates with HSTS headers. This neutralizes man-in-the-middle eavesdropping on public Wi-Fi networks and guarantees server authenticity.',
          'Cryptographic Password Hashing & Data Protection: User passwords are never stored in plaintext or reversible encryption. Every registration generates a unique 16-byte cryptographic random salt and hashes the password using scrypt (or Argon2id/bcrypt) on the server before database insertion, verified via constant-time comparison (timingSafeEqual) to prevent timing side-channel attacks. Sensitive PII backups and payment tokens are encrypted at rest using AES-256.',
          'Parameterized SQL Queries & Session Hardening: Every database read and write uses parameterized prepared statements (e.g., db.prepare("SELECT ... WHERE email = ?")), structurally separating SQL command logic from untrusted user input and neutralizing SQL injection (SQLi). Authenticated sessions use HMAC-SHA256 signed tokens with strict expiration checks and server-side ownership verification on every protected route.',
        ],
      },
      {
        heading: '3.3 Least-Privilege Database Roles & Audit Logging',
        paragraphs: [
          'Beyond perimeter firewalls and encryption, database compromise is mitigated through strict Role-Based Access Control (RBAC). The web application connects to the SQL engine using a scoped service account granted only SELECT, INSERT, and UPDATE privileges on operational tables—explicitly denying DROP, ALTER, or administrative schema rights. Automated daily snapshots are encrypted with rotation keys and stored off-site, ensuring rapid point-in-time recovery against ransomware or accidental deletion.',
        ],
      },
    ],
  },
  {
    id: 'legal-compliance',
    number: '04',
    title: 'Legal & Ethical Compliance',
    subtitle: 'Data privacy stewardship under local statute and cross-border digital taxation readiness.',
    subsections: [
      {
        heading: '4.1 Data Privacy & Kenya Data Protection Act (2019) Compliance',
        paragraphs: [
          'Collecting customer phone numbers, estate delivery locations, and food purchasing habits classifies Mama Mboga Digital as a Data Controller under Kenya’s Data Protection Act (2019), regulated by the Office of the Data Protection Commissioner (ODPC). Ethical and lawful stewardship is embedded directly into the prototype’s data lifecycle rather than treated as an afterthought:',
        ],
        bulletPoints: [
          'Lawful Basis & Explicit Informed Consent: The registration interface collects only essential fulfillment attributes (name, email, mobile number, delivery estate) under the principle of data minimization—never harvesting unnecessary national ID numbers or contacts lists. Clear consent checkboxes govern promotional WhatsApp/SMS CRM reminders, with one-click opt-out.',
          'Purpose Limitation & Least-Privilege Access: Delivery riders receive only the recipient’s first name, masked drop-off landmark, and order code—never full account email histories or payment metadata. API projections explicitly omit password hashes and cryptographic salts from all client responses.',
          'Data Subject Rights & Breach Notification: Registered customers can view their stored profile and historical orders directly in the Account portal and request correction or erasure (Right to be Forgotten) subject to statutory seven-year tax invoice retention rules. Any suspected security incident triggers mandatory 72-hour ODPC notification protocols.',
        ],
      },
      {
        heading: '4.2 Cross-Border Taxation Challenges: Nexus vs. Digital Services Tax (DST)',
        paragraphs: [
          'While Mama Mboga Digital launches within Nairobi, regional expansion across East African Community (EAC) corridors—for instance, shipping shelf-stable dried spices, macadamia nuts, or dehydrated mango packs to consumers in Kampala, Kigali, or Dar es Salaam—introduces complex cross-border tax obligations centered on the tension between Physical Nexus and Digital Services Tax (DST) / Significant Economic Presence (SEP).',
          'Under classical international tax principles, a business owes corporate income tax in a foreign country only when it establishes a Permanent Establishment (PE) or Physical Nexus—such as a local warehouse, leased retail stall, or salaried delivery fleet inside that jurisdiction. However, digital commerce allows a Kenyan platform to generate substantial revenue across borders solely via web browsers and couriers without owning physical buildings abroad.',
          'To capture tax revenue from remote digital sellers, jurisdictions have enacted Digital Services Taxes (DST) and Significant Economic Presence (SEP) rules—for example, Kenya’s shift from a 1.5% DST on gross digital marketplace receipts toward a 3% SEP framework on non-resident digital income, alongside Tanzania and Uganda’s respective 2%–5% digital service levies on non-resident electronic platforms. Simultaneously, cross-border physical goods shipments trigger destination-based Value Added Tax (VAT) and EAC customs clearance declarations at border points.',
          'Consequently, before enabling cross-border shipping, Mama Mboga Digital must separate domestic fresh-produce fulfillment from cross-border dry-goods exports, register for simplified non-resident VAT/DST portals where revenue thresholds are crossed, and configure automated checkout tax calculation by destination country to prevent double taxation or unexpected compliance penalties.',
          'Equally important from an ethical commerce standpoint is price-parity transparency and fair smallholder compensation. Mama Mboga Digital commits to publishing clear per-kilogram unit weights without hidden surge markups during peak evening hours, while paying partner farmer cooperatives via instant mobile-money settlement within 24 hours of crate intake—ensuring digital transformation uplifts every participant across the agricultural value chain.',
        ],
      },
    ],
  },
];

export function getTotalReportWordCount(): number {
  let words = 0;
  for (const section of REPORT_SECTIONS) {
    words += section.title.split(/\s+/).length;
    words += section.subtitle.split(/\s+/).length;
    for (const sub of section.subsections) {
      words += sub.heading.split(/\s+/).length;
      for (const p of sub.paragraphs) {
        words += p.trim().split(/\s+/).length;
      }
      if (sub.bulletPoints) {
        for (const b of sub.bulletPoints) {
          words += b.trim().split(/\s+/).length;
        }
      }
    }
  }
  return words;
}

export function exportReportAsMarkdown(): string {
  const lines: string[] = [
    `# ${STRATEGY_REPORT_META.documentTitle}`,
    `**Course Codes:** ${STRATEGY_REPORT_META.courseCodes}  `,
    `**Client Business:** ${STRATEGY_REPORT_META.preparedFor}  `,
    `**Prepared By:** ${STRATEGY_REPORT_META.preparedBy}  `,
    `**Word Count:** ~${getTotalReportWordCount()} words`,
    '',
    '---',
    '',
  ];

  for (const section of REPORT_SECTIONS) {
    lines.push(`## ${section.number}. ${section.title}`);
    lines.push(`*${section.subtitle}*`);
    lines.push('');
    for (const sub of section.subsections) {
      lines.push(`### ${sub.heading}`);
      lines.push('');
      for (const p of sub.paragraphs) {
        lines.push(p);
        lines.push('');
      }
      if (sub.bulletPoints) {
        for (const b of sub.bulletPoints) {
          lines.push(`- ${b}`);
        }
        lines.push('');
      }
    }
  }

  return lines.join('\n');
}
