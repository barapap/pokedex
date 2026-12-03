import { PokemonList } from "@/components/PokemonList";
import { SideImage } from "@/components/SideImage";
import { TopBanners } from "@/components/TopBanners";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-4">
      <TopBanners />

      {/* Middle section: divided by fraction */}
      <div className="mt-4 grid gap-4 md:grid-cols-[1fr_3fr_1fr]">
        <SideImage src="/banners/side-left.svg" />
        <PokemonList />
        <SideImage src="/banners/side-right.svg" />
      </div>
    </main>
  );
}