import LandingV3, { landingMetadata } from "@/components/landing3/LandingV3";

const SLUG = "portal-marketplace-lms-development-pune";
export const metadata = landingMetadata(SLUG);

export default function Page() {
  return <LandingV3 slug={SLUG} />;
}
