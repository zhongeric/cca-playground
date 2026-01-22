"use client";

import { Sidebar } from "@/components/layout/Sidebar";
import { MainContent } from "@/components/layout/MainContent";
import { IntroSection } from "@/components/sections/IntroSection";
import { ConfigureSection } from "@/components/sections/ConfigureSection";
import { VisualizeSection } from "@/components/sections/VisualizeSection";
import { ExportSection } from "@/components/sections/ExportSection";
import { DocsSection } from "@/components/sections/DocsSection";
import { Divider } from "@/components/ui/Divider";
import { useScrollSpy } from "@/hooks/useScrollSpy";
import { LaunchpadProvider } from "@/contexts/LaunchpadContext";
import { Agentation } from "agentation";

const sectionIds = ["intro", "configure", "visualize", "export", "docs"];

export default function Home() {
  const activeSection = useScrollSpy(sectionIds);

  return (
    <LaunchpadProvider>
      <div className="min-h-screen flex justify-center px-6 sm:px-10">
        <div className="flex w-full site-max-width gap-12">
          <Sidebar activeSection={activeSection} />
          <MainContent>
            <IntroSection />
            <Divider />
            <ConfigureSection />
            <Divider />
            <VisualizeSection />
            <Divider />
            <ExportSection />
            <Divider />
            <DocsSection />
          </MainContent>
        </div>
      </div>
      {process.env.NODE_ENV === "development" && <Agentation />}
    </LaunchpadProvider>
  );
}
