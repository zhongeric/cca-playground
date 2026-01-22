# Continuous Clearing Auctions Playground

An interactive configuration and visualization tool for Uniswap's Continuous Clearing Auctions (CCA) protocol. Configure auction parameters, visualize token release schedules, and export deployment-ready code.

## Features

- ⚙️ **Configure**: Interactive form to set up auction parameters including token details, floor FDV, auction percentage, and stepwise release schedules
- 📊 **Visualize**: Real-time charting of token release schedules with clearing price overlays and key metrics dashboard
- 📤 **Export**: Generate copy-paste ready parameters in JSON and Solidity formats with advanced configuration options
- 🎨 **Uniswap Design System**: Full implementation of Basel Grotesk and Riegraf fonts with complete typography system
- 🌓 **Dark/Light Mode**: Theme toggle with system preference detection
- 📱 **Responsive Design**: Mobile-first approach with hamburger menu on mobile
- ♿ **Accessible**: WCAG AA compliant with keyboard navigation support

## Project Structure

```
cca-playground/
├── app/
│   ├── globals.css          # Global styles with Uniswap tokens
│   ├── layout.tsx           # Root layout with theme provider
│   └── page.tsx             # Main playground page
├── components/
│   ├── layout/              # Layout components
│   │   ├── Sidebar.tsx      # Navigation sidebar
│   │   ├── MainContent.tsx  # Content wrapper
│   │   └── ThemeToggle.tsx  # Theme switcher
│   ├── sections/            # Main content sections
│   │   ├── IntroSection.tsx       # Introduction
│   │   ├── ConfigureSection.tsx   # Parameter configuration
│   │   ├── VisualizeSection.tsx   # Chart visualization
│   │   └── ExportSection.tsx      # Code export
│   ├── configure/           # Configuration components
│   │   └── AuctionStepsBuilder.tsx
│   ├── visualize/           # Visualization components
│   │   ├── SupplyReleaseChart.tsx
│   │   └── MetricsDashboard.tsx
│   └── ui/                  # Reusable UI components
│       ├── Button.tsx
│       ├── Card.tsx
│       ├── Input.tsx
│       ├── Label.tsx
│       └── Divider.tsx
├── contexts/
│   └── LaunchpadContext.tsx # Global state management
├── lib/
│   ├── launchpad/
│   │   ├── calculator.ts    # Token release calculations
│   │   └── encoder.ts       # Parameter encoding utilities
│   ├── validation/
│   │   └── launchpad-schema.ts # Zod validation schemas
│   ├── ethereum/
│   │   ├── client.ts        # Ethereum RPC client
│   │   └── block-time.ts    # Block time utilities
│   ├── chart/
│   │   └── config.ts        # Chart styling configuration
│   └── data/
│       └── aztec-data.ts    # Example bidding behavior data
├── hooks/
│   └── useScrollSpy.ts      # Scroll position tracking
├── types/
│   └── launchpad.ts         # TypeScript type definitions
├── data/                    # Sample data files
├── public/fonts/            # Basel Grotesk & Riegraf fonts
└── styles/
    ├── font.css             # Font-face declarations
    └── typography.css       # Typography utilities
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

### Build for Production

```bash
npm run build
npm start
```

## Usage

### 1. Configure Your Auction

Set up your launchpad parameters:
- **Token Details**: Symbol, name, and total supply
- **Auction Percentage**: Portion of total supply to be auctioned (e.g., 10%)
- **Floor FDV**: Minimum fully diluted valuation in USD
- **Start Block**: Ethereum block number to begin the auction
- **Auction Steps**: Define the token release schedule with MPS (milli-bips per block) rates

### 2. Visualize the Release Schedule

View real-time visualizations including:
- **Auction Supply**: Total tokens being sold
- **Estimated Funds Raised**: Projected revenue based on sample bidding behavior
- **Release Schedule Chart**: Cumulative token release over time
- **Clearing Price Chart**: Price evolution throughout the auction

### 3. Export Parameters

Generate deployment-ready code in two formats:
- **JSON**: For API integrations and configuration files
- **Solidity**: Direct copy-paste into smart contracts

Advanced parameters include:
- Currency selection (ETH/USDC)
- Token and funds recipients
- Floor price (automatically calculated in Q96 format)
- Tick spacing (auto-set to 1% of floor price)
- Validation hooks
- Required currency raised threshold

## Key Concepts

### MPS (Milli-bips)
- Release rate unit: 1 MPS = 0.0001% of total supply
- Total denominator: 10,000,000 MPS = 100% of supply
- Each auction step specifies: `mpsPerBlock` × `numBlocks`
- Sum of all steps must equal 10,000,000 MPS

### Floor Price Calculation
- **USDC**: `(floorFdv / totalSupply) × 2^96`
- **ETH**: `(floorFdv / $3000 / totalSupply) × 2^96`
- Rounded down to be evenly divisible by 100
- Q96 format for Uniswap v4 compatibility

### Auction Supply
- Only the specified percentage of total supply is released in the auction
- Floor FDV and clearing prices are based on total supply market cap
- Funds raised = clearing price × tokens released

## Design System

This project uses Uniswap's design system with:

### Typography Classes
- Headings: `.heading-1`, `.heading-2`, `.heading-3`, `.heading-4`
- Body: `.body-1`, `.body-2`, `.body-3`
- Monospace: `.mono-3`

### Color Tokens
- Surfaces: `light-surface-1/2/3`, `dark-surface-1/2/3`
- Accents: `light-accent-1/2/3`, `dark-accent-1/2/3`
- Neutrals: `light-neutral-1/2/3`, `dark-neutral-1/2/3`
- Status: `light-status-success/warning/critical`, `dark-status-success/warning/critical`

### Responsive Breakpoints
- `sm`: 768px (Tablet)
- `md`: 1280px (Desktop)
- `lg`: 1441px (XL Desktop)

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Technologies

- **Framework**: Next.js 16 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS 3.4
- **Charts**: Recharts
- **Forms**: React Hook Form + Zod
- **State**: React Context + useReducer
- **Blockchain**: viem (Ethereum interactions)

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile Safari (iOS 14+)

## License

MIT

## Contributing

This is a Uniswap project. For contributions, please open an issue or pull request on GitHub.
