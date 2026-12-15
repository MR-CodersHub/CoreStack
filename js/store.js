/* ==========================================================================
   CORESTACK — LOCALSTORAGE STATE STORE & REALISTIC DEMO SEED DATA
   Note: All server metrics, inventory, alerts & auth are client-side demo data.
   ========================================================================== */

export const STORAGE_KEYS = {
  THEME: 'corestack_theme',
  AUTH: 'corestack_auth_session',
  USERS: 'corestack_users',
  SERVERS: 'corestack_servers',
  ASSETS: 'corestack_assets',
  TICKETS: 'corestack_tickets',
  MAINTENANCE: 'corestack_maintenance',
  NOTIFICATIONS: 'corestack_notifications',
  SETTINGS: 'corestack_settings'
};

const SEED_USERS = [
  {
    id: 'usr-client-01',
    name: 'Elena Vance',
    org: 'Apex Orbital AI',
    email: 'elena.vance@apexorbital.demo',
    phone: '+1 (571) 555-0194',
    role: 'client',
    tier: 'Hyperscale Colocation + Bare-Metal',
    region: 'US-EAST-VA1',
    password: 'CoreStack!Client2026'
  },
  {
    id: 'usr-admin-01',
    name: 'Marcus Kael',
    org: 'CoreStack Global Operations',
    email: 'admin@corestack.demo',
    phone: '+1 (571) 555-0100',
    role: 'admin',
    tier: 'Chief Infrastructure Operator',
    region: 'GLOBAL-NOC',
    password: 'CoreStack!Admin2026'
  }
];

const SEED_SERVERS = [
  { id: 'CS-VA1-BL01', hostname: 'titan-gpu-01.va1', region: 'US-EAST-VA1', tier: 'AI H200 Cluster', cpu: '2x EPYC 9654 + 8x H200', ramGb: 1536, storageTb: 61.4, powerKw: 10.2, loadPct: 68, tempC: 44, status: 'Online' },
  { id: 'CS-VA1-BL02', hostname: 'nexus-core-04.va1', region: 'US-EAST-VA1', tier: 'Bare-Metal Compute', cpu: '2x Xeon 8592+ (128c)', ramGb: 1024, storageTb: 30.7, loadPct: 52, powerKw: 4.8, tempC: 39, status: 'Online' },
  { id: 'CS-FRA2-ST09', hostname: 'vault-nvme-09.fra2', region: 'EU-WEST-FRA2', tier: 'NVMe-oF Storage', cpu: '2x EPYC 9354 (64c)', ramGb: 512, storageTb: 245.7, loadPct: 41, powerKw: 3.6, tempC: 36, status: 'Online' },
  { id: 'CS-SIN3-NW02', hostname: 'spine-edge-02.sin3', region: 'AP-SOUTH-SIN3', tier: '400GbE Optical Spine', cpu: 'Dual Control ASIC', ramGb: 256, storageTb: 8.0, loadPct: 74, powerKw: 2.9, tempC: 42, status: 'Online' },
  { id: 'CS-FRA2-VM14', hostname: 'kvm-sovereign-14.fra2', region: 'EU-WEST-FRA2', tier: 'Sovereign Virtualization', cpu: '2x EPYC 9754 (256c)', ramGb: 2048, storageTb: 92.1, loadPct: 83, powerKw: 6.4, tempC: 48, status: 'Maintenance' },
  { id: 'CS-TYO1-BL07', hostname: 'quant-lowlat-07.tyo1', region: 'JP-EAST-TYO1', tier: 'Ultra-Low Latency', cpu: '2x Xeon Max 9480', ramGb: 768, storageTb: 15.3, loadPct: 37, powerKw: 4.1, tempC: 38, status: 'Online' },
  { id: 'CS-VA1-BK03', hostname: 'immutable-vault-03.va1', region: 'US-EAST-VA1', tier: 'Immutable Backup', cpu: 'EPYC 9124 (16c)', ramGb: 256, storageTb: 480.0, loadPct: 29, powerKw: 2.5, tempC: 34, status: 'Online' },
  { id: 'CS-SIN3-BL11', hostname: 'edge-ai-11.sin3', region: 'AP-SOUTH-SIN3', tier: 'Inference Pod', cpu: 'EPYC 9554 + 4x L40S', ramGb: 512, storageTb: 30.7, loadPct: 91, powerKw: 5.5, tempC: 54, status: 'Degraded' }
];

