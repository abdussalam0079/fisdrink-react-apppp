import type { Metadata } from "next";
import Storefront from "@/components/Storefront";

export const metadata: Metadata = {
  title: "Fizzi | Feel-good sparkling soda",
  description:
    "Meet Fizzi: bright, feel-good sparkling soda in five delicious flavors.",
};

export default function Home() {
  return <Storefront />;
}
