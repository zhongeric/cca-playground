import { Card } from "../ui/Card";
import { Activity } from "react-feather";

export function ExamplesSection() {
  return (
    <section id="examples" className="py-16">
      <div className="space-y-12">
        <div className="space-y-4">
          <h2 className="heading-2-mobile sm:heading-2 text-light-neutral-1 dark:text-dark-neutral-1">
            Interactive Examples
          </h2>
          <p className="body-2 text-light-neutral-2 dark:text-dark-neutral-2 max-w-3xl">
            Explore live demonstrations of continuous clearing auctions in
            action.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gap-large">
          <Card>
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-small bg-light-surface-3 dark:bg-dark-surface-3 flex items-center justify-center text-light-neutral-2 dark:text-dark-neutral-2">
                <Activity className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <h3 className="heading-4 text-light-neutral-1 dark:text-dark-neutral-1">
                  Basic Auction Simulation
                </h3>
                <p className="body-3 text-light-neutral-2 dark:text-dark-neutral-2">
                  Visualize how orders are matched and cleared in a simple
                  two-token auction scenario.
                </p>
                <div className="pt-8 text-center">
                  <p className="body-4 text-light-neutral-3 dark:text-dark-neutral-3">
                    Interactive component coming soon
                  </p>
                </div>
              </div>
            </div>
          </Card>

          <Card>
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-small bg-light-surface-3 dark:bg-dark-surface-3 flex items-center justify-center text-light-neutral-2 dark:text-dark-neutral-2">
                <Activity className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <h3 className="heading-4 text-light-neutral-1 dark:text-dark-neutral-1">
                  Advanced Scenarios
                </h3>
                <p className="body-3 text-light-neutral-2 dark:text-dark-neutral-2">
                  Explore complex trading scenarios with multiple participants
                  and varying liquidity conditions.
                </p>
                <div className="pt-8 text-center">
                  <p className="body-4 text-light-neutral-3 dark:text-dark-neutral-3">
                    Interactive component coming soon
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}
