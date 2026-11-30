import { ProfessionalCard } from "@/components/ProfessionalCard";

type Professional = {
  id: string;
  bio: string | null;
  county: string;
  town: string | null;
  isOnline: boolean;
  verified: boolean;
  ratingAvg: number;
  ratingCount: number;
  experienceYears: number | null;
  availabilityType: string | null;
  user: { name: string };
  categories: { category: { name: string } }[];
};

export function RecentlyJoined({ professionals }: { professionals: Professional[] }) {
  if (professionals.length === 0) return null;

  return (
    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {professionals.map((p) => (
        <ProfessionalCard
          key={p.id}
          pro={{
            id: p.id,
            name: p.user.name,
            bio: p.bio,
            county: p.county,
            town: p.town,
            isOnline: p.isOnline,
            verified: p.verified,
            ratingAvg: p.ratingAvg,
            ratingCount: p.ratingCount,
            categories: p.categories.map((c) => c.category.name),
            experienceYears: p.experienceYears,
            availabilityType: p.availabilityType,
          }}
        />
      ))}
    </div>
  );
}
