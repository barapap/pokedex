import Image from "next/image";
import { Carousel } from "./Carousel";

const SLIDES = [
  { src: "/banners/carousel-1.svg", alt: "Gotta catch 'em all" },
  { src: "/banners/carousel-2.svg", alt: "New Pokémon every day" },
  { src: "/banners/carousel-3.svg", alt: "Build your dream team" },
];

// Carousel on the left, two static banner aranged top and bottom on the right
export function TopBanners() {
  return (
    <section className="grid gap-4 md:h-72 md:grid-cols-[3fr_1fr]">
      <div className="h-48 md:h-full">
        <Carousel slides={SLIDES} />
      </div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-1">
        <div className="relative h-28 overflow-hidden rounded-lg md:h-full">
          <Image src="/banners/banner-1.svg" alt="Static banner 1" fill sizes="25vw" className="object-cover" />
        </div>
        <div className="relative h-28 overflow-hidden rounded-lg md:h-full">
          <Image src="/banners/banner-2.svg" alt="Static banner 2" fill sizes="25vw" className="object-cover" />
        </div>
      </div>
    </section>
  );
}