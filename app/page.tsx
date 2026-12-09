import Sidebar from "@/components/layout/sidebar";
import MobileTopBar from "@/components/layout/mobile-topbar";

import AboutSection from "@/components/sections/about-section";
import ServicesSection from "@/components/sections/services-section";
import ProjectsSection from "@/components/sections/projects-section";
import CertificatesSection from "@/components/sections/certificates-section";
import ContactSection from "@/components/sections/contact-section";
import TopSongs from "@/components/music/top-songs";

import { FAVORITE_SNAPSHOT, FAVORITE_TRACK_IDS } from "@/data/music";
import { resolveFavorites } from "@/lib/music/favorites";
import { lookupTracks } from "@/lib/music/itunes";

export default async function Home() {
  const favorites = resolveFavorites({
    ids: FAVORITE_TRACK_IDS,
    fetched: await lookupTracks(FAVORITE_TRACK_IDS),
    snapshot: FAVORITE_SNAPSHOT,
  });

  return (
    <>
      <MobileTopBar />

      <main className="mx-auto max-w-6xl px-6 lg:grid lg:grid-cols-[380px_1fr] lg:gap-16 lg:px-12">
        <Sidebar />

        <div className="pb-24 lg:pt-8">
          <AboutSection />
          <ServicesSection />
          <ProjectsSection />
          <CertificatesSection />
          <ContactSection />
          <TopSongs tracks={favorites} />
        </div>
      </main>
    </>
  );
}
