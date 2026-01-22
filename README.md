# Continuous Clearing Auctions Playground

An interactive documentation site for Uniswap's Continuous Clearing Auctions protocol. Built with Next.js, TypeScript, and the Uniswap design system.

## Features

- 🎨 **Uniswap Design System**: Full implementation of Basel Grotesk and Riegraf fonts with complete typography system
- 🌓 **Dark/Light Mode**: Theme toggle with system preference detection
- 📱 **Responsive Design**: Mobile-first approach with hamburger menu on mobile
- 🔍 **Scroll Spy**: Active section highlighting in sidebar navigation
- ✨ **Smooth Animations**: Hover effects, transitions, and smooth scrolling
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
│   ├── sections/            # Content sections
│   │   ├── IntroSection.tsx
│   │   ├── HowItWorksSection.tsx
│   │   ├── ExamplesSection.tsx
│   │   ├── TechnicalSection.tsx
│   │   └── FAQSection.tsx
│   └── ui/                  # Reusable UI components
│       ├── Button.tsx
│       ├── Card.tsx
│       └── Divider.tsx
├── hooks/
│   └── useScrollSpy.ts      # Scroll position tracking
├── lib/
│   └── utils.ts             # Utility functions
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

## Design System

This project uses Uniswap's design system with:

### Typography Classes
- Headings: `.heading-1`, `.heading-2`, `.heading-3`, `.heading-4`
- Body: `.body-1`, `.body-2`, `.body-3`, `.body-4`
- Subheadings: `.subheading-1`, `.subheading-2`
- Buttons: `.button-label-1`, `.button-label-2`, `.button-label-3`, `.button-label-4`
- Monospace: `.mono-body-5`

### Color Tokens
- Surfaces: `light-surface-1/2/3`, `dark-surface-1/2/3`
- Accents: `light-accent-1/2/3`, `dark-accent-1/2/3`
- Neutrals: `light-neutral-1/2/3`, `dark-neutral-1/2/3`
- Status: `light-status-success/warning/critical`, `dark-status-success/warning/critical`

### Spacing
- Padding: `padding-small`, `padding-medium`, `padding-large`, `padding-x-large`
- Gaps: `gap-small`, `gap-medium`, `gap-large`
- Margins: `margin-mobile`, `margin-web`

### Responsive Breakpoints
- `sm`: 768px (Tablet)
- `md`: 1280px (Desktop)
- `lg`: 1441px (XL Desktop)

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript type checking

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile Safari (iOS 14+)

## License

MIT

## Contributing

This is a Uniswap project. Please follow the contribution guidelines in the main Uniswap repository.
