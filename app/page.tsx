"use client";

import { Sidebar } from "@/components/layout/Sidebar";
import { MainContent } from "@/components/layout/MainContent";
import { IntroSection } from "@/components/sections/IntroSection";
import { HowItWorksSection } from "@/components/sections/HowItWorksSection";
import { ExamplesSection } from "@/components/sections/ExamplesSection";
import { TechnicalSection } from "@/components/sections/TechnicalSection";
import { FAQSection } from "@/components/sections/FAQSection";
import { Divider } from "@/components/ui/Divider";
import { useScrollSpy } from "@/hooks/useScrollSpy";

const sectionIds = ["intro", "how-it-works", "examples", "technical", "faq"];

export default function Home() {
  const activeSection = useScrollSpy(sectionIds);

  return (
    <div className="flex min-h-screen">
      <Sidebar activeSection={activeSection} />
      <MainContent>
        <IntroSection />
        <Divider />
        <HowItWorksSection />
        <Divider />
        <ExamplesSection />
        <Divider />
        <TechnicalSection />
        <Divider />
        <FAQSection />
      </MainContent>
    </div>
  );
}