const SEED_ASSETS = [
  { id: 'AST-COOL-01', name: 'CDU-800 Direct Liquid Coolant Loop', category: 'Thermal / Cooling', region: 'US-EAST-VA1', capacity: '800 kW Thermal', status: 'Online' },
  { id: 'AST-PWR-02', name: 'N+2 Solid-State UPS & Flywheel Bank', category: 'Power Distribution', region: 'EU-WEST-FRA2', capacity: '2.4 MW Redundant', status: 'Online' },
  { id: 'AST-FBR-03', name: 'Trans-Atlantic 400G DWDM Trunk A', category: 'Optical Interconnect', region: 'US-EAST-VA1', capacity: '12.8 Tbps Lit', status: 'Online' },
  { id: 'AST-SEC-04', name: 'FIDO2 Biometric Mantrap Airlock B', category: 'Physical Access', region: 'AP-SOUTH-SIN3', capacity: 'Dual Iris + Palm', status: 'Maintenance' },
  { id: 'AST-SW-05', name: 'Spine-Leaf ToR Clos Fabric Cluster', category: 'Core Networking', region: 'JP-EAST-TYO1', capacity: '51.2 Tbps Non-Blocking', status: 'Online' }
];

const SEED_TICKETS = [
  { id: 'INC-8492', subject: 'Cross-connect optical splice verification (Cage B-14)', category: 'Optical Interconnect', priority: 'Medium', status: 'In Progress', created: '2026-12-14', requester: 'Elena Vance' },
  { id: 'INC-8487', subject: 'Liquid manifold telemetry calibration on Rack VA1-R12', category: 'Preventive Cooling', priority: 'Low', status: 'Resolved', created: '2026-12-11', requester: 'Elena Vance' },
  { id: 'INC-8501', subject: 'NVMe wear-level threshold review on edge-ai-11.sin3', category: 'Hardware Diagnostics', priority: 'High', status: 'Open', created: '2026-12-15', requester: 'NOC Telemetry Bot' }
];

const SEED_MAINTENANCE = [
  { id: 'MNT-409', title: 'QSFP-DD 400G Optical Firmware Rollout', region: 'EU-WEST-FRA2', window: '2026-12-18 02:00 UTC', duration: '45 min (Zero Packet Drop)', status: 'Scheduled' },
  { id: 'MNT-404', title: 'Redundant PDU Bus B Load Transfer Verification', region: 'US-EAST-VA1', window: '2026-12-20 04:00 UTC', duration: '90 min', status: 'Approved' },
  { id: 'MNT-398', title: 'Coolant Filtration Cartridge Swap (Hall C)', region: 'AP-SOUTH-SIN3', window: '2026-12-09 01:30 UTC', duration: '60 min', status: 'Completed' }
];

const SEED_NOTIFICATIONS = [
  { id: 'NTF-1', title: 'Simulated Demo Mode Active', detail: 'All telemetry metrics and fleet statuses are simulated locally for demonstration.', time: 'Just now', unread: true },
  { id: 'NTF-2', title: 'Scheduled Maintenance Notice MNT-409', detail: 'EU-WEST-FRA2 optical control-plane firmware update scheduled for Dec 18.', time: '2h ago', unread: true },
  { id: 'NTF-3', title: 'Ticket INC-8487 Marked Resolved', detail: 'Thermal calibration completed within nominal delta-T envelope.', time: '3d ago', unread: false }
];

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // Ignore storage quota issues safely
  }
}

