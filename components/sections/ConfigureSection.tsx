"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  launchpadSchema,
  LaunchpadFormValues,
} from "@/lib/validation/launchpad-schema";
import { useLaunchpad } from "@/contexts/LaunchpadContext";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { FormError } from "@/components/ui/FormError";
import { FormField } from "@/components/ui/FormField";
import { Button } from "@/components/ui/Button";
import { AuctionStepsBuilder } from "@/components/configure/AuctionStepsBuilder";
import { LaunchpadParameters } from "@/types/launchpad";
import { getCurrentBlockNumber } from "@/lib/ethereum/client";
import {
  getBlockApproximateTime,
  formatBlockTime,
} from "@/lib/ethereum/block-time";

export function ConfigureSection() {
  const { dispatch } = useLaunchpad();
  const [currentBlock, setCurrentBlock] = useState<bigint | null>(null);
  const [isLoadingBlock, setIsLoadingBlock] = useState(true);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<LaunchpadFormValues>({
    resolver: zodResolver(launchpadSchema),
    defaultValues: {
      tokenSymbol: "UNI",
      tokenName: "Uniswap",
      totalSupply: "1,000,000,000", // 1 billion tokens (18 decimals applied on submit)
      auctionPercentage: "10", // 10% default
      floorFdv: "10,000,000", // $10M default
      startBlock: "0",
      auctionSteps: [
        { mpsPerBlock: 400, numBlocks: 15000 }, // 60% over 15,000 blocks
        { mpsPerBlock: 4000000, numBlocks: 1 }, // 40% in final block
      ],
    },
  });

  const formatWithCommas = (value: string) =>
    value.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  const formatDecimalWithCommas = (value: string) => {
    const [integerPart, decimalPart] = value.split(".");
    const formattedInteger = formatWithCommas(integerPart);
    return decimalPart !== undefined
      ? `${formattedInteger}.${decimalPart}`
      : formattedInteger;
  };

  // Fetch current block number on mount
  useEffect(() => {
    async function fetchBlockNumber() {
      try {
        const blockNumber = await getCurrentBlockNumber();
        setCurrentBlock(blockNumber);
        setValue("startBlock", blockNumber.toString());
        // Cache in context for use across the app
        dispatch({ type: "SET_ETHEREUM_CURRENT_BLOCK", payload: blockNumber });
        setIsLoadingBlock(false);
      } catch (error) {
        console.error("Failed to fetch block number:", error);
        setIsLoadingBlock(false);
        // Keep default value of "0" if fetch fails
      }
    }

    fetchBlockNumber();
  }, [setValue, dispatch]);

  // Watch start block for datetime display
  const startBlockValue = watch("startBlock");

  const onSubmit = (data: LaunchpadFormValues) => {
    // Remove commas from total supply and convert to token amount with 18 decimals
    const totalSupplyWithoutCommas = data.totalSupply.replace(/,/g, "");
    const totalSupplyWithDecimals =
      BigInt(totalSupplyWithoutCommas) * BigInt(10 ** 18);

    // Parse auction percentage
    const auctionPercentageValue = parseFloat(data.auctionPercentage);

    // Parse floor FDV
    const floorFdvWithoutCommas = data.floorFdv.replace(/,/g, "");
    const floorFdvValue = parseFloat(floorFdvWithoutCommas);

    // Convert form data to LaunchpadParameters
    const parameters: LaunchpadParameters = {
      tokenSymbol: data.tokenSymbol,
      tokenName: data.tokenName,
      totalSupply: totalSupplyWithDecimals,
      auctionPercentage: auctionPercentageValue,
      floorFdv: floorFdvValue,
      startBlock: BigInt(data.startBlock),
      auctionSteps: data.auctionSteps,
    };

    // Update context with new parameters
    dispatch({ type: "SET_PARAMETERS", payload: parameters });

    // Smooth scroll to visualize section
    const visualizeSection = document.getElementById("visualize");
    if (visualizeSection) {
      visualizeSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleReset = () => {
    reset();
    dispatch({ type: "RESET" });
  };

  return (
    <section id="configure" className="pt-4 pb-8">
      <div className="space-y-12">
        {/* Header */}
        <div className="space-y-4">
          <h2 className="heading-2-mobile sm:heading-2 text-light-neutral-1 dark:text-dark-neutral-1">
            Configure
          </h2>
          <p className="body-2 text-light-neutral-2 dark:text-dark-neutral-2">
            Set up your liquidity launchpad parameters. Configure the token
            details and define a stepwise release schedule.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {/* Token Details */}
          <div className="space-y-6">
            <h3 className="heading-4 text-light-neutral-1 dark:text-dark-neutral-1">
              Token Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
              {/* Token Symbol */}
              <FormField>
                <Label htmlFor="tokenSymbol" required>
                  Token Symbol
                </Label>
                <Input
                  id="tokenSymbol"
                  type="text"
                  placeholder="e.g., UNI"
                  {...register("tokenSymbol")}
                  error={!!errors.tokenSymbol}
                />
                <FormError message={errors.tokenSymbol?.message} />
              </FormField>

              {/* Token Name */}
              <FormField>
                <Label htmlFor="tokenName" required>
                  Token Name
                </Label>
                <Input
                  id="tokenName"
                  type="text"
                  placeholder="e.g., Uniswap"
                  {...register("tokenName")}
                  error={!!errors.tokenName}
                />
                <FormError message={errors.tokenName?.message} />
              </FormField>
            </div>

            {/* Total Supply, Auction %, and Floor FDV */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
              <FormField>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-10 items-start">
                  <div className="space-y-1">
                    <Label htmlFor="totalSupply" required>
                      Total Supply
                    </Label>
                    <Input
                      id="totalSupply"
                      type="text"
                      placeholder="e.g., 1,000,000,000"
                      {...register("totalSupply", {
                        onChange: (e) => {
                          const rawValue = e.target.value.replace(/,/g, "");
                          if (rawValue === "") {
                            setValue("totalSupply", "", {
                              shouldValidate: true,
                              shouldDirty: true,
                            });
                            return;
                          }

                          if (/^\d*$/.test(rawValue)) {
                            setValue("totalSupply", formatWithCommas(rawValue), {
                              shouldValidate: true,
                              shouldDirty: true,
                            });
                          }
                        },
                      })}
                      error={!!errors.totalSupply}
                    />
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="auctionPercentage" required>
                      % for auction
                    </Label>
                    <Input
                      id="auctionPercentage"
                      type="number"
                      min="0"
                      max="100"
                      step="1"
                      placeholder="e.g., 10"
                      {...register("auctionPercentage", {
                        onChange: (e) => {
                          const rawValue = e.target.value;
                          if (rawValue === "") {
                            setValue("auctionPercentage", "", {
                              shouldValidate: true,
                              shouldDirty: true,
                            });
                            return;
                          }

                          if (/^\d*\.?\d*$/.test(rawValue)) {
                            setValue("auctionPercentage", rawValue, {
                              shouldValidate: true,
                              shouldDirty: true,
                            });
                          }
                        },
                      })}
                      error={!!errors.auctionPercentage}
                    />
                  </div>
                </div>
                <FormError message={errors.totalSupply?.message} />
                <FormError message={errors.auctionPercentage?.message} />
                <p className="body-3 text-light-neutral-2 dark:text-dark-neutral-2 mt-1">
                  Enter total supply excluding decimals and the auction %
                  allocation.
                </p>
              </FormField>

              <FormField>
                <Label htmlFor="floorFdv" required>
                  Floor FDV ($)
                </Label>
                <Input
                  id="floorFdv"
                  type="text"
                  placeholder="e.g., 10,000,000"
                  {...register("floorFdv", {
                    onChange: (e) => {
                      const rawValue = e.target.value.replace(/,/g, "");
                      if (rawValue === "") {
                        setValue("floorFdv", "", {
                          shouldValidate: true,
                          shouldDirty: true,
                        });
                        return;
                      }

                      if (/^\d*\.?\d*$/.test(rawValue)) {
                        setValue(
                          "floorFdv",
                          formatDecimalWithCommas(rawValue),
                          {
                            shouldValidate: true,
                            shouldDirty: true,
                          },
                        );
                      }
                    },
                  })}
                  error={!!errors.floorFdv}
                />
                <FormError message={errors.floorFdv?.message} />
                <p className="body-3 text-light-neutral-2 dark:text-dark-neutral-2 mt-1">
                  Minimum fully diluted valuation in USD.
                </p>
              </FormField>
            </div>

            {/* Start Block */}
            <FormField>
              <Label htmlFor="startBlock" required>
                Start Block
              </Label>
              <Input
                id="startBlock"
                type="text"
                placeholder="e.g., 0"
                {...register("startBlock")}
                error={!!errors.startBlock}
                disabled={isLoadingBlock}
              />
              <FormError message={errors.startBlock?.message} />
              {currentBlock && startBlockValue && (
                <p className="body-3 text-light-neutral-2 dark:text-dark-neutral-2 mt-1">
                  {(() => {
                    try {
                      const startBlock = BigInt(startBlockValue);
                      const approxTime = getBlockApproximateTime(
                        startBlock,
                        currentBlock,
                      );
                      return `≈ ${formatBlockTime(approxTime)}`;
                    } catch {
                      return "";
                    }
                  })()}
                </p>
              )}
              {isLoadingBlock && (
                <p className="body-3 text-light-neutral-2 dark:text-dark-neutral-2 mt-1">
                  Loading current block...
                </p>
              )}
            </FormField>
          </div>

          {/* Release Schedule */}
          <div className="space-y-6">
            <div>
              <h3 className="heading-4 text-light-neutral-1 dark:text-dark-neutral-1">
                Release Schedule
              </h3>
              <p className="body-3 text-light-neutral-2 dark:text-dark-neutral-2 mt-2">
                Define the stepwise release schedule. The total of (MPS per
                block × Number of blocks) across all steps must equal
                10,000,000.
              </p>
            </div>

            <AuctionStepsBuilder
              register={register}
              setValue={setValue}
              watch={watch}
              errors={errors}
            />
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Button
              type="submit"
              variant="primary"
              disabled={isSubmitting}
              className="flex-1 sm:flex-initial"
            >
              {isSubmitting ? "Updating..." : "Update Visualization"}
            </Button>
            <Button
              type="button"
              variant="tertiary"
              onClick={handleReset}
              className="flex-1 sm:flex-initial"
            >
              Reset
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}
