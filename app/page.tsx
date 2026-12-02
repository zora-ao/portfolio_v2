import Sidebar from "@/components/layout/sidebar";
import MobileTopBar from "@/components/layout/mobile-topbar";

import AboutSection from "@/components/sections/about-section";
import ProjectsSection from "@/components/sections/projects-section";
import CertificatesSection from "@/components/sections/certificates-section";
import ContactSection from "@/components/sections/contact-section";

export default function Home() {
  return (
    <>
      <MobileTopBar />

      <main className="mx-auto max-w-6xl px-6 lg:grid lg:grid-cols-[380px_1fr] lg:gap-16 lg:px-12">
        <Sidebar />

        <div className="pb-24 lg:pt-8">
          <AboutSection />
          <ProjectsSection />
          <CertificatesSection />
          <ContactSection />
        </div>
      </main>
    </>
  );
}
