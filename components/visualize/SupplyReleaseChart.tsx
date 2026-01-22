"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  TooltipProps,
  ReferenceDot,
} from "recharts";
import { ReleaseSchedulePoint } from "@/types/launchpad";
import {
  formatNumber,
  formatBlockNumber,
  chartColors,
} from "@/lib/chart/config";
import {
  getBlockApproximateTime,
  formatBlockTime,
} from "@/lib/ethereum/block-time";

interface SupplyReleaseChartProps {
  data: ReleaseSchedulePoint[];
  currentBlock?: bigint;
  startBlock: bigint;
  ethereumCurrentBlock: bigint | null;
  auctionSteps: Array<{ mpsPerBlock: number; numBlocks: number }>;
  overlayData?: Array<{ blockNumber: number; pctAboveBaseline: number }>;
  showOverlay?: boolean;
  floorFdv: number;
}

/**
 * Custom tooltip component for the chart.
 */
function CustomTooltip({ active, payload }: any) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const data = payload[0].payload;

  return (
    <div className="bg-light-surface-1 dark:bg-dark-surface-1 border border-light-surface-3 dark:border-dark-surface-3 rounded-medium p-3 shadow-lg max-w-xs whitespace-normal break-words">
      <div className="space-y-2">
        <div>
          <p className="body-3 text-light-neutral-2 dark:text-dark-neutral-2">
            Block Number
          </p>
          <p className="button-label-2 text-light-neutral-1 dark:text-dark-neutral-1">
            {formatBlockNumber(data.originalBlockNumber || data.blockNumber)}
          </p>
        </div>
        <div>
          <p className="body-3 text-light-neutral-2 dark:text-dark-neutral-2">
            Tokens Released
          </p>
          <p className="button-label-2 text-light-neutral-1 dark:text-dark-neutral-1">
            {formatNumber(
              data.originalCumulativeReleased || data.cumulativeReleased,
            )}
          </p>
        </div>
        <div>
          <p className="body-3 text-light-neutral-2 dark:text-dark-neutral-2">
            Percentage
          </p>
          <p className="button-label-2 text-light-neutral-1 dark:text-dark-neutral-1">
            {data.percentageReleased.toFixed(2)}%
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * Supply Release Chart - displays stepwise linear token release schedule.
 */
export function SupplyReleaseChart({
  data,
  currentBlock,
  startBlock,
  ethereumCurrentBlock,
  auctionSteps,
  overlayData = [],
  showOverlay = false,
  floorFdv,
}: SupplyReleaseChartProps) {
  // Convert BigInt to number for Recharts
  const chartData = data.map((point) => {
    const blockNum = Number(point.blockNumber);
    // Find matching overlay data point
    const overlayPoint = overlayData.find((d) => d.blockNumber === blockNum);

    // Calculate clearing price as floor * (1 + pct_above_baseline / 100)
    const clearingPrice = overlayPoint
      ? floorFdv * (1 + overlayPoint.pctAboveBaseline / 100)
      : undefined;

    return {
      blockNumber: blockNum,
      cumulativeReleased: Number(point.cumulativeReleased),
      percentageReleased: point.percentageReleased,
      clearingPrice,
      // Keep originals for tooltip
      originalBlockNumber: point.blockNumber,
      originalCumulativeReleased: point.cumulativeReleased,
    };
  });

  // Calculate step boundaries for markers
  const stepMarkers: Array<{
    blockNumber: number;
    percentage: number;
    datetime: string;
  }> = [];

  if (ethereumCurrentBlock) {
    let cumulativeBlocks = Number(startBlock);
    let cumulativePercentage = 0;
    const MPS_DENOMINATOR = 10_000_000;

    auctionSteps.forEach((step) => {
      cumulativeBlocks += step.numBlocks;
      cumulativePercentage +=
        ((step.mpsPerBlock * step.numBlocks) / MPS_DENOMINATOR) * 100;

      const approxTime = getBlockApproximateTime(
        BigInt(cumulativeBlocks),
        ethereumCurrentBlock,
      );

      stepMarkers.push({
        blockNumber: cumulativeBlocks,
        percentage: cumulativePercentage,
        datetime: formatBlockTime(approxTime),
      });
    });
  }

  // Format x-axis with datetime (hours for ~2 day timeframes)
  const formatXAxis = (blockNum: number) => {
    if (!ethereumCurrentBlock) return formatBlockNumber(blockNum);
    const approxTime = getBlockApproximateTime(
      BigInt(blockNum),
      ethereumCurrentBlock,
    );
    // Show month/day and hour (e.g., "Jan 22 3pm")
    return approxTime
      .toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "numeric",
        hour12: true,
      })
      .replace(" at ", " ");
  };

  return (
    <div className="w-full">
      <ResponsiveContainer width="100%" height={400}>
        <LineChart
          data={chartData}
          margin={{ top: 8, right: 28, left: 40, bottom: 36 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="currentColor"
            className="text-light-surface-3 dark:text-dark-surface-3"
            opacity={0.5}
          />
          <XAxis
            dataKey="blockNumber"
            tickFormatter={formatXAxis}
            stroke="currentColor"
            className="text-light-neutral-2 dark:text-dark-neutral-2 mono-2"
            tickMargin={16}
            label={{
              value: "Date",
              position: "bottom",
              offset: 16,
              className: "fill-light-neutral-2 dark:fill-dark-neutral-2",
            }}
          />
          <YAxis
            yAxisId="left"
            dataKey="cumulativeReleased"
            tickFormatter={(value) => formatNumber(value)}
            stroke="currentColor"
            className="text-light-neutral-2 dark:text-dark-neutral-2 mono-2"
            tickMargin={10}
            label={{
              value: "Tokens Released",
              angle: -90,
              position: "left",
              offset: 12,
              className: "fill-light-neutral-2 dark:fill-dark-neutral-2",
            }}
          />
          {showOverlay && (
            <YAxis
              yAxisId="right"
              orientation="right"
              domain={[0, "auto"]}
              tickFormatter={(value) => `$${(value / 1_000_000).toFixed(1)}M`}
              stroke="currentColor"
              className="text-light-neutral-2 dark:text-dark-neutral-2 mono-2"
              tickMargin={10}
              label={{
                value: "Clearing Price",
                angle: 90,
                position: "right",
                offset: 12,
                className: "fill-light-neutral-2 dark:fill-dark-neutral-2",
              }}
            />
          )}
          <Tooltip content={<CustomTooltip />} />
          <Line
            yAxisId="left"
            type="stepAfter"
            dataKey="cumulativeReleased"
            stroke={chartColors.primary}
            strokeWidth={3}
            dot={false}
            activeDot={{ r: 6, fill: chartColors.primary }}
          />
          {showOverlay && (
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="clearingPrice"
              stroke="#10B981"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: "#10B981" }}
            />
          )}
          {/* Step markers */}
          {stepMarkers.map((marker, index) => {
            const dataPoint = chartData.find(
              (d) => d.blockNumber === marker.blockNumber,
            );
            if (!dataPoint) return null;

            return (
              <ReferenceDot
                key={index}
                yAxisId="left"
                x={marker.blockNumber}
                y={dataPoint.cumulativeReleased}
                r={6}
                fill={chartColors.primary}
                stroke="#FFFFFF"
                strokeWidth={2}
                label={{
                  value: `${marker.percentage.toFixed(1)}%`,
                  position: "top",
                  fill: "currentColor",
                  className: "text-light-neutral-1 dark:text-dark-neutral-1",
                  fontSize: 12,
                  fontWeight: 600,
                }}
              />
            );
          })}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
