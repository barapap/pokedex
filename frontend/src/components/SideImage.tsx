import Image from "next/image";

// Hidden on phones. On bigger screens it sticks to the top (along with searchbar) while the list scrolls.
export function SideImage({ src }: { src: string }) {
  return (
    <aside className="hidden md:block">
      <div className="sticky top-3">
        <div className="relative h-[60vh] overflow-hidden rounded-lg">
            <Image src={src} alt="" fill sizes="20vw" className="object-cover" />
        </div>
      </div>
    </aside>
  );
}