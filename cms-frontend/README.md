# Charging Management System (CMS) Frontend

An enterprise-grade, modern React application for managing Electric Vehicle (EV) charging infrastructure. Built with Vite, React, and Material-UI (MUI), this CMS provides comprehensive tools for monitoring chargers, tracking transactions, managing customers, and analyzing revenue.

## Features

- **📊 Central Dashboard**: High-level overview of total chargers, active transactions, energy delivered, and system alerts. Includes quick-actions and live status updates.
- **🔌 Charger Management**: Comprehensive module to register, monitor, and configure EV chargers. View connector statuses, set OCPP configurations, and perform remote operations (Start/Stop Transaction, Reset, Unlock Connector).
- **⚡ Transactions Dashboard**: Track real-time and historical charging sessions. Filter by status, date, or keyword. View granular details like meter start/stop values, duration, and stop reasons.
- **👥 User & Customer Management**: Role-based access control for system administrators. Dedicated interfaces to manage end EV customers, their RFID tags, and view individual billing history.
- **💳 Billing & Revenue Analytics**: Financial dashboard displaying revenue trends, total energy billed, and individual customer invoices. Supports CSV export and invoice generation.
- **📡 Live OCPP Logs**: Real-time WebSocket integration to stream OCPP payloads (Heartbeat, BootNotification, MeterValues, StatusNotification) for deep debugging and monitoring.

## Tech Stack

- **Framework**: [React 18](https://reactjs.org/) + [Vite](https://vitejs.dev/)
- **UI Library**: [Material-UI (MUI)](https://mui.com/) v5
- **Styling**: Vanilla CSS, MUI System, and inline sx props (no Tailwind)
- **Routing**: [React Router DOM v6](https://reactrouter.com/)
- **State & Data Fetching**: React Hooks + [Axios](https://axios-http.com/)
- **Notifications**: [React Hot Toast](https://react-hot-toast.com/)
- **Charts**: [Recharts](https://recharts.org/)

## Getting Started

### Prerequisites
- Node.js (v16+ recommended)
- npm or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd <project-directory>
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure Environment Variables:
   Create a `.env` file in the root directory and add your backend API URL (optional if using default):
   ```env
   VITE_API_URL=<your-backend-api-url>
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Build for production:
   ```bash
   npm run build
   ```

## Architecture

The project is structured around feature-based modules to ensure scalability:

```text
src/
├── components/
│   ├── common/         # Reusable UI components (Sidebar, Topbar, Layout)
│   └── features/       # Domain-specific modules
│       ├── auth/       # Login and authentication
│       ├── billing/    # Revenue and invoice tables
│       ├── chargers/   # Charger management and configuration
│       ├── customers/  # EV driver management
│       ├── dashboard/  # Main analytics dashboard
│       ├── ocpp/       # WebSocket log streaming
│       ├── transactions/ # Charging sessions
│       └── users/      # Admin user management
├── config/             # Global constants and theming
├── services/           # Axios API integrations (separated by domain)
└── utils/              # Helper functions (errorHandler, formatting)
```

## API Integration Pattern

The frontend follows a scalable service-layer pattern. Services are defined in `src/services/` using centralized `axios` instances.
- **Server-Side Pagination**: Major tables (Chargers, Customers, Users, Transactions) use `POST /api/.../search` endpoints to handle large datasets efficiently.
- **Debounced Searching**: Search inputs implement a 500ms debounce to minimize unnecessary network requests.
- **Global Error Handling**: Axios responses are processed through a central `errorHandler.js` to provide consistent toast notifications for 400, 401, 403, and 500 errors.
