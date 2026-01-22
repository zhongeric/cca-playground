import { LaunchpadMetrics } from "@/types/launchpad";
import { Card } from "@/components/ui/Card";
import { formatNumber, formatBlockNumber } from "@/lib/chart/config";
import {
  getBlockApproximateTime,
  formatBlockTime,
} from "@/lib/ethereum/block-time";

interface MetricsDashboardProps {
  metrics: LaunchpadMetrics;
  ethereumCurrentBlock: bigint | null;
  auctionPercentage: number;
}

interface MetricCardProps {
  label: string;
  value: string;
  subValue?: string;
}

function MetricCard({ label, value, subValue }: MetricCardProps) {
  return (
    <Card className="p-4">
      <div className="space-y-2">
        <p className="body-3 text-light-neutral-2 dark:text-dark-neutral-2">
          {label}
        </p>
        <p className="heading-4 text-light-neutral-1 dark:text-dark-neutral-1">
          {value}
        </p>
        {subValue && (
          <p className="mono-3 text-light-neutral-2 dark:text-dark-neutral-2">
            {subValue}
          </p>
        )}
      </div>
    </Card>
  );
}

/**
 * Metrics Dashboard - displays key statistics about the token release.
 */
export function MetricsDashboard({
  metrics,
  ethereumCurrentBlock,
  auctionPercentage,
}: MetricsDashboardProps) {
  // Calculate auction supply from total supply * auction percentage
  const auctionSupply =
    (metrics.totalSupply * BigInt(Math.floor(auctionPercentage * 100))) /
    BigInt(10000);

  // Calculate start and end datetimes
  const startTime = ethereumCurrentBlock
    ? getBlockApproximateTime(metrics.currentBlock, ethereumCurrentBlock)
    : null;
  const endTime = ethereumCurrentBlock
    ? getBlockApproximateTime(metrics.endBlock, ethereumCurrentBlock)
    : null;

  // Format estimated funds raised
  const formatFunds = (funds: number) => {
    if (funds >= 1e9) {
      return `$${(funds / 1e9).toFixed(2)}B`;
    } else if (funds >= 1e6) {
      return `$${(funds / 1e6).toFixed(2)}M`;
    } else if (funds >= 1e3) {
      return `$${(funds / 1e3).toFixed(2)}K`;
    } else {
      return `$${funds.toFixed(2)}`;
    }
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <MetricCard label="Auction Supply" value={formatNumber(auctionSupply)} />
      <MetricCard
        label="Est. Funds Raised"
        value={
          metrics.estimatedFundsRaised !== undefined
            ? formatFunds(metrics.estimatedFundsRaised)
            : "—"
        }
      />
      <MetricCard
        label="Start"
        value={startTime ? formatBlockTime(startTime) : "—"}
        subValue={`Block ${formatBlockNumber(metrics.currentBlock)}`}
      />
      <MetricCard
        label="End"
        value={endTime ? formatBlockTime(endTime) : "—"}
        subValue={`Block ${formatBlockNumber(metrics.endBlock)}`}
      />
    </div>
  );
}
