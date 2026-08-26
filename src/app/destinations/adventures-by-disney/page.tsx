import type { Metadata } from "next";
import ServicePageTemplate from "@/components/ServicePageTemplate";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata(
  "Adventures by Disney Vacations",
  "Plan Adventures by Disney guided vacations with itinerary guidance, family pacing, and advisor-backed booking support.",
  "/destinations/adventures-by-disney"
);

export default function AdventuresByDisneyPage() {
  return (
    <ServicePageTemplate
      title="Adventures by Disney"
      subtitle="Destination Guide"
      heroDescription="Guided Disney vacation planning for families who want immersive destinations, thoughtful pacing, and elevated service without managing every detail alone."
      included={[
        {
          title: "Itinerary Matching",
          description:
            "Compare Adventures by Disney destinations, trip lengths, and activity levels against your family's travel style.",
        },
        {
          title: "Family Pace Planning",
          description:
            "Set expectations around daily flow, meals, age fit, and downtime before choosing the right guided itinerary.",
        },
        {
          title: "Booking Support",
          description:
            "Coordinate dates, party details, pre/post stays, and next-step planning through advisor-backed support.",
        },
      ]}
      whoItsFor={{
        title: "Families Wanting Guided Disney Travel Beyond the Parks",
        description:
          "Adventures by Disney is a strong fit for travelers who want Disney-level service, local storytelling, and structured activities across domestic or international destinations.",
      }}
      premiumFocus={{
        title: "Adventures by Disney Planning Priorities",
        description: "What to decide early before selecting a guided Disney itinerary",
        items: [
          "Destination and season fit",
          "Trip length and activity level",
          "Age guidance and family readiness",
          "Pre/post stay opportunities",
          "Rooming needs and group logistics",
          "Budget range and availability timing",
        ],
      }}
      cta={{
        title: "Ready to Plan Adventures by Disney?",
        description:
          "Share your destination ideas and traveler details for a guided Disney vacation recommendation.",
        primaryButtonText: "Start Planning",
        primaryButtonLink:
          "/contact?source=destination-adventures-by-disney&destination=Adventures%20by%20Disney&tripType=families",
      }}
    />
  );
}
