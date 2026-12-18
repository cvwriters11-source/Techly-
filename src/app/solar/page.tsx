import type { Metadata } from "next";
import { SolarWelcome } from "@/components/solar/solar-welcome";

export const metadata: Metadata = {
  title: "Solar System Installation",
  description:
    "A walk through a Techly solar installation: the crew in uniform, from loading the panels to fastening them on the roof.",
};

export default function SolarPage() {
  return <SolarWelcome />;
}
