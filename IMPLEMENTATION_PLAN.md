# Implementation Plan: Interactive Liquidity Launchpad Visualization

## Executive Summary

Transform the existing Next.js documentation site into an interactive liquidity launchpad visualization tool. Replace "Deploy" and "Simulate" sections with "Configure" and "Visualize" sections, enabling users to input launchpad parameters and see real-time graphical representations of token release schedules.

**Estimated Duration:** 48-68 hours (6-8.5 working days)

## Current State

- Next.js 16 with App Router, TypeScript, Tailwind CSS 3.4.17
- Uniswap design system fully implemented
- Three sections: IntroSection, DeploySection (empty), SimulateSection (empty)
- Dependencies: viem, wagmi, @tanstack/react-query installed

## Technical Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| **Charting Library** | Recharts | Native React, TypeScript support, customizable, responsive |
| **Form Management** | React Hook Form + Zod | Type-safe validation, minimal re-renders, excellent performance |
| **State Management** | React Context + useReducer | Built-in, sufficient for two sections, type-safe |
| **Number Handling** | BigInt with viem utilities | Handles large token amounts safely, matches viem approach |

## Implementation Phases

### Phase 1: Setup & Dependencies (2-4 hours)

**Install Dependencies:**
```bash
npm install recharts react-hook-form zod @hookform/resolvers
```

**Create Type Definitions:**
```typescript
// types/launchpad.ts
interface LaunchpadParameters {
  tokenSymbol: string;
  tokenName: string;
  totalSupply: bigint;
  startBlock: bigint;
  auctionSteps: AuctionStep[];
}

interface AuctionStep {
  mpsPerBlock: number;  // Milli-bips per second
  numBlocks: number;
}

interface ReleaseSchedulePoint {
  blockNumber: bigint;
  cumulativeReleased: bigint;
  incrementalRelease: bigint;
  percentageReleased: number;
}
```

**Files:**
- Create `/types/launchpad.ts`
- Modify `/package.json`

---

### Phase 2: Core Calculation Engine (6-8 hours)

**Implement Supply Release Calculator:**
```typescript
// lib/launchpad/calculator.ts

export function calculateTotalReleased(
  blockNumber: bigint,
  params: LaunchpadParameters
): bigint {
  // Calculate total released tokens at given block
  // Based on MPS and block progression
}

export function generateReleaseSchedule(
  params: LaunchpadParameters
): ReleaseSchedulePoint[] {
  // Generate complete release schedule array for graphing
  // Returns stepwise linear monotonically increasing data
}

export function getRemainingSupply(
  currentBlock: bigint,
  params: LaunchpadParameters
): bigint {
  // Calculate remaining unreleased supply
}

export function getNextReleaseBlock(
  currentBlock: bigint,
  params: LaunchpadParameters
): bigint {
  // Find next block with token release
}
```

**Key Logic:**
- MPS (milli-bips per second) represents release rate
- 1,000,000 MPS = 100% of supply
- Each step has: rate (MPS per block) and duration (blocks)
- Supply release is cumulative and monotonically increasing

**Files:**
- Create `/lib/launchpad/calculator.ts`
- Create `/lib/launchpad/__tests__/calculator.test.ts`

**Tests:**
- Single-step schedule
- Multi-step schedule
- Edge cases (before start, after end)
- Large numbers (1B tokens)

---

### Phase 3: State Management (4-6 hours)

**Launchpad Context:**
```typescript
// contexts/LaunchpadContext.tsx

type LaunchpadState = {
  parameters: LaunchpadParameters | null;
  currentBlock: bigint;
};

type LaunchpadAction =
  | { type: 'SET_PARAMETERS'; payload: LaunchpadParameters }
  | { type: 'SET_CURRENT_BLOCK'; payload: bigint }
  | { type: 'RESET' };

export function LaunchpadProvider({ children }) {
  const [state, dispatch] = useReducer(launchpadReducer, initialState);
  return (
    <LaunchpadContext.Provider value={{ state, dispatch }}>
      {children}
    </LaunchpadContext.Provider>
  );
}

export function useLaunchpad() {
  const context = useContext(LaunchpadContext);
  if (!context) throw new Error('useLaunchpad must be used within LaunchpadProvider');
  return context;
}
```

