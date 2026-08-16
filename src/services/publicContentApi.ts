import { z } from "zod";
import { apiRequest } from "@/services/http";
import { plannerResultSchema } from "@/services/travelApi";

const linkSchema = z.object({ label: z.string(), href: z.string() });
const sectionSchema = z.object({ eyebrow: z.string(), title: z.string(), description: z.string() });

const siteSchema = z.object({
  navigation: z.array(linkSchema),
  footerGroups: z.array(z.object({ title: z.string(), links: z.array(linkSchema) })),
  tagline: z.string(),
  copyright: z.string(),
  contactEmail: z.string(),
});

const homeSchema = z.object({
  hero: z.object({
    eyebrow: z.string(), title: z.string(), accent: z.string(), description: z.string(),
    image: z.url(), imageAlt: z.string(), trustSignals: z.array(z.string()), featureImages: z.array(z.url()),
  }),
  destinations: sectionSchema,
  experiences: sectionSchema,
  planner: z.object({
    eyebrow: z.string(), title: z.string(), description: z.string(), image: z.url(),
    previewTitle: z.string(), previewMeta: z.string(), previewItems: z.array(z.string()),
    benefits: z.array(z.string()), cta: linkSchema,
  }),
  itineraries: sectionSchema,
  nearby: sectionSchema,
  featuredDestinationQueries: z.array(z.string()),
});

const testimonialSchema = z.object({
  id: z.string(), name: z.string(), role: z.string(), avatar: z.url(), quote: z.string(), trip: z.string(),
});

const newsletterSchema = z.object({
  eyebrow: z.string(), title: z.string(), description: z.string(), privacyNotice: z.string(),
});

const aboutSchema = z.object({
  eyebrow: z.string(), title: z.string(), description: z.string(), heroImages: z.array(z.url()),
  purposeEyebrow: z.string(), purposeTitle: z.string(), purposeDescription: z.string(),
  principles: z.array(z.object({ title: z.string(), description: z.string() })),
  teamEyebrow: z.string(), teamTitle: z.string(), teamDescription: z.string(), teamImage: z.url(),
  stats: z.array(z.object({ value: z.string(), label: z.string() })),
  reasonsEyebrow: z.string(), reasonsTitle: z.string(), reasons: z.array(z.string()),
});

const bootstrapSchema = z.object({
  site: siteSchema,
  home: homeSchema,
  testimonials: z.array(testimonialSchema),
  newsletter: newsletterSchema,
  about: aboutSchema,
});

export const curatedItinerarySchema = z.object({
  slug: z.string(), image: z.url(), tags: z.array(z.string()), itinerary: plannerResultSchema, publishedAt: z.string(),
});
const itineraryCollectionSchema = z.object({ items: z.array(curatedItinerarySchema) });

export type PublicBootstrap = z.infer<typeof bootstrapSchema>;
export type CuratedItinerary = z.infer<typeof curatedItinerarySchema>;

export const publicContentApi = {
  bootstrap: () => apiRequest("/public/bootstrap", bootstrapSchema),
  itineraries: () => apiRequest("/public/itineraries", itineraryCollectionSchema),
  itinerary: (slug: string) => apiRequest(`/public/itineraries/${encodeURIComponent(slug)}`, curatedItinerarySchema),
  subscribe: (email: string) => apiRequest(
    "/public/newsletter/subscriptions",
    z.object({ subscribed: z.boolean() }),
    { method: "POST", body: JSON.stringify({ email }) },
  ),
};
