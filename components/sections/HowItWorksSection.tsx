import { Card } from "../ui/Card";
import { Clock, TrendingUp, Users, Zap } from "react-feather";

const steps = [
  {
    icon: <Users className="w-6 h-6" />,
    title: "Order Submission",
    description:
      "Traders submit limit orders specifying their desired prices and quantities for token swaps.",
  },
  {
    icon: <Clock className="w-6 h-6" />,
    title: "Batching Period",
    description:
      "Orders are collected over a fixed time interval, creating a batch of pending transactions.",
  },
  {
    icon: <TrendingUp className="w-6 h-6" />,
    title: "Price Discovery",
    description:
      "An algorithm calculates the optimal clearing price that maximizes trading volume.",
  },
  {
    icon: <Zap className="w-6 h-6" />,
    title: "Settlement",
    description:
      "All matched orders execute simultaneously at the uniform clearing price.",
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-16">
      <div className="space-y-12">
        <div className="space-y-4">
          <h2 className="heading-2-mobile sm:heading-2 text-light-neutral-1 dark:text-dark-neutral-1">
            How It Works
          </h2>
          <p className="body-2 text-light-neutral-2 dark:text-dark-neutral-2 max-w-3xl">
            Continuous clearing auctions operate through a cyclical process that
            ensures fair and efficient price discovery.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-gap-large">
          {steps.map((step, index) => (
            <Card key={index}>
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-small bg-light-accent-2 dark:bg-dark-accent-2 flex items-center justify-center text-light-accent-1 dark:text-dark-accent-1">
                  {step.icon}
                </div>
                <div className="space-y-2">
                  <h3 className="subheading-1 text-light-neutral-1 dark:text-dark-neutral-1">
                    {step.title}
                  </h3>
                  <p className="body-3 text-light-neutral-2 dark:text-dark-neutral-2">
                    {step.description}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
