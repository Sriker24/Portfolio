import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/sections/HeroSection";
import { BentoSection } from "@/components/sections/BentoSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { SkillsSection } from "@/components/sections/SkillsSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { ResumeSection } from "@/components/sections/ResumeSection";
import { DeveloperPresenceSection } from "@/components/sections/DeveloperPresenceSection";
import { ResumePreviewProvider } from "@/components/resume/ResumePreviewContext";

export default function HomePage() {
  return (
    <ResumePreviewProvider>
      <div className="relative flex min-h-screen flex-col bg-[var(--bg-primary)]">
        {/* Subtle architectural dot matrix across upper viewport */}
        <div
          aria-hidden="true"
          className="bg-architectural-dots pointer-events-none fixed inset-0 -z-10 [mask-image:radial-gradient(ellipse_75%_60%_at_50%_15%,#000_40%,transparent_100%)]"
        />

        <Navbar />

        <main id="main-content" className="flex-1">
          <HeroSection />
          <BentoSection />
          <AboutSection />
          <SkillsSection />
          <ProjectsSection />
          <ResumeSection />
          <DeveloperPresenceSection />
        </main>

        <Footer />
      </div>
    </ResumePreviewProvider>
  );
}
