"use client";

import { Label } from "@/components/ui/Label";
import { formatBlockNumber } from "@/lib/chart/config";
import {
  getBlockApproximateTime,
  formatBlockTime,
} from "@/lib/ethereum/block-time";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";

interface BlockScrubberProps {
  minBlock: bigint;
  maxBlock: bigint;
  currentBlock: bigint;
  onChange: (block: bigint) => void;
  startBlock: bigint;
  ethereumCurrentBlock: bigint | null;
}

/**
 * Block Scrubber - interactive slider to navigate through the release schedule.
 */
export function BlockScrubber({
  minBlock,
  maxBlock,
  currentBlock,
  onChange,
  startBlock,
  ethereumCurrentBlock,
}: BlockScrubberProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newBlock = BigInt(e.target.value);
    onChange(newBlock);
  };

  const progress =
    maxBlock > minBlock
      ? Number(((currentBlock - minBlock) * 100n) / (maxBlock - minBlock))
      : 0;

  // Calculate approximate datetime for current scrubber position
  const currentBlockTime = ethereumCurrentBlock
    ? getBlockApproximateTime(currentBlock, ethereumCurrentBlock)
    : null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label className="mb-0">Block Explorer</Label>
        <div className="text-right">
          <div className="mono-2 text-light-neutral-1 dark:text-dark-neutral-1">
            {formatBlockNumber(currentBlock)}
          </div>
          {currentBlockTime && (
            <div className="body-3 text-light-neutral-2 dark:text-dark-neutral-2">
              {formatBlockTime(currentBlockTime)}
            </div>
          )}
        </div>
      </div>

      <div className="relative">
        {/* Progress background */}
        <div className="absolute inset-0 h-2 top-1/2 -translate-y-1/2 bg-light-surface-3 dark:bg-dark-surface-3 rounded-full overflow-hidden">
          <div
            className="h-full bg-light-accent-1 dark:bg-dark-accent-1 transition-all duration-200"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Range input */}
        <input
          type="range"
          min={minBlock.toString()}
          max={maxBlock.toString()}
          value={currentBlock.toString()}
          onChange={handleChange}
          className={cn(
            "relative w-full h-2 appearance-none bg-transparent cursor-pointer",
            // Thumb styling
            "[&::-webkit-slider-thumb]:appearance-none",
            "[&::-webkit-slider-thumb]:w-5",
            "[&::-webkit-slider-thumb]:h-5",
            "[&::-webkit-slider-thumb]:rounded-full",
            "[&::-webkit-slider-thumb]:bg-light-accent-1",
            "[&::-webkit-slider-thumb]:dark:bg-dark-accent-1",
            "[&::-webkit-slider-thumb]:shadow-md",
            "[&::-webkit-slider-thumb]:cursor-pointer",
            "[&::-webkit-slider-thumb]:hover:scale-110",
            "[&::-webkit-slider-thumb]:transition-transform",
            // Firefox thumb
            "[&::-moz-range-thumb]:w-5",
            "[&::-moz-range-thumb]:h-5",
            "[&::-moz-range-thumb]:rounded-full",
            "[&::-moz-range-thumb]:bg-light-accent-1",
            "[&::-moz-range-thumb]:dark:bg-dark-accent-1",
            "[&::-moz-range-thumb]:border-0",
            "[&::-moz-range-thumb]:shadow-md",
            "[&::-moz-range-thumb]:cursor-pointer",
            "[&::-moz-range-thumb]:hover:scale-110",
            "[&::-moz-range-thumb]:transition-transform",
          )}
        />
      </div>

      {/* Range labels */}
      <div className="flex items-center justify-between body-3 text-light-neutral-2 dark:text-dark-neutral-2">
        <span>Block {formatBlockNumber(minBlock)}</span>
        <span>Block {formatBlockNumber(maxBlock)}</span>
      </div>
    </div>
  );
}
