"use client";

import { useState, useMemo, useEffect } from "react";
import { ChevronDown, ChevronUp, Copy, Check } from "react-feather";
import { useLaunchpad } from "@/contexts/LaunchpadContext";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { calculateEndBlock } from "@/lib/launchpad/calculator";
import {
  encodeAuctionSteps,
  formatAddress,
  formatUint,
} from "@/lib/launchpad/encoder";

interface AdvancedParameters {
  currency: string;
  tokensRecipient: string;
  fundsRecipient: string;
  claimBlock: string;
  floorPrice: string;
  validationHook: string;
  requiredCurrencyRaised: string;
}

const CURRENCY_OPTIONS = [
  {
    label: "USDC",
    address: "0xA0b86991c6218b36c1d19d4a2e9eb0ce3606eb48",
  },
  {
    label: "ETH",
    address: "0x0000000000000000000000000000000000000000",
  },
];

const truncateAddress = (address: string) => `${address.slice(0, 6)}...`;

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const highlightSolidity = (value: string) => {
  const escaped = escapeHtml(value);
  return escaped
    .replace(
      /\b(AuctionParameters|address|uint\d+|bytes\d*|string|bool|hex)\b/g,
      (match) => `<span class="token-keyword">${match}</span>`,
    )
    .replace(
      /\b0x[0-9a-fA-F]+\b/g,
      (match) => `<span class="token-number">${match}</span>`,
    )
    .replace(
      /\b-?\d+(\.\d+)?\b/g,
      (match) => `<span class="token-number">${match}</span>`,
    );
};
/**
 * Export Section - generates copy-pasteable parameters in JSON and Solidity formats.
 */
