"use client";

import {
  UseFormRegister,
  UseFormSetValue,
  UseFormWatch,
} from "react-hook-form";
import { Plus, Trash2 } from "react-feather";
import { LaunchpadFormValues } from "@/lib/validation/launchpad-schema";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  calculateTotalMpsBlocks,
  mpsBlocksToPercentage,
} from "@/lib/launchpad/calculator";
import { MPS_DENOMINATOR } from "@/types/launchpad";
import { cn } from "@/lib/utils";

interface AuctionStepsBuilderProps {
  register: UseFormRegister<LaunchpadFormValues>;
  setValue: UseFormSetValue<LaunchpadFormValues>;
  watch: UseFormWatch<LaunchpadFormValues>;
  errors?: any;
}

export function AuctionStepsBuilder({
  register,
  setValue,
  watch,
  errors,
}: AuctionStepsBuilderProps) {
  const auctionSteps = watch("auctionSteps") || [];
  const totalMpsBlocks = calculateTotalMpsBlocks(auctionSteps);
  const percentageAllocated = mpsBlocksToPercentage(totalMpsBlocks);
  const isValid = totalMpsBlocks === MPS_DENOMINATOR;
  const remaining = MPS_DENOMINATOR - totalMpsBlocks;

  const addStep = () => {
    setValue("auctionSteps", [
      ...auctionSteps,
      { mpsPerBlock: 0, numBlocks: 0 },
    ]);
  };

  const removeStep = (index: number) => {
    const newSteps = auctionSteps.filter((_, i) => i !== index);
    setValue("auctionSteps", newSteps);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label>Auction Steps</Label>
        <Button
          type="button"
          onClick={addStep}
          variant="secondary"
          size="small"
        >
          <Plus size={16} className="mr-1" />
          Add Step
        </Button>
      </div>

      {/* Steps list */}
      <div className="space-y-3">
        {auctionSteps.map((_, index) => {
          const stepMpsBlocks =
            auctionSteps[index].mpsPerBlock * auctionSteps[index].numBlocks;
          const stepPercentage = mpsBlocksToPercentage(stepMpsBlocks);

          return (
            <Card key={index} className="p-3">
              <div className="flex items-start gap-6">
                <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-10">
                  {/* MPS per Block */}
                  <div>
                    <Label htmlFor={`step-${index}-mps`} className="text-sm">
                      MPS per Block
                    </Label>
                    <Input
                      id={`step-${index}-mps`}
                      type="text"
                      placeholder="e.g., 20,000"
                      {...register(`auctionSteps.${index}.mpsPerBlock`, {
                        onChange: (e) => {
                          // Format with commas as user types
                          const value = e.target.value.replace(/,/g, "");
                          if (/^\d*$/.test(value) && value !== "") {
                            const formatted = value.replace(
                              /\B(?=(\d{3})+(?!\d))/g,
                              ",",
                            );
                            setValue(
                              `auctionSteps.${index}.mpsPerBlock`,
                              Number(value),
                            );
                            e.target.value = formatted;
                          } else if (value === "") {
                            setValue(`auctionSteps.${index}.mpsPerBlock`, 0);
                          }
                        },
                        setValueAs: (value) => {
                          if (typeof value === "string") {
                            return Number(value.replace(/,/g, ""));
                          }
                          return value;
                        },
                      })}
                      error={!!errors?.auctionSteps?.[index]?.mpsPerBlock}
                    />
                  </div>

                  {/* Number of Blocks */}
                  <div>
                    <Label htmlFor={`step-${index}-blocks`} className="text-sm">
                      Number of Blocks
                    </Label>
                    <Input
                      id={`step-${index}-blocks`}
                      type="number"
                      placeholder="e.g., 50"
                      {...register(`auctionSteps.${index}.numBlocks`, {
                        valueAsNumber: true,
                      })}
                      error={!!errors?.auctionSteps?.[index]?.numBlocks}
                    />
                  </div>
                </div>

                {/* Step info and remove button */}
                <div className="flex flex-col items-end gap-2 w-32 shrink-0">
                  <button
                    type="button"
                    onClick={() => removeStep(index)}
                    className="p-2 bg-transparent border-0 text-light-neutral-2 dark:text-dark-neutral-2 hover:text-light-status-critical dark:hover:text-dark-status-critical transition-colors"
                    aria-label="Remove step"
                  >
                    <Trash2 size={18} />
                  </button>
                  {stepMpsBlocks > 0 && (
                    <div className="text-right">
                      <div className="body-3 text-light-neutral-2 dark:text-dark-neutral-2">
                        {stepPercentage.toFixed(
                          Math.min(
                            4,
                            stepPercentage.toString().split(".")[1]?.length ||
                              2,
                          ),
                        )}
                        %
                      </div>
                      <div className="mono-body-5 text-light-neutral-2 dark:text-dark-neutral-2">
                        {auctionSteps[index].mpsPerBlock.toLocaleString()} MPS
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Total allocation display */}
      <Card
        className={cn(
          "p-4",
          isValid
            ? "bg-light-status-success/10 dark:bg-dark-status-success/10 border-light-status-success dark:border-dark-status-success"
            : remaining < 0
              ? "bg-light-status-critical/10 dark:bg-dark-status-critical/10 border-light-status-critical dark:border-dark-status-critical"
              : "bg-light-surface-2 dark:bg-dark-surface-2",
        )}
      >
        <div className="flex items-center justify-between">
          <div>
            <div className="button-label-2 text-light-neutral-1 dark:text-dark-neutral-1">
              Total Allocation
            </div>
            <div className="body-3 text-light-neutral-2 dark:text-dark-neutral-2 mt-1">
              {isValid ? (
                <span className="text-light-status-success dark:text-dark-status-success">
                  ✓ Valid allocation
                </span>
              ) : remaining > 0 ? (
                <span>
                  {remaining.toLocaleString()} MPS-blocks remaining (
                  {mpsBlocksToPercentage(remaining).toFixed(2)}%)
                </span>
              ) : (
                <span className="text-light-status-critical dark:text-dark-status-critical">
                  ⚠ Exceeded by {Math.abs(remaining).toLocaleString()}{" "}
                  MPS-blocks (
                  {mpsBlocksToPercentage(Math.abs(remaining)).toFixed(2)}%)
                </span>
              )}
            </div>
          </div>
          <div className="text-right">
            <div
              className={cn(
                "heading-4",
                isValid
                  ? "text-light-status-success dark:text-dark-status-success"
                  : remaining < 0
                    ? "text-light-status-critical dark:text-dark-status-critical"
                    : "text-light-neutral-1 dark:text-dark-neutral-1",
              )}
            >
              {percentageAllocated.toFixed(2)}%
            </div>
          </div>
        </div>
      </Card>

      {errors?.auctionSteps &&
        typeof errors.auctionSteps.message === "string" && (
          <p className="text-light-status-critical dark:text-dark-status-critical body-3">
            {errors.auctionSteps.message}
          </p>
        )}
    </div>
  );
}