**Integration:**
- Wrap page content in `LaunchpadProvider`
- Ensure client component boundary

**Files:**
- Create `/contexts/LaunchpadContext.tsx`
- Modify `/app/page.tsx`

---

### Phase 4: Configure Section (8-12 hours)

**Form UI Components:**
```typescript
// components/ui/Input.tsx
// components/ui/Label.tsx
// components/ui/FormError.tsx
// components/ui/FormField.tsx
```

**Auction Steps Builder:**
```typescript
// components/configure/AuctionStepsBuilder.tsx
// Dynamic add/remove steps
// MPS and block count inputs
// Real-time percentage calculation
// Validate total = 100%
```

**Main Configuration Form:**
```typescript
// components/sections/ConfigureSection.tsx

export function ConfigureSection() {
  const { dispatch } = useLaunchpad();
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(launchpadSchema)
  });

  const onSubmit = (data) => {
    dispatch({ type: 'SET_PARAMETERS', payload: data });
  };

  return (
    <section id="configure">
      <form onSubmit={handleSubmit(onSubmit)}>
        {/* Token symbol/name */}
        {/* Total supply */}
        {/* Starting block */}
        {/* AuctionStepsBuilder */}
        <Button type="submit">Update Visualization</Button>
      </form>
    </section>
  );
}
```

**Validation Schema:**
```typescript
// lib/validation/launchpad-schema.ts

export const launchpadSchema = z.object({
  tokenSymbol: z.string().min(1).max(10),
  tokenName: z.string().min(1).max(50),
  totalSupply: z.string().transform(val => BigInt(val)),
  startBlock: z.string().transform(val => BigInt(val)),
  auctionSteps: z.array(z.object({
    mpsPerBlock: z.number().positive(),
    numBlocks: z.number().int().positive()
  })).refine(steps => {
    // Validate total MPS sums to 1,000,000 (100%)
  })
});
```

**Files:**
- Create `/components/ui/Input.tsx`
- Create `/components/ui/Label.tsx`
- Create `/components/ui/FormError.tsx`
- Create `/components/ui/FormField.tsx`
- Create `/components/configure/AuctionStepsBuilder.tsx`
- Create `/components/sections/ConfigureSection.tsx`
- Create `/lib/validation/launchpad-schema.ts`

---

### Phase 5: Visualize Section (10-14 hours)

**Chart Configuration:**
```typescript
// lib/chart/config.ts

export const chartTheme = {
  colors: {
    primary: 'var(--light-accent-1)',
    grid: 'var(--light-surface-3)',
    text: 'var(--light-neutral-2)',
  },
  responsive: {
    mobile: { height: 300 },
    tablet: { height: 400 },
    desktop: { height: 500 },
  }
};
```

**Supply Release Chart:**
```typescript
// components/visualize/SupplyReleaseChart.tsx

export function SupplyReleaseChart({ data }: { data: ReleaseSchedulePoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={400}>
      <LineChart data={data}>
        <XAxis
          dataKey="blockNumber"
          label="Block Number"
          tickFormatter={formatBlockNumber}
        />
        <YAxis
          dataKey="cumulativeReleased"
          label="Tokens Released"
          tickFormatter={formatTokenAmount}
        />
        <Tooltip content={<CustomTooltip />} />
        <Line
          type="stepAfter"
          dataKey="cumulativeReleased"
          stroke="var(--light-accent-1)"
          strokeWidth={2}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
```

**Metrics Dashboard:**
```typescript
// components/visualize/MetricsDashboard.tsx

export function MetricsDashboard({
  totalSupply,
  totalReleased,
  remaining,
  percentReleased
}) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <MetricCard label="Total Supply" value={formatNumber(totalSupply)} />
      <MetricCard label="Released" value={formatNumber(totalReleased)} />
      <MetricCard label="Remaining" value={formatNumber(remaining)} />
      <MetricCard label="Progress" value={`${percentReleased}%`} />
    </div>
  );
}
```