export function ExportSection() {
  const { state } = useLaunchpad();
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);
  const [copiedSolidity, setCopiedSolidity] = useState(false);

  // Default advanced parameters
  const [advancedParams, setAdvancedParams] = useState<AdvancedParameters>({
    currency: CURRENCY_OPTIONS[0].address,
    tokensRecipient: "",
    fundsRecipient: "",
    claimBlock: "",
    floorPrice: "",
    validationHook: "0x0000000000000000000000000000000000000000",
    requiredCurrencyRaised: "0",
  });

  // Calculate derived values
  const endBlock = useMemo(() => {
    if (!state.parameters) return 0n;
    return calculateEndBlock(state.parameters);
  }, [state.parameters]);

  useEffect(() => {
    if (!state.parameters || endBlock === 0n) return;
    const nextClaimBlock = endBlock.toString();
    if (advancedParams.claimBlock !== nextClaimBlock) {
      setAdvancedParams((prev) => ({
        ...prev,
        claimBlock: nextClaimBlock,
      }));
    }
  }, [state.parameters, endBlock, advancedParams.claimBlock]);

  // Claim block always tracks endBlock
  const effectiveClaimBlock = endBlock.toString();

  // Set default floorPrice from floorFdv
  const effectiveFloorPrice = useMemo(() => {
    if (advancedParams.floorPrice) return advancedParams.floorPrice;
    if (!state.parameters) return "0";

    const totalSupply = BigInt(state.parameters.totalSupply);
    const floorFdv = state.parameters.floorFdv;

    // Determine if currency is ETH (address(0)) or USDC
    const isETH =
      advancedParams.currency === "0x0000000000000000000000000000000000000000";

    // Use BigInt for Q96 calculation to avoid scientific notation
    const Q96 = BigInt(2) ** BigInt(96);

    // Convert floorFdv to BigInt (assuming it's in dollars with 2 decimals)
    // Multiply by 1e18 to get wei-like precision for calculation
    const floorFdvScaled = BigInt(Math.floor(floorFdv * 1e18));

    let priceQ96: bigint;
    if (isETH) {
      // ETH: (floorFdv / $3000 / totalSupply) * 2^96
      // = (floorFdv * 2^96) / (3000 * totalSupply)
      const ethPrice = BigInt(3000);
      priceQ96 = (floorFdvScaled * Q96) / (ethPrice * totalSupply);
    } else {
      // USDC: (floorFdv / totalSupply) * 2^96
      // = (floorFdv * 2^96) / totalSupply
      priceQ96 = (floorFdvScaled * Q96) / totalSupply;
    }

    // Round down to be evenly divisible by 100
    const roundedPrice = (priceQ96 / BigInt(100)) * BigInt(100);

    return roundedPrice.toString();
  }, [advancedParams.floorPrice, advancedParams.currency, state.parameters]);

  // Calculate tick spacing as 1% of floor price
  const effectiveTickSpacing = useMemo(() => {
    try {
      const floorPrice = BigInt(effectiveFloorPrice);
      if (floorPrice === BigInt(0)) return "1";

      // 1% of floor price
      const onePercent = floorPrice / BigInt(100);
      return onePercent.toString();
    } catch {
      return "1";
    }
  }, [effectiveFloorPrice]);

  // Encode auction steps data
  const encodedStepsData = useMemo(() => {
    if (!state.parameters) return "0x";
    try {
      return encodeAuctionSteps(state.parameters.auctionSteps);
    } catch (error) {
      console.error("Error encoding steps:", error);
      return "0x";
    }
  }, [state.parameters]);

  // Generate JSON output
  const jsonOutput = useMemo(() => {
    if (!state.parameters) return "";

    const params = {
      currency: advancedParams.currency,
      tokensRecipient:
        advancedParams.tokensRecipient ||
        "0x0000000000000000000000000000000000000000",
      fundsRecipient:
        advancedParams.fundsRecipient ||
        "0x0000000000000000000000000000000000000000",
      startBlock: state.parameters.startBlock.toString(),
      endBlock: endBlock.toString(),
      claimBlock: effectiveClaimBlock,
      tickSpacing: effectiveTickSpacing,
      validationHook: advancedParams.validationHook,
      floorPrice: effectiveFloorPrice,
      requiredCurrencyRaised: advancedParams.requiredCurrencyRaised,
      auctionStepsData: encodedStepsData,
    };

    return JSON.stringify(params, null, 2);
  }, [
    state.parameters,
    advancedParams,
    endBlock,
    effectiveClaimBlock,
    effectiveFloorPrice,
    effectiveTickSpacing,
    encodedStepsData,
  ]);

  // Generate Solidity output
  const solidityOutput = useMemo(() => {
    if (!state.parameters) return "";

    return `AuctionParameters({
    currency: ${formatAddress(advancedParams.currency)},
    tokensRecipient: ${formatAddress(advancedParams.tokensRecipient || "0x0000000000000000000000000000000000000000")},
    fundsRecipient: ${formatAddress(advancedParams.fundsRecipient || "0x0000000000000000000000000000000000000000")},
    startBlock: ${formatUint(state.parameters.startBlock.toString())},
    endBlock: ${formatUint(endBlock.toString())},
    claimBlock: ${formatUint(effectiveClaimBlock)},
    tickSpacing: ${formatUint(effectiveTickSpacing)},
    validationHook: ${formatAddress(advancedParams.validationHook)},
    floorPrice: ${formatUint(effectiveFloorPrice)},
    requiredCurrencyRaised: ${formatUint(advancedParams.requiredCurrencyRaised)},
    auctionStepsData: hex"${encodedStepsData.slice(2)}"
})`;
  }, [
    state.parameters,
    advancedParams,
    endBlock,
    effectiveClaimBlock,
    effectiveFloorPrice,
    effectiveTickSpacing,
    encodedStepsData,
  ]);

  const handleCopy = (text: string, type: "json" | "solidity") => {
    navigator.clipboard.writeText(text);
    if (type === "json") {
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 2000);
    } else {
      setCopiedSolidity(true);
      setTimeout(() => setCopiedSolidity(false), 2000);
    }
  };

  // Show empty state if no parameters configured
  if (!state.parameters) {
    return (
      <section id="export" className="py-8">
        <div className="space-y-12">
          <div className="space-y-4">
            <h2 className="heading-2-mobile sm:heading-2 text-light-neutral-1 dark:text-dark-neutral-1">
              Export
            </h2>
            <p className="body-2 text-light-neutral-2 dark:text-dark-neutral-2">
              Configure your launchpad parameters above to generate export code.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="export" className="py-8">
      <div className="space-y-12">
        {/* Header */}
        <div className="space-y-4">
          <h2 className="heading-2-mobile sm:heading-2 text-light-neutral-1 dark:text-dark-neutral-1">
            Export
          </h2>
          <p className="body-2 text-light-neutral-2 dark:text-dark-neutral-2">
            Copy and paste your auction parameters in JSON or Solidity format.
          </p>
        </div>

        {/* Advanced Parameters */}
        <div>
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center gap-2 mb-4 text-light-neutral-1 dark:text-dark-neutral-1 hover:text-light-accent-1 dark:hover:text-dark-accent-1 transition-colors bg-transparent border-0"
          >
            <span className="heading-4">Advanced Parameters</span>
            {showAdvanced ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </button>

          {showAdvanced && (
            <Card className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <Label htmlFor="currency">Currency (address)</Label>
                  <select
                    id="currency"
                    value={advancedParams.currency}
                    onChange={(e) =>
                      setAdvancedParams({
                        ...advancedParams,
                        currency: e.target.value,
                      })
                    }
                    className={cn(
                      "w-full px-4 py-3 rounded-medium",
                      "bg-light-surface-2 dark:bg-dark-surface-2",
                      "border transition-colors",
                      "border-light-surface-3 dark:border-dark-surface-3 hover:border-light-neutral-2 dark:hover:border-dark-neutral-2",
                      "text-light-neutral-1 dark:text-dark-neutral-1",
                      "focus:outline-none focus:ring-2 focus:ring-light-accent-1 dark:focus:ring-dark-accent-1",
                      "truncate max-w-sm",
                    )}
                  >
                    {CURRENCY_OPTIONS.map((option) => (
                      <option key={option.address} value={option.address}>
                        {option.label} ({truncateAddress(option.address)})
                      </option>
                    ))}
                  </select>
                  <p className="body-3 text-light-neutral-2 dark:text-dark-neutral-2 mt-1">
                    Token to raise funds in. Use address(0) for ETH.
                  </p>
                </div>

                <div>
                  <Label htmlFor="tokensRecipient">
                    Tokens Recipient (address)
                  </Label>
                  <Input
                    id="tokensRecipient"
                    type="text"
                    placeholder="0x..."
                    value={advancedParams.tokensRecipient}
                    onChange={(e) =>
                      setAdvancedParams({
                        ...advancedParams,
                        tokensRecipient: e.target.value,
                      })
                    }
                    className="max-w-sm"
                  />
                  <p className="body-3 text-light-neutral-2 dark:text-dark-neutral-2 mt-1">
                    Address to receive leftover tokens.
                  </p>
                </div>

                <div>
                  <Label htmlFor="fundsRecipient">
                    Funds Recipient (address)
                  </Label>
                  <Input
                    id="fundsRecipient"
                    type="text"
                    placeholder="0x..."
                    value={advancedParams.fundsRecipient}
                    onChange={(e) =>
                      setAdvancedParams({
                        ...advancedParams,
                        fundsRecipient: e.target.value,
                      })
                    }
                    className="max-w-sm"
                  />
                  <p className="body-3 text-light-neutral-2 dark:text-dark-neutral-2 mt-1">
                    Address to receive all raised funds.
                  </p>
                </div>

                <div>
                  <Label htmlFor="claimBlock">Claim Block</Label>
                  <Input
                    id="claimBlock"
                    type="text"
                    value={effectiveClaimBlock}
                    readOnly
                    className="max-w-sm"
                  />
                  <p className="body-3 text-light-neutral-2 dark:text-dark-neutral-2 mt-1">
                    Block when the auction can be claimed.
                  </p>
                </div>

                <div>
                  <Label htmlFor="floorPrice">Floor Price</Label>
                  <Input
                    id="floorPrice"
                    type="text"
                    placeholder="Calculated from Floor FDV"
                    value={advancedParams.floorPrice || effectiveFloorPrice}
                    onChange={(e) =>
                      setAdvancedParams({
                        ...advancedParams,
                        floorPrice: e.target.value,
                      })
                    }
                    className="max-w-sm"
                  />
                  <p className="body-3 text-light-neutral-2 dark:text-dark-neutral-2 mt-1">
                    Starting floor price for the auction in Q96 format.
                  </p>
                </div>

                <div>
                  <Label htmlFor="tickSpacing">Tick Spacing</Label>
                  <Input
                    id="tickSpacing"
                    type="text"
                    value={effectiveTickSpacing}
                    readOnly
                    className="max-w-sm"
                  />
                  <p className="body-3 text-light-neutral-2 dark:text-dark-neutral-2 mt-1">
                    Automatically set to 1% of floor price in Q96 format.
                  </p>
                </div>

                <div>
                  <Label htmlFor="validationHook">
                    Validation Hook (address)
                  </Label>
                  <Input
                    id="validationHook"
                    type="text"
                    placeholder="address(0)"
                    value={advancedParams.validationHook}
                    onChange={(e) =>
                      setAdvancedParams({
                        ...advancedParams,
                        validationHook: e.target.value,
                      })
                    }
                    className="max-w-sm"
                  />
                  <p className="body-3 text-light-neutral-2 dark:text-dark-neutral-2 mt-1">
                    Optional hook called before a bid.
                  </p>
                </div>

                <div>
                  <Label htmlFor="requiredCurrencyRaised">
                    Required Currency Raised
                  </Label>
                  <Input
                    id="requiredCurrencyRaised"
                    type="text"
                    placeholder="0"
                    value={advancedParams.requiredCurrencyRaised}
                    onChange={(e) =>
                      setAdvancedParams({
                        ...advancedParams,
                        requiredCurrencyRaised: e.target.value,
                      })
                    }
                    className="max-w-sm"
                  />
                  <p className="body-3 text-light-neutral-2 dark:text-dark-neutral-2 mt-1">
                    Amount required to graduate the auction.
                  </p>
                </div>
              </div>
            </Card>
          )}
        </div>

        {/* Output Displays */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* JSON Output */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="heading-4 text-light-neutral-1 dark:text-dark-neutral-1">
                JSON Format
              </h3>
              <Button
                variant="tertiary"
                onClick={() => handleCopy(jsonOutput, "json")}
                className="gap-2"
              >
                {copiedJson ? (
                  <>
                    <Check size={16} />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy size={16} />
                    Copy
                  </>
                )}
              </Button>
            </div>
            <Card className="p-4">
              <pre className="mono-3 text-light-neutral-1 dark:text-dark-neutral-1 overflow-x-auto whitespace-pre-wrap break-all">
                {jsonOutput}
              </pre>
            </Card>
          </div>

          {/* Solidity Output */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="heading-4 text-light-neutral-1 dark:text-dark-neutral-1">
                Solidity
              </h3>
              <Button
                variant="tertiary"
                onClick={() => handleCopy(solidityOutput, "solidity")}
                className="gap-2"
              >
                {copiedSolidity ? (
                  <>
                    <Check size={16} />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy size={16} />
                    Copy
                  </>
                )}
              </Button>
            </div>
            <Card className="p-4">
              <pre className="mono-3 text-light-neutral-1 dark:text-dark-neutral-1 overflow-x-auto whitespace-pre-wrap break-all code-block">
                <code
                  dangerouslySetInnerHTML={{
                    __html: highlightSolidity(solidityOutput),
                  }}
                />
              </pre>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
