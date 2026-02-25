# DASHBOARD DESIGN STRUCTURE

## Layout Overview

```
┌────────────────────────────────────────────────────────────────────────┐
│  HEADER: DDoS Protection Dashboard | Admin: John | Emergency: OFF     │
└────────────────────────────────────────────────────────────────────────┘
┌──────┬─────────────────────────────────────────────────────────────────┐
│      │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────────┐  │
│      │  │   RPS    │ │ Active   │ │ Blocked  │ │ Emergency Mode   │  │
│ SIDE │  │   1,234  │ │   IPs    │ │   IPs    │ │      OFF         │  │
│ BAR  │  │          │ │   456    │ │    23    │ │  [ACTIVATE]      │  │
│      │  └──────────┘ └──────────┘ └──────────┘ └──────────────────┘  │
│      │                                                                  │
│ • Overview                                                             │
│ • Rate Limiters  ┌─────────────────────────────────────────────────┐ │
│ • IP Reputation  │  GLOBAL RPS CHART (Real-time Line Chart)        │ │
│ • Anomaly        │                                                  │ │
│ • Distributed    │  [Live updating every 1 second]                 │ │
│ • Brute Force    └─────────────────────────────────────────────────┘ │
│ • Logs           ┌──────────────────┐ ┌──────────────────────────┐  │
│ • Settings       │ SLIDING WINDOW   │ │ TOKEN BUCKET             │  │
│                  │ Rate Limiter     │ │ Rate Limiter             │  │
│                  │                  │ │                          │  │
│                  │ [Metrics]        │ │ [Metrics]                │  │
│                  └──────────────────┘ └──────────────────────────┘  │
│                  ┌──────────────────────────────────────────────────┐│
│                  │ IP REPUTATION SCORING                            ││
│                  │ [Table: Top 10 IPs with scores]                  ││
│                  └──────────────────────────────────────────────────┘│
│                  ┌──────────────────────────────────────────────────┐│
│                  │ DISTRIBUTED ATTACK DETECTION                     ││
│                  │ [Heatmap: Geographic distribution]               ││
│                  └──────────────────────────────────────────────────┘│
└──────┴─────────────────────────────────────────────────────────────────┘
```

## Component Breakdown

### 1. HEADER (Fixed Top Bar)
- **Left**: Logo + "DDoS Protection Dashboard"
- **Center**: Current timestamp (updating)
- **Right**: Admin username, logout button
- **Alert Banner**: Appears below header when attack detected (red background)

### 2. SIDEBAR (Fixed Left Navigation)
- Dashboard Overview
- Rate Limiters
- IP Reputation
- Anomaly Detection
- Distributed Attacks
- Brute Force
- Attack Logs
- System Settings
- Emergency Controls

### 3. MAIN PANEL (Scrollable Content Area)

#### Top Metrics Cards (4 cards in a row)
- **Card 1**: Current RPS (large number, trend arrow)
- **Card 2**: Active IPs (count, sparkline)
- **Card 3**: Blocked IPs (count, red badge)
- **Card 4**: Emergency Mode (status badge, toggle button)

#### Graph Sections
- **Global RPS Chart**: Line chart, 60-second window, updates every 1s
- **Request Distribution**: Bar chart by endpoint
- **Geographic Heatmap**: World map showing attack sources
- **IP Reputation Timeline**: Scatter plot

#### Detection Module Panels (Grid Layout)

**Panel Structure** (each module):
```
┌─────────────────────────────────────┐
│ MODULE NAME              [●] Active │
│─────────────────────────────────────│
│ Metric 1: Value                     │
│ Metric 2: Value                     │
│ Metric 3: Value                     │
│─────────────────────────────────────│
│ [Mini Chart or Table]               │
│─────────────────────────────────────│
│ Status: ✓ Normal / ⚠ Warning / ✗ Alert │
└─────────────────────────────────────┘
```

### 4. TABLES (Bottom Section)
- **Recent Blocks**: IP, Reason, Timestamp, Duration
- **Active Attacks**: Type, Source, Severity, Status
- **Login Attempts**: IP, Username, Status, Time

## Color Scheme (Professional Security Theme)

- **Background**: Dark (#1a1d29)
- **Cards**: Dark gray (#252836)
- **Text**: White/Light gray
- **Success**: Green (#10b981)
- **Warning**: Yellow (#f59e0b)
- **Danger**: Red (#ef4444)
- **Primary**: Blue (#3b82f6)
- **Charts**: Multi-color gradient

## Responsive Behavior
- Desktop: Full layout with sidebar
- Tablet: Collapsible sidebar
- Mobile: Bottom navigation, stacked cards
