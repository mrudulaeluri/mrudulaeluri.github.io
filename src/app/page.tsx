import { HomeContent } from "@/components/sections/HomeContent";
import { Skills } from "@/components/sections/Skills";
import { IconSprite } from "@/components/ui/IconSprite";

export default function HomePage() {
  return (
    <>
      <IconSprite />
      <HomeContent skills={<Skills />} />
    </>
  );
}
