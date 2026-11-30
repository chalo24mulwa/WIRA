// Full A-R service-category taxonomy used to seed MainCategory / Subcategory
// / ServiceCategory ("Profession") rows. This is the *initial* directory per
// the product spec, not a restriction — admins can add more via the admin
// CRUD UI and the profession-suggestion workflow without a deploy.
//
// Where the same real-world role appears in more than one main category in
// the source spec (e.g. "welders" under both Construction and Automotive),
// each occurrence is named distinctly here (e.g. "Construction Welders &
// Metal Fabricators" vs "Vehicle Welders & Fabricators") so every profession
// slug stays globally unique while preserving every named role from the spec.

export interface TaxonomyProfessionSeed {
  name: string;
  requiresVerification?: boolean;
}

export interface TaxonomySubcategorySeed {
  name: string;
  professions: TaxonomyProfessionSeed[];
}

export interface TaxonomyMainCategorySeed {
  code: string;
  name: string;
  icon: string;
  subcategories: TaxonomySubcategorySeed[];
}

export const WIRRA_TAXONOMY: TaxonomyMainCategorySeed[] = [
  {
    code: "A",
    name: "Building, Construction & Civil Works",
    icon: "HardHat",
    subcategories: [
      {
        name: "Engineering & Design",
        professions: [
          { name: "Civil Engineers" },
          { name: "Structural Engineers" },
          { name: "Architects" },
          { name: "Quantity Surveyors" },
        ],
      },
      {
        name: "Construction Management",
        professions: [
          { name: "Building Contractors" },
          { name: "Site Supervisors" },
          { name: "Construction Project Managers" },
        ],
      },
      {
        name: "Masonry & Concrete Works",
        professions: [
          { name: "Masons" },
          { name: "Bricklayers" },
          { name: "Stone Masons" },
          { name: "Concrete Workers" },
        ],
      },
      {
        name: "Plastering, Tiling & Finishing",
        professions: [
          { name: "General Fundis" },
          { name: "Plasterers" },
          { name: "Tilers" },
          { name: "Terrazzo Installers" },
        ],
      },
      {
        name: "Carpentry & Joinery",
        professions: [
          { name: "Carpenters" },
          { name: "Joiners" },
          { name: "Cabinet Makers" },
          { name: "Furniture Makers" },
        ],
      },
      {
        name: "Roofing & Ceiling",
        professions: [
          { name: "Roofers" },
          { name: "Ceiling Installers" },
          { name: "Gypsum Ceiling Specialists" },
        ],
      },
      {
        name: "Painting & Decorating",
        professions: [
          { name: "Painters" },
          { name: "Decorators" },
          { name: "Wallpaper Installers" },
        ],
      },
      {
        name: "Structural Welding & Steel Works",
        professions: [
          { name: "Construction Welders & Metal Fabricators" },
          { name: "Steel Fixers" },
        ],
      },
      {
        name: "Earthworks & Road Construction",
        professions: [
          { name: "Road Construction Workers" },
          { name: "Paving Installers" },
          { name: "Demolition Workers" },
          { name: "General Construction Labourers" },
        ],
      },
      {
        name: "Water & Ground Works (Construction)",
        professions: [
          { name: "Borehole Drillers (Construction)" },
          { name: "Waterproofing Specialists" },
        ],
      },
    ],
  },
  {
    code: "B",
    name: "Electrical, Electronics & Renewable Energy",
    icon: "Zap",
    subcategories: [
      {
        name: "Electrical Installation & Engineering",
        professions: [
          { name: "Domestic Electricians" },
          { name: "Industrial Electricians" },
          { name: "Electrical Engineers & Technicians" },
        ],
      },
      {
        name: "Solar & Renewable Energy",
        professions: [
          { name: "Solar PV Technicians & Installers" },
          { name: "Inverter & Battery Technicians" },
          { name: "Generator Technicians" },
        ],
      },
      {
        name: "Security Electronics",
        professions: [
          { name: "CCTV Installers & Technicians" },
          { name: "Electric Fence Installers" },
        ],
      },
      {
        name: "Electronics & Appliance Repair",
        professions: [
          { name: "Appliance Repair Technicians" },
          { name: "TV, Radio & Audio Technicians" },
          { name: "Phone Repair Technicians" },
          { name: "Refrigeration & AC Technicians" },
        ],
      },
    ],
  },
  {
    code: "C",
    name: "Plumbing, Water & Sanitation",
    icon: "Droplets",
    subcategories: [
      {
        name: "Plumbing Services",
        professions: [
          { name: "Residential Plumbers" },
          { name: "Commercial Plumbers" },
          { name: "Pipe Fitters" },
          { name: "Drainage & Sewer Technicians" },
        ],
      },
      {
        name: "Water Supply & Treatment",
        professions: [
          { name: "Water Pump Technicians" },
          { name: "Borehole Technicians" },
          { name: "Water Tank Installers" },
          { name: "Water Treatment Specialists" },
          { name: "Irrigation System Installers" },
        ],
      },
      {
        name: "Sanitation",
        professions: [
          { name: "Septic Tank & Bio-Digester Technicians" },
          { name: "Gutter Installers & Roof Drainage Specialists" },
        ],
      },
    ],
  },
  {
    code: "D",
    name: "Automotive, Transport & Mechanical Services",
    icon: "Car",
    subcategories: [
      {
        name: "Vehicle Repair & Maintenance",
        professions: [
          { name: "Motor Vehicle Mechanics" },
          { name: "Auto Electricians" },
          { name: "Vehicle Diagnostic Technicians" },
          { name: "Diesel Mechanics" },
          { name: "Heavy Commercial Vehicle Mechanics" },
        ],
      },
      {
        name: "Bodywork & Detailing",
        professions: [
          { name: "Panel Beaters & Spray Painters" },
          { name: "Car Detailers & Cleaners" },
          { name: "Tyre Technicians & Wheel Alignment Specialists" },
        ],
      },
      {
        name: "Specialized Vehicles & Equipment",
        professions: [
          { name: "Motorbike & Tuk-Tuk Mechanics" },
          { name: "Auto AC Technicians" },
          { name: "Vehicle Recovery & Towing Operators" },
          { name: "Vehicle Welders & Fabricators" },
          { name: "Forklift & Machine Operators" },
        ],
      },
      {
        name: "Transport Services",
        professions: [{ name: "Drivers & Chauffeurs" }],
      },
    ],
  },
  {
    code: "E",
    name: "Cleaning, Domestic & Home Services",
    icon: "Sparkles",
    subcategories: [
      {
        name: "Cleaning Services",
        professions: [
          { name: "House & Office Cleaners" },
          { name: "Deep-Cleaning Specialists" },
          { name: "Sofa, Carpet & Mattress Cleaners" },
          { name: "Laundry & Ironing Services" },
        ],
      },
      {
        name: "Domestic Help & Care",
        professions: [
          { name: "Housekeepers & Domestic Workers" },
          { name: "Nannies & Babysitters" },
          { name: "Caregivers & Elderly-Care Assistants" },
        ],
      },
      {
        name: "Outdoor & Property Care",
        professions: [
          { name: "Gardeners & Groundskeepers" },
          { name: "Pest Control & Fumigation Technicians" },
          { name: "Pool Cleaners & Maintenance Workers" },
          { name: "Waste Collection Workers" },
        ],
      },
      {
        name: "Relocation Services",
        professions: [{ name: "House Movers & Relocation Assistants" }],
      },
    ],
  },
  {
    code: "F",
    name: "ICT, Technology & Digital Services",
    icon: "Monitor",
    subcategories: [
      {
        name: "Software & Web Development",
        professions: [
          { name: "Software Developers & Programmers" },
          { name: "Web Designers & Developers" },
          { name: "Mobile App Developers" },
          { name: "UI/UX Designers" },
        ],
      },
      {
        name: "IT Infrastructure & Support",
        professions: [
          { name: "IT Support Technicians" },
          { name: "Network Administrators & Engineers" },
          { name: "Cybersecurity Specialists" },
          { name: "Database Administrators" },
          { name: "Computer Repair Technicians" },
        ],
      },
      {
        name: "Data & Digital Marketing",
        professions: [
          { name: "Data Analysts & Data Entry Clerks" },
          { name: "Digital Marketers & SEO Specialists" },
          { name: "Social Media Managers" },
        ],
      },
      {
        name: "Creative Digital Services",
        professions: [
          { name: "Graphic Designers" },
          { name: "Content Creators & Virtual Assistants" },
          { name: "Photo & Video Editors" },
        ],
      },
    ],
  },
  {
    code: "G",
    name: "Professional, Business & Financial Services",
    icon: "Briefcase",
    subcategories: [
      {
        name: "Accounting & Finance",
        professions: [
          { name: "Accountants & Bookkeepers" },
          { name: "Auditors & Tax Consultants" },
          { name: "Financial Advisers" },
        ],
      },
      {
        name: "Business & HR Consulting",
        professions: [
          { name: "Business Consultants" },
          { name: "HR Consultants" },
          { name: "Recruitment Specialists" },
          { name: "Procurement & Logistics Consultants" },
        ],
      },
      {
        name: "Legal & Insurance",
        professions: [
          { name: "Lawyers & Legal Consultants" },
          { name: "Insurance Agents & Brokers" },
        ],
      },
      {
        name: "Engineering Consultancy",
        professions: [{ name: "Engineering Consultants" }],
      },
      {
        name: "Administrative Support",
        professions: [{ name: "Secretaries, Receptionists & Administrative Assistants" }],
      },
    ],
  },
  {
    code: "H",
    name: "Education, Training & Tutoring",
    icon: "GraduationCap",
    subcategories: [
      {
        name: "Academic Tutoring",
        professions: [
          { name: "Primary & Secondary School Tutors" },
          { name: "University & College Tutors" },
          { name: "Mathematics, Science & Language Tutors" },
          { name: "Private Home Tutors" },
        ],
      },
      {
        name: "Skills & Vocational Training",
        professions: [
          { name: "Computer & ICT Trainers" },
          { name: "Vocational Trainers" },
          { name: "Driving Instructors" },
          { name: "Music Instructors" },
        ],
      },
      {
        name: "Coaching & Special Needs",
        professions: [
          { name: "Sports Coaches" },
          { name: "Special-Needs Learning Support" },
        ],
      },
    ],
  },
  {
    code: "I",
    name: "Health, Wellness & Personal Care",
    icon: "HeartPulse",
    subcategories: [
      {
        name: "Regulated Healthcare",
        professions: [
          { name: "Nurses & Qualified Nursing Assistants", requiresVerification: true },
          { name: "Physiotherapists", requiresVerification: true },
          { name: "Occupational Therapists", requiresVerification: true },
          { name: "Nutritionists & Dietitians", requiresVerification: true },
          { name: "Counsellors & Psychologists", requiresVerification: true },
        ],
      },
      {
        name: "Fitness & Wellness",
        professions: [
          { name: "Massage Therapists" },
          { name: "Fitness Trainers & Personal Coaches" },
          { name: "Spa & Wellness Therapists" },
        ],
      },
      {
        name: "Personal Care & Beauty",
        professions: [
          { name: "Hairdressers & Barbers" },
          { name: "Beauticians & Makeup Artists" },
          { name: "Nail Technicians" },
        ],
      },
    ],
  },
  {
    code: "J",
    name: "Hospitality, Catering & Food Services",
    icon: "UtensilsCrossed",
    subcategories: [
      {
        name: "Food Preparation",
        professions: [
          { name: "Chefs & Cooks" },
          { name: "Bakers & Pastry Chefs" },
          { name: "Butchers" },
        ],
      },
      {
        name: "Catering & Events",
        professions: [{ name: "Caterers" }, { name: "Event Catering Teams" }],
      },
      {
        name: "Front of House & Service",
        professions: [
          { name: "Waiters & Waitresses" },
          { name: "Bartenders" },
          { name: "Baristas" },
          { name: "Kitchen Assistants" },
          { name: "Restaurant Supervisors" },
        ],
      },
      {
        name: "Hospitality Support",
        professions: [
          { name: "Hotel Housekeeping Staff" },
          { name: "Food Delivery Personnel" },
        ],
      },
    ],
  },
  {
    code: "K",
    name: "Agriculture, Livestock & Landscaping",
    icon: "Wheat",
    subcategories: [
      {
        name: "Farm Management",
        professions: [{ name: "Farm Managers & Agricultural Consultants" }],
      },
      {
        name: "Farm Labour & Field Work",
        professions: [
          { name: "Farmhands & Casual Farm Labourers" },
          { name: "Tractor Operators" },
          { name: "Ploughing & Land Preparation Workers" },
          { name: "Harvesting & Planting Workers" },
          { name: "Agricultural Irrigation Technicians" },
        ],
      },
      {
        name: "Livestock & Dairy",
        professions: [
          { name: "Dairy Attendants" },
          { name: "Poultry Attendants" },
          { name: "Livestock Keepers" },
          { name: "Veterinary Professionals & Animal Health Assistants", requiresVerification: true },
          { name: "Animal Grooming & Pet Care Providers" },
        ],
      },
      {
        name: "Landscaping & Tree Care",
        professions: [
          { name: "Landscaping & Garden Maintenance Workers" },
          { name: "Tree Pruning & Tree-Felling Specialists" },
        ],
      },
    ],
  },
  {
    code: "L",
    name: "Security & Safety Services",
    icon: "Shield",
    subcategories: [
      {
        name: "Security Personnel",
        professions: [
          { name: "Security Guards" },
          { name: "Private Security Supervisors" },
        ],
      },
      {
        name: "Safety & Fire Protection",
        professions: [
          { name: "Fire Safety Technicians" },
          { name: "Fire Extinguisher Servicing Technicians" },
          { name: "Occupational Health & Safety Consultants" },
          { name: "Safety Equipment Installers" },
        ],
      },
      {
        name: "Access & Alarm Systems",
        professions: [
          { name: "Access Control Technicians" },
          { name: "Alarm System Technicians" },
        ],
      },
    ],
  },
  {
    code: "M",
    name: "Events, Entertainment & Creative Services",
    icon: "PartyPopper",
    subcategories: [
      {
        name: "Event Planning & Coordination",
        professions: [
          { name: "Event Planners & Coordinators" },
          { name: "Event Decorators & Florists" },
        ],
      },
      {
        name: "Entertainment",
        professions: [
          { name: "DJs & MCs" },
          { name: "Musicians, Singers & Performers" },
        ],
      },
      {
        name: "Event Production",
        professions: [
          { name: "Sound & Lighting Technicians" },
          { name: "Tent, Chair & Equipment Installers" },
          { name: "Event Setup & Dismantling Crews" },
        ],
      },
      {
        name: "Event Services",
        professions: [
          { name: "Event Photographers & Videographers" },
          { name: "Event Ushers & Hosts" },
          { name: "Event Makeup Artists & Stylists" },
        ],
      },
    ],
  },
  {
    code: "N",
    name: "Tailoring, Fashion & Craftsmanship",
    icon: "Scissors",
    subcategories: [
      {
        name: "Tailoring & Fashion",
        professions: [
          { name: "Tailors & Dressmakers" },
          { name: "Fashion Designers" },
          { name: "Clothing Alteration Specialists" },
        ],
      },
      {
        name: "Leather & Footwear",
        professions: [
          { name: "Shoemakers & Cobblers" },
          { name: "Leather Workers" },
          { name: "Upholsterers" },
        ],
      },
      {
        name: "Craft & Artisan Work",
        professions: [
          { name: "Embroidery Specialists" },
          { name: "Beadwork & Craft Artisans" },
          { name: "Jewellery Makers" },
          { name: "Furniture Restoration Specialists" },
        ],
      },
    ],
  },
  {
    code: "O",
    name: "Logistics, Warehousing & Delivery",
    icon: "Truck",
    subcategories: [
      {
        name: "Freight & Delivery",
        professions: [
          { name: "Truck & Lorry Drivers" },
          { name: "Couriers & Delivery Riders" },
        ],
      },
      {
        name: "Warehouse Operations",
        professions: [
          { name: "Warehouse Assistants" },
          { name: "Loaders & Offloaders" },
          { name: "Packers & Movers" },
          { name: "Inventory Clerks" },
        ],
      },
      {
        name: "Logistics Coordination",
        professions: [{ name: "Dispatch & Logistics Coordinators" }],
      },
    ],
  },
  {
    code: "P",
    name: "Property, Real Estate & Facilities Management",
    icon: "Building2",
    subcategories: [
      {
        name: "Property Management",
        professions: [
          { name: "Property Managers" },
          { name: "Estate Agents" },
          { name: "Facility Managers" },
          { name: "Property Inspection Assistants" },
        ],
      },
      {
        name: "Building Maintenance",
        professions: [
          { name: "Building Maintenance Technicians" },
          { name: "Caretakers" },
          { name: "Handymen" },
        ],
      },
      {
        name: "Access & Fittings",
        professions: [
          { name: "Locksmiths" },
          { name: "Window & Glass Installers" },
          { name: "Door & Gate Installers" },
        ],
      },
    ],
  },
  {
    code: "Q",
    name: "General Casual Labour & On-Demand Workers",
    icon: "Users",
    subcategories: [
      {
        name: "General & Site Labour",
        professions: [
          { name: "General Labourers" },
          { name: "Construction Helpers" },
          { name: "Site Assistants" },
          { name: "Porters" },
        ],
      },
      {
        name: "Domestic & Outdoor Casual Work",
        professions: [
          { name: "Casual Cleaners" },
          { name: "Gardening Assistants (Casual)" },
          { name: "Car Wash Attendants" },
        ],
      },
      {
        name: "Hospitality & Retail Casual Work",
        professions: [
          { name: "Dishwashers (Casual)" },
          { name: "Stock Arrangement Assistants" },
          { name: "Temporary Shop & Supermarket Staff" },
          { name: "Promotional & Marketing Attendants" },
        ],
      },
      {
        name: "Odd Jobs & Errands",
        professions: [
          { name: "Packing & Packaging Workers" },
          { name: "Handymen & Odd-Job Workers (Casual)" },
          { name: "Errand Runners" },
          { name: "Delivery Assistants (Casual)" },
          { name: "Temporary Office Assistants" },
        ],
      },
    ],
  },
  {
    code: "R",
    name: "Other Skilled Trades & Specialized Services",
    icon: "Settings",
    subcategories: [
      {
        name: "Specialized Fabrication",
        professions: [
          { name: "Aluminium Fabricators" },
          { name: "Sign Writers & Signboard Installers" },
          { name: "Industrial Welding & Fabrication Specialists" },
        ],
      },
      {
        name: "Industrial Technicians",
        professions: [
          { name: "Industrial Machine Operators" },
          { name: "Industrial Maintenance Technicians" },
          { name: "Lift & Escalator Technicians" },
        ],
      },
      {
        name: "Niche Trades",
        professions: [
          { name: "Water Tank Cleaners" },
          { name: "Chimney & Ventilation Technicians" },
          { name: "Specialized Artisans & Technicians" },
        ],
      },
    ],
  },
];

