import type { Metadata } from "next";
import { SolarWelcome } from "@/components/solar/solar-welcome";

export const metadata: Metadata = {
  title: "Solar System Installation",
  description:
    "A walk through a Techly solar installation: crews on large commercial roofs and ground-mounted arrays, then the inverter.",
};

export default function SolarPage() {
  return <SolarWelcome />;
}
