import { HomeContent } from "@/components/sections/HomeContent";
import { GithubHeatmap } from "@/components/sections/GithubHeatmap";
import { Skills } from "@/components/sections/Skills";
import { IconSprite } from "@/components/ui/IconSprite";

export default function HomePage() {
  return (
    <>
      <IconSprite />
      <HomeContent heatmap={<GithubHeatmap />} skills={<Skills />} />
    </>
  );
}