export function initStore() {
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) writeJSON(STORAGE_KEYS.USERS, SEED_USERS);
  if (!localStorage.getItem(STORAGE_KEYS.SERVERS)) writeJSON(STORAGE_KEYS.SERVERS, SEED_SERVERS);
  if (!localStorage.getItem(STORAGE_KEYS.ASSETS)) writeJSON(STORAGE_KEYS.ASSETS, SEED_ASSETS);
  if (!localStorage.getItem(STORAGE_KEYS.TICKETS)) writeJSON(STORAGE_KEYS.TICKETS, SEED_TICKETS);
  if (!localStorage.getItem(STORAGE_KEYS.MAINTENANCE)) writeJSON(STORAGE_KEYS.MAINTENANCE, SEED_MAINTENANCE);
  if (!localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS)) writeJSON(STORAGE_KEYS.NOTIFICATIONS, SEED_NOTIFICATIONS);
  if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
    writeJSON(STORAGE_KEYS.SETTINGS, {
      cpuAlertThreshold: 85,
      tempAlertThreshold: 55,
      autoFailoverSim: true,
      digestFrequency: 'Hourly'
    });
  }
}

export const Store = {
  getTheme: () => localStorage.getItem(STORAGE_KEYS.THEME) || 'dark',
  setTheme: (theme) => {
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
    document.documentElement.setAttribute('data-theme', theme);
  },

  getUsers: () => readJSON(STORAGE_KEYS.USERS, SEED_USERS),
  saveUsers: (u) => writeJSON(STORAGE_KEYS.USERS, u),

  getSession: () => {
    const local = readJSON(STORAGE_KEYS.AUTH, null);
    if (local) return local;
    try {
      const sess = sessionStorage.getItem(STORAGE_KEYS.AUTH);
      return sess ? JSON.parse(sess) : null;
    } catch { return null; }
  },
  setSession: (user, remember = true) => {
    const payload = { id: user.id, name: user.name, org: user.org, email: user.email, role: user.role, tier: user.tier, region: user.region, phone: user.phone || '' };
    if (remember) {
      writeJSON(STORAGE_KEYS.AUTH, payload);
      sessionStorage.removeItem(STORAGE_KEYS.AUTH);
    } else {
      localStorage.removeItem(STORAGE_KEYS.AUTH);
      sessionStorage.setItem(STORAGE_KEYS.AUTH, JSON.stringify(payload));
    }
  },
  clearSession: () => {
    localStorage.removeItem(STORAGE_KEYS.AUTH);
    sessionStorage.removeItem(STORAGE_KEYS.AUTH);
  },

  getServers: () => readJSON(STORAGE_KEYS.SERVERS, SEED_SERVERS),
  saveServers: (list) => writeJSON(STORAGE_KEYS.SERVERS, list),

  getAssets: () => readJSON(STORAGE_KEYS.ASSETS, SEED_ASSETS),
  saveAssets: (list) => writeJSON(STORAGE_KEYS.ASSETS, list),

  getTickets: () => readJSON(STORAGE_KEYS.TICKETS, SEED_TICKETS),
  saveTickets: (list) => writeJSON(STORAGE_KEYS.TICKETS, list),

  getMaintenance: () => readJSON(STORAGE_KEYS.MAINTENANCE, SEED_MAINTENANCE),
  saveMaintenance: (list) => writeJSON(STORAGE_KEYS.MAINTENANCE, list),

  getNotifications: () => readJSON(STORAGE_KEYS.NOTIFICATIONS, SEED_NOTIFICATIONS),
  saveNotifications: (list) => writeJSON(STORAGE_KEYS.NOTIFICATIONS, list),

  getSettings: () => readJSON(STORAGE_KEYS.SETTINGS, { cpuAlertThreshold: 85, tempAlertThreshold: 55, autoFailoverSim: true, digestFrequency: 'Hourly' }),
  saveSettings: (s) => writeJSON(STORAGE_KEYS.SETTINGS, s),

  resetDemoData: () => {
    writeJSON(STORAGE_KEYS.SERVERS, SEED_SERVERS);
    writeJSON(STORAGE_KEYS.ASSETS, SEED_ASSETS);
    writeJSON(STORAGE_KEYS.TICKETS, SEED_TICKETS);
    writeJSON(STORAGE_KEYS.MAINTENANCE, SEED_MAINTENANCE);
    writeJSON(STORAGE_KEYS.NOTIFICATIONS, SEED_NOTIFICATIONS);
  }
};

initStore();
