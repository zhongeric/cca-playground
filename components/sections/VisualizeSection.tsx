"use client";

import { useMemo, useState, useEffect } from "react";
import { Info } from "react-feather";
import { useLaunchpad } from "@/contexts/LaunchpadContext";
import { SupplyReleaseChart } from "@/components/visualize/SupplyReleaseChart";
import { MetricsDashboard } from "@/components/visualize/MetricsDashboard";
import {
  generateReleaseSchedule,
  calculateMetrics,
  calculateEndBlock,
  calculateEstimatedFundsRaised,
} from "@/lib/launchpad/calculator";
import { Card } from "@/components/ui/Card";
import { mapAztecDataToBlocks } from "@/lib/data/aztec-data";

/**
 * Empty state component shown when no parameters are configured.
 */
function EmptyState() {
  return (
    <Card className="p-12 text-center">
      <div className="space-y-4 max-w-md mx-auto">
        <div className="text-6xl">📊</div>
        <h3 className="heading-3 text-light-neutral-1 dark:text-dark-neutral-1">
          No Configuration Yet
        </h3>
        <p className="body-2 text-light-neutral-2 dark:text-dark-neutral-2">
          Configure your launchpad parameters in the section above to see the
          token release visualization.
        </p>
      </div>
    </Card>
  );
}

/**
 * Visualize Section - displays the token release schedule and metrics.
 */
export function VisualizeSection() {
  const { state, dispatch } = useLaunchpad();
  const [showOverlay, setShowOverlay] = useState(false);
  const [overlayData, setOverlayData] = useState<
    Array<{ blockNumber: number; pctAboveBaseline: number }>
  >([]);

  // Generate release schedule data
  const scheduleData = useMemo(() => {
    if (!state.parameters) return [];
    return generateReleaseSchedule(state.parameters);
  }, [state.parameters]);

  // Calculate current metrics
  const metrics = useMemo(() => {
    if (!state.parameters) return null;
    const baseMetrics = calculateMetrics(state.currentBlock, state.parameters);

    // Add estimated funds raised if overlay is shown
    if (showOverlay && overlayData.length > 0) {
      const estimatedFunds = calculateEstimatedFundsRaised(
        state.parameters,
        overlayData,
      );
      return {
        ...baseMetrics,
        estimatedFundsRaised: estimatedFunds,
      };
    }

    return baseMetrics;
  }, [state.currentBlock, state.parameters, showOverlay, overlayData]);

  // Calculate end block for scrubber
  const endBlock = useMemo(() => {
    if (!state.parameters) return 0n;
    return calculateEndBlock(state.parameters);
  }, [state.parameters]);

  // Load Aztec overlay data when checkbox is checked
  useEffect(() => {
    if (showOverlay && state.parameters) {
      const data = mapAztecDataToBlocks(state.parameters.startBlock, endBlock);
      setOverlayData(data);
    } else {
      setOverlayData([]);
    }
  }, [showOverlay, state.parameters, endBlock]);

  // Show empty state if no parameters configured
  if (!state.parameters || !metrics) {
    return (
      <section id="visualize" className="py-8">
        <div className="space-y-12">
          <div className="space-y-4">
            <h2 className="heading-2-mobile sm:heading-2 text-light-neutral-1 dark:text-dark-neutral-1">
              Visualize
            </h2>
            <p className="body-2 text-light-neutral-2 dark:text-dark-neutral-2">
              Interactive visualization of your token release schedule.
            </p>
          </div>
          <EmptyState />
        </div>
      </section>
    );
  }

  return (
    <section id="visualize" className="py-8">
      <div className="space-y-12">
        {/* Header */}
        <div className="space-y-4">
          <h2 className="heading-2-mobile sm:heading-2 text-light-neutral-1 dark:text-dark-neutral-1">
            Visualize
          </h2>
          <p className="body-2 text-light-neutral-2 dark:text-dark-neutral-2">
            Interactive visualization of the{" "}
            <span className="font-bold">{state.parameters.tokenSymbol}</span>{" "}
            token release schedule.
          </p>
        </div>

        {/* Metrics Dashboard */}
        <div>
          <h3 className="heading-4 text-light-neutral-1 dark:text-dark-neutral-1 mb-4">
            Key Metrics
          </h3>
          <MetricsDashboard
            metrics={metrics}
            ethereumCurrentBlock={state.ethereumCurrentBlock}
            auctionPercentage={state.parameters.auctionPercentage}
          />
        </div>

        {/* Supply Release Chart */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="heading-4 text-light-neutral-1 dark:text-dark-neutral-1">
              Release Schedule
            </h3>
            <label className="flex items-center gap-2 cursor-pointer group">
              <input
                type="checkbox"
                checked={showOverlay}
                onChange={(e) => setShowOverlay(e.target.checked)}
                className="w-4 h-4 rounded border-light-surface-3 dark:border-dark-surface-3 text-light-accent-1 dark:text-dark-accent-1 focus:ring-light-accent-1 dark:focus:ring-dark-accent-1 cursor-pointer"
              />
              <span className="body-3 text-light-neutral-2 dark:text-dark-neutral-2">
                Overlay example bidding behavior
              </span>
              <div className="relative">
                <Info
                  size={16}
                  className="text-light-neutral-2 dark:text-dark-neutral-2"
                />
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-10">
                  <div className="bg-light-surface-1 dark:bg-dark-surface-1 border border-light-surface-3 dark:border-dark-surface-3 rounded-medium p-3 shadow-lg w-72 max-w-sm whitespace-normal break-words">
                    <p className="body-3 text-light-neutral-1 dark:text-dark-neutral-1">
                      This uses sample data from the $AZTEC token sale. Data is
                      composed of the first day of public bidding to the end of
                      the auction. For visualization purposes only.
                    </p>
                  </div>
                </div>
              </div>
            </label>
          </div>
          <Card className="p-6">
            <SupplyReleaseChart
              data={scheduleData}
              currentBlock={state.currentBlock}
              startBlock={state.parameters.startBlock}
              ethereumCurrentBlock={state.ethereumCurrentBlock}
              auctionSteps={state.parameters.auctionSteps}
              overlayData={overlayData}
              showOverlay={showOverlay}
              floorFdv={state.parameters.floorFdv}
            />
          </Card>
        </div>
      </div>
    </section>
  );
}
