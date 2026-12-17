import type { Metadata } from "next";
import { CctvWelcome } from "@/components/cctv/cctv-welcome";

export const metadata: Metadata = {
  title: "CCTV Camera Installation",
  description:
    "A walk through Techly CCTV installation, from site setup to handover, including IP cameras, TPZ solar cameras, and the live view on your phone.",
};

export default function CctvPage() {
  return <CctvWelcome />;
}
