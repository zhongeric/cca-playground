import { Card } from "../ui/Card";

export function IntroSection() {
  return (
    <section id="intro" className="py-8">
      <div className="space-y-8">
        <div className="space-y-4">
          <h1 className="heading-1-mobile sm:heading-1 text-light-neutral-1 dark:text-dark-neutral-1">
            Continuous Clearing Auctions
          </h1>
          <p className="body-1 text-light-neutral-2 dark:text-dark-neutral-2 max-w-3xl">
            A novel auction protocol that enables efficient and fair price
            discovery for decentralized trading on Uniswap.
          </p>
        </div>

        <Card highlight className="max-w-2xl p-padding-medium">
          <div className="space-y-4">
            <h3 className="heading-4 text-light-accent-1 dark:text-dark-accent-1">
              Interactive Playground
            </h3>
            <p className="body-2 text-light-neutral-1 dark:text-dark-neutral-1">
              Explore how continuous clearing auctions work through interactive
              examples and visualizations. Learn about the mechanics, benefits,
              and implementation of this innovative trading mechanism.
            </p>
          </div>
        </Card>
      </div>
    </section>
  );
}
