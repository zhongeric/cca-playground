import { Card } from "../ui/Card";
import { ExternalLink } from "react-feather";

export function DocsSection() {
  return (
    <section id="docs" className="py-8">
      <div className="space-y-8">
        <div className="space-y-4">
          <h2 className="heading-2-mobile sm:heading-2 text-light-neutral-1 dark:text-dark-neutral-1">
            Documentation
          </h2>
          <p className="body-2 text-light-neutral-2 dark:text-dark-neutral-2">
            Ready to deploy your own Continuous Clearing Auction? Follow the
            official quickstart guide to get started.
          </p>
        </div>

        <Card className="p-6 max-w-2xl">
          <div className="space-y-4">
            <h3 className="heading-4 text-light-neutral-1 dark:text-dark-neutral-1">
              Next Steps
            </h3>
            <p className="body-2 text-light-neutral-2 dark:text-dark-neutral-2">
              The CCA Quickstart Guide walks you through deploying and
              configuring your liquidity launchpad on-chain.
            </p>
            <a
              href="https://docs.uniswap.org/contracts/liquidity-launchpad/quickstart/setup"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-light-accent-1 dark:text-dark-accent-1 hover:underline body-2 font-medium"
            >
              View CCA Quickstart Guide
              <ExternalLink size={16} />
            </a>
          </div>
        </Card>
      </div>
    </section>
  );
}
