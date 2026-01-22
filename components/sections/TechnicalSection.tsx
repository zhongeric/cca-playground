import { Card } from "../ui/Card";
import { Book, FileText, Terminal } from "react-feather";

export function TechnicalSection() {
  return (
    <section id="technical" className="py-16">
      <div className="space-y-12">
        <div className="space-y-4">
          <h2 className="heading-2-mobile sm:heading-2 text-light-neutral-1 dark:text-dark-neutral-1">
            Technical Details
          </h2>
          <p className="body-2 text-light-neutral-2 dark:text-dark-neutral-2 max-w-3xl">
            Dive deeper into the technical implementation and protocol
            specifications.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gap-large">
          <Card>
            <div className="space-y-4">
              <Book className="w-6 h-6 text-light-accent-1 dark:text-dark-accent-1" />
              <div className="space-y-2">
                <h3 className="subheading-1 text-light-neutral-1 dark:text-dark-neutral-1">
                  Protocol Documentation
                </h3>
                <p className="body-3 text-light-neutral-2 dark:text-dark-neutral-2">
                  Comprehensive documentation covering the auction mechanism,
                  clearing algorithms, and protocol guarantees.
                </p>
              </div>
            </div>
          </Card>

          <Card>
            <div className="space-y-4">
              <Terminal className="w-6 h-6 text-light-accent-1 dark:text-dark-accent-1" />
              <div className="space-y-2">
                <h3 className="subheading-1 text-light-neutral-1 dark:text-dark-neutral-1">
                  Smart Contracts
                </h3>
                <p className="body-3 text-light-neutral-2 dark:text-dark-neutral-2">
                  Implementation details of the on-chain auction contracts and
                  their interaction with Uniswap protocols.
                </p>
              </div>
            </div>
          </Card>

          <Card>
            <div className="space-y-4">
              <FileText className="w-6 h-6 text-light-accent-1 dark:text-dark-accent-1" />
              <div className="space-y-2">
                <h3 className="subheading-1 text-light-neutral-1 dark:text-dark-neutral-1">
                  Research Papers
                </h3>
                <p className="body-3 text-light-neutral-2 dark:text-dark-neutral-2">
                  Academic research and economic analysis supporting the
                  continuous clearing auction design.
                </p>
              </div>
            </div>
          </Card>
        </div>

        <Card className="bg-light-surface-3 dark:bg-dark-surface-3">
          <div className="space-y-4">
            <h4 className="subheading-2 text-light-neutral-1 dark:text-dark-neutral-1">
              Code Example
            </h4>
            <pre className="mono-body-5 text-light-neutral-2 dark:text-dark-neutral-2 overflow-x-auto">
              {`// Example: Submitting an order to the auction
const order = {
  tokenIn: "0x...",
  tokenOut: "0x...",
  amountIn: parseUnits("100", 18),
  limitPrice: parseUnits("1.5", 18)
};

await auctionContract.submitOrder(order);`}
            </pre>
          </div>
        </Card>
      </div>
    </section>
  );
}