// Maps each legacy ServiceCategory slug (from SERVICE_CATEGORIES in
// constants.ts) onto the new Subcategory it should be filed under, so
// existing professional records join the new tree losslessly without any
// of their IDs, names or slugs changing.
export const LEGACY_CATEGORY_SUBCATEGORY: Record<string, { mainCategoryCode: string; subcategoryName: string }> = {
  plumbing: { mainCategoryCode: "C", subcategoryName: "Plumbing Services" },
  electrical: { mainCategoryCode: "B", subcategoryName: "Electrical Installation & Engineering" },
  carpentry: { mainCategoryCode: "A", subcategoryName: "Carpentry & Joinery" },
  mechanics: { mainCategoryCode: "D", subcategoryName: "Vehicle Repair & Maintenance" },
  masonry: { mainCategoryCode: "A", subcategoryName: "Masonry & Concrete Works" },
  painting: { mainCategoryCode: "A", subcategoryName: "Painting & Decorating" },
  cleaning: { mainCategoryCode: "E", subcategoryName: "Cleaning Services" },
  "gardening-landscaping": { mainCategoryCode: "K", subcategoryName: "Landscaping & Tree Care" },
  "welding-fabrication": { mainCategoryCode: "A", subcategoryName: "Structural Welding & Steel Works" },
  "appliance-repair": { mainCategoryCode: "B", subcategoryName: "Electronics & Appliance Repair" },
  "moving-transport": { mainCategoryCode: "E", subcategoryName: "Relocation Services" },
  "ict-computer-repair": { mainCategoryCode: "F", subcategoryName: "IT Infrastructure & Support" },
};

// A small, generic starter set of skills applied to every newly-seeded
// profession. Admins/professionals extend this over time via the
// profession-suggestion workflow — this is deliberately not an exhaustive,
// invented list.
export const DEFAULT_SKILL_SEEDS = [
  "Emergency Call-Out",
  "New Installation",
  "Repair & Maintenance",
];
