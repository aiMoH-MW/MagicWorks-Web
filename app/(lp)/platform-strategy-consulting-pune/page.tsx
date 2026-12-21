import LandingV3, { landingMetadata } from "@/components/landing3/LandingV3";

const SLUG = "platform-strategy-consulting-pune";
export const metadata = landingMetadata(SLUG);

export default function Page() {
  return <LandingV3 slug={SLUG} />;
}