**Block Scrubber:**
```typescript
// components/visualize/BlockScrubber.tsx

export function BlockScrubber({
  minBlock,
  maxBlock,
  currentBlock,
  onChange
}) {
  return (
    <div className="space-y-2">
      <Label>Current Block: {currentBlock}</Label>
      <input
        type="range"
        min={minBlock}
        max={maxBlock}
        value={currentBlock}
        onChange={(e) => onChange(BigInt(e.target.value))}
        className="w-full"
      />
    </div>
  );
}
```

**Main Visualize Section:**
```typescript
// components/sections/VisualizeSection.tsx

export function VisualizeSection() {
  const { state, dispatch } = useLaunchpad();

  if (!state.parameters) {
    return <EmptyState message="Configure parameters to see visualization" />;
  }

  const scheduleData = generateReleaseSchedule(state.parameters);
  const totalReleased = calculateTotalReleased(state.currentBlock, state.parameters);
  const remaining = getRemainingSupply(state.currentBlock, state.parameters);

  return (
    <section id="visualize" className="py-16">
      <h2>Visualize</h2>
      <MetricsDashboard
        totalSupply={state.parameters.totalSupply}
        totalReleased={totalReleased}
        remaining={remaining}
        percentReleased={/* calculate */}
      />
      <SupplyReleaseChart data={scheduleData} />
      <BlockScrubber
        minBlock={state.parameters.startBlock}
        maxBlock={/* calculate end block */}
        currentBlock={state.currentBlock}
        onChange={(block) => dispatch({ type: 'SET_CURRENT_BLOCK', payload: block })}
      />
    </section>
  );
}
```

**Files:**
- Create `/lib/chart/config.ts`
- Create `/components/visualize/SupplyReleaseChart.tsx`
- Create `/components/visualize/MetricsDashboard.tsx`
- Create `/components/visualize/BlockScrubber.tsx`
- Create `/components/sections/VisualizeSection.tsx`

---

### Phase 6: Page Integration (4-6 hours)

**Remove Old Sections:**
```typescript
// app/page.tsx
// Remove imports and components:
// - DeploySection
// - SimulateSection
```

**Add New Sections:**
```typescript
// app/page.tsx

import { ConfigureSection } from "@/components/sections/ConfigureSection";
import { VisualizeSection } from "@/components/sections/VisualizeSection";
import { LaunchpadProvider } from "@/contexts/LaunchpadContext";

const sectionIds = ["intro", "configure", "visualize"];

export default function Home() {
  const activeSection = useScrollSpy(sectionIds);

  return (
    <LaunchpadProvider>
      <div className="min-h-screen flex justify-center px-6 sm:px-10">
        <div className="flex w-full site-max-width gap-12">
          <Sidebar activeSection={activeSection} />
          <MainContent>
            <IntroSection />
            <Divider />
            <ConfigureSection />
            <Divider />
            <VisualizeSection />
          </MainContent>
        </div>
      </div>
    </LaunchpadProvider>
  );
}
```

**Update Sidebar:**
```typescript
// components/layout/Sidebar.tsx

const navItems: NavItem[] = [
  { id: "intro", label: "Intro" },
  { id: "configure", label: "Configure" },
  { id: "visualize", label: "Visualize" },
];
```

**Files:**
- Modify `/app/page.tsx`
- Modify `/components/layout/Sidebar.tsx`
- Delete `/components/sections/DeploySection.tsx`
- Delete `/components/sections/SimulateSection.tsx`

---

### Phase 7: Polish & UX (6-8 hours)

**Loading & Empty States:**
- Add loading spinner for calculations
- Design empty state for Visualize section
- Add helpful instructions
- Add example configuration button

**Responsive Design:**
- Test on mobile (375px)
- Test on tablet (768px)
- Test on desktop (1280px, 1440px)
- Ensure form usable on mobile
- Ensure chart readable on small screens

**Accessibility:**
- Run Lighthouse audit
- Test keyboard navigation
- Test screen reader
- Verify ARIA labels
- Check color contrast (WCAG AA)

**Performance:**
- Memoize calculations
- Use React.memo for chart
- Optimize re-renders
- Check bundle size

---

### Phase 8: Testing & Documentation (8-10 hours)

**Integration Testing:**
- Test Configure → Visualize flow
- Test parameter changes update chart
- Test form validation
- Test theme switching
- Test mobile experience

