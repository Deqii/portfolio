import Hero from "@/components/Hero";
import TechMarquee from "@/components/TechMarquee";
import Background from "@/components/Background";
import Skills from "@/components/Skills";
import FeaturedProjects from "@/components/FeaturedProjects";

export default function Home() {
  return (
    <>
      <Hero />
      <TechMarquee />
      <Background />
      <Skills />
      <FeaturedProjects />
    </>
  );
}
