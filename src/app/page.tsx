import { HomeContent } from "@/components/sections/HomeContent";
import { Skills } from "@/components/sections/Skills";

export default function HomePage() {
  return (
    <>
      <HomeContent skills={<Skills />} />
    </>
  );
}