**Documentation:**
- Update README with features
- Add usage instructions
- Document calculation logic
- Add screenshots

**Example Configurations:**
```typescript
// lib/examples/launchpad-configs.ts

export const exampleConfigs = {
  documentation: {
    name: "Documentation Example",
    description: "10% over 50 blocks, 49% over 100 blocks, 41% over 150 blocks",
    config: { /* ... */ }
  },
  linear: {
    name: "Linear Release",
    description: "Constant rate over 1000 blocks",
    config: { /* ... */ }
  },
  frontload: {
    name: "Aggressive Front-load",
    description: "70% in first 100 blocks, 30% over next 900",
    config: { /* ... */ }
  }
};
```

**Files:**
- Create `/lib/examples/launchpad-configs.ts`
- Modify `/README.md`

---

## Risk Assessment

### High Risk

1. **Chart Performance with Large Datasets**
   - **Risk:** Recharts may lag with 10,000+ data points
   - **Mitigation:** Implement data sampling for long schedules
   - **Contingency:** Switch to visx if needed

2. **BigInt Browser Compatibility**
   - **Risk:** Older browsers may not support BigInt
   - **Mitigation:** Use viem utilities with polyfills
   - **Contingency:** Add explicit polyfill or fallback

### Medium Risk

3. **Form Complexity on Mobile**
   - **Risk:** Auction steps builder difficult on small screens
   - **Mitigation:** Mobile-first design with touch targets
   - **Contingency:** Simplify interface or add wizard mode

4. **Real-time Calculation Performance**
   - **Risk:** Calculations may cause lag
   - **Mitigation:** Debounce inputs, memoize calculations
   - **Contingency:** Add loading states

---

## File Structure

```
cca-playground/
├── types/
│   └── launchpad.ts
├── contexts/
│   └── LaunchpadContext.tsx
├── lib/
│   ├── launchpad/
│   │   ├── calculator.ts
│   │   └── __tests__/
│   │       └── calculator.test.ts
│   ├── validation/
│   │   └── launchpad-schema.ts
│   ├── chart/
│   │   └── config.ts
│   └── examples/
│       └── launchpad-configs.ts
├── components/
│   ├── ui/
│   │   ├── Input.tsx
│   │   ├── Label.tsx
│   │   ├── FormError.tsx
│   │   └── FormField.tsx
│   ├── configure/
│   │   └── AuctionStepsBuilder.tsx
│   ├── visualize/
│   │   ├── SupplyReleaseChart.tsx
│   │   ├── MetricsDashboard.tsx
│   │   └── BlockScrubber.tsx
│   └── sections/
│       ├── ConfigureSection.tsx
│       └── VisualizeSection.tsx
```

---

## Success Criteria

1. ✅ Users can input all launchpad parameters via Configure section
2. ✅ Chart displays stepwise linear release schedule accurately
3. ✅ Metrics update in real-time as parameters change
4. ✅ Responsive on mobile, tablet, and desktop
5. ✅ Maintains Uniswap design system consistency
6. ✅ Type-safe throughout with zero TypeScript errors
7. ✅ WCAG AA accessibility compliance
8. ✅ Lighthouse scores: Performance > 90, Accessibility > 95
9. ✅ No console errors or warnings
10. ✅ Calculations match CCA contract behavior

---

## Timeline

| Phase | Duration | Dependencies |
|-------|----------|--------------|
| Phase 1: Setup | 2-4 hours | None |
| Phase 2: Calculator | 6-8 hours | Phase 1 |
| Phase 3: Context | 4-6 hours | Phase 1 |
| Phase 4: Configure | 8-12 hours | Phase 1, 3 |
| Phase 5: Visualize | 10-14 hours | Phase 1, 2 |
| Phase 6: Integration | 4-6 hours | Phase 4, 5 |
| Phase 7: Polish | 6-8 hours | Phase 6 |
| Phase 8: Testing | 8-10 hours | Phase 6, 7 |

**Total:** 48-68 hours (6-8.5 working days)

---

## Next Steps

1. Review this plan
2. Approve technical decisions
3. Begin Phase 1: Install dependencies and create types
4. Proceed sequentially through phases
5. Test thoroughly between phases
