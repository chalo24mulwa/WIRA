import { z } from "zod";
import { normalizePhone } from "@/lib/phone";

export const registerSchema = z
  .object({
    name: z.string().min(2, "Name is too short").max(100),
    email: z.string().email("Enter a valid email"),
    phone: z
      .string()
      .min(7, "Enter a valid Kenyan phone number")
      .max(20)
      .refine((value) => normalizePhone(value) !== null, {
        message: "Enter a valid Kenyan phone number (07xx xxx xxx or +254…)",
      }),
    password: z.string().min(6, "Password must be at least 6 characters"),
    role: z.enum(["CUSTOMER", "PROFESSIONAL"]),
    accountKind: z.enum(["INDIVIDUAL", "COMPANY"]),
    companyName: z.string().min(2).max(150).optional().or(z.literal("")),
    county: z.string().min(2).optional().or(z.literal("")),
  })
  .refine(
    (data) => data.accountKind !== "COMPANY" || (data.companyName && data.companyName.trim().length >= 2),
    { message: "Company name is required for a company account", path: ["companyName"] }
  );

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const verifyAccountSchema = z
  .object({
    userId: z.string().min(1),
    // Verifying either channel is enough to activate the account — the
    // customer picks one (email or WhatsApp) rather than confirming both.
    emailCode: z.string().length(6).optional(),
    phoneCode: z.string().length(6).optional(),
  })
  .refine((data) => data.emailCode || data.phoneCode, {
    message: "Enter the verification code.",
    path: ["emailCode"],
  });

export const resendCodeSchema = z.object({
  userId: z.string().min(1),
  purpose: z.enum(["EMAIL_VERIFY", "PHONE_VERIFY"]),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

export const resetPasswordSchema = z.object({
  email: z.string().email(),
  code: z.string().length(6),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const googleSetPhoneSchema = z.object({
  userId: z.string().min(1),
  phone: z
    .string()
    .min(7, "Enter a valid Kenyan phone number")
    .refine((value) => normalizePhone(value) !== null, {
      message: "Enter a valid Kenyan phone number (07xx xxx xxx or +254…)",
    }),
});

export const requestContactChangeSchema = z.object({
  email: z.string().email().optional(),
  phone: z.string().optional(),
});

export const confirmContactChangeSchema = z.object({
  purpose: z.enum(["EMAIL_CHANGE", "PHONE_CHANGE"]),
  code: z.string().length(6),
});

export const serviceRequestSchema = z.object({
  categoryId: z.string().min(1),
  description: z.string().min(10, "Please describe the job in more detail").max(2000),
  county: z.string().min(2),
  town: z.string().optional().or(z.literal("")),
  countyId: z.string().optional(),
  constituencyId: z.string().optional(),
  townId: z.string().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  photoUrls: z.array(z.string()).max(6).optional(),
  budgetAmount: z.number().positive().optional(),
  budgetMethod: z.enum(["PER_HOUR", "PER_JOB"]).optional(),
});

export const quotationSchema = z
  .object({
    amount: z.number().positive("Enter a valid amount").optional(),
    pricingMethod: z.enum(["PER_HOUR", "PER_JOB", "OPEN"]),
    estimatedCompletion: z.string().max(200).optional().or(z.literal("")),
    message: z.string().max(1000).optional().or(z.literal("")),
  })
  .refine((data) => data.pricingMethod === "OPEN" || typeof data.amount === "number", {
    message: "Enter a valid amount",
    path: ["amount"],
  });

export const serviceAreaSchema = z.object({
  countyId: z.string().min(1),
  constituencyId: z.string().optional(),
  townId: z.string().optional(),
});

export const professionalProfileSchema = z.object({
  bio: z.string().max(2000).optional().or(z.literal("")),
  county: z.string().min(2),
  town: z.string().optional().or(z.literal("")),
  countyId: z.string().optional(),
  constituencyId: z.string().optional(),
  townId: z.string().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  serviceRadiusKm: z.number().min(1).max(200).optional(),
  categoryIds: z.array(z.string()).min(1, "Select at least one category"),
  specializationIds: z.array(z.string()).optional(),
  experienceYears: z.number().int().min(0).max(80).optional(),
  availabilityType: z.enum(["CASUAL", "HOURLY", "DAILY", "PER_JOB", "CONTRACT"]).optional(),
  serviceAreas: z.array(serviceAreaSchema).max(20).optional(),
});

export const professionSuggestionSchema = z.object({
  type: z.enum(["PROFESSION", "SKILL"]),
  name: z.string().min(2, "Enter a name").max(150),
  subcategoryId: z.string().optional(),
  professionId: z.string().optional(),
  note: z.string().max(500).optional().or(z.literal("")),
});

export const suggestionReviewSchema = z.object({
  status: z.enum(["APPROVED", "REJECTED"]),
  reviewNote: z.string().max(500).optional().or(z.literal("")),
});

export const mainCategorySchema = z.object({
  code: z.string().min(1).max(5),
  name: z.string().min(2).max(150),
  icon: z.string().max(50).optional().or(z.literal("")),
  sortOrder: z.number().int().optional(),
});

export const subcategorySchema = z.object({
  mainCategoryId: z.string().min(1),
  name: z.string().min(2).max(150),
  sortOrder: z.number().int().optional(),
});

export const professionSchema = z.object({
  name: z.string().min(2).max(150),
  subcategoryId: z.string().min(1),
  requiresVerification: z.boolean().optional(),
});

export const skillSchema = z.object({
  name: z.string().min(2).max(150),
  categoryId: z.string().min(1),
});

export const countySchema = z.object({
  name: z.string().min(2).max(100),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
});

export const constituencySchema = z.object({
  countyId: z.string().min(1),
  name: z.string().min(2).max(100),
});

export const townSchema = z.object({
  countyId: z.string().min(1),
  constituencyId: z.string().optional(),
  name: z.string().min(2).max(100),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
});

export const neighbourhoodSchema = z.object({
  townId: z.string().min(1),
  name: z.string().min(2).max(100),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
});

export const searchSynonymSchema = z.object({
  phrase: z.string().min(2).max(100),
  professionNames: z.array(z.string()).min(1, "List at least one profession this phrase should match"),
});

export const hiringRequestSchema = z.object({
  employmentType: z.enum(["CONTRACT", "PERMANENT"]),
  jobTitle: z.string().min(2, "Enter a job title").max(150),
  jobDescription: z.string().min(10, "Describe the job in more detail").max(3000),
  numberRequired: z.number().int().min(1).max(500),
  workLocationCounty: z.string().min(2),
  workLocationTown: z.string().max(100).optional().or(z.literal("")),
  workLocationCountyId: z.string().optional(),
  workLocationConstituencyId: z.string().optional(),
  workLocationTownId: z.string().optional(),
  salaryOrPayment: z.string().min(1, "Enter the salary or agreed payment").max(200),
  workingHours: z.string().max(100).optional().or(z.literal("")),
  startDate: z.string().optional().or(z.literal("")),
  contractDurationDays: z.number().int().min(1).max(3650).optional(),
  requiredQualifications: z.string().max(1000).optional().or(z.literal("")),
  additionalInstructions: z.string().max(1000).optional().or(z.literal("")),
  professionalIds: z.array(z.string()).min(1, "Select at least one professional"),
});

export const agencyWorkerCreateSchema = z.object({
  name: z.string().min(2, "Name is too short").max(100),
  email: z.string().email("Enter a valid email"),
  phone: z.string().min(7).max(20).optional().or(z.literal("")),
  county: z.string().min(2),
  town: z.string().optional().or(z.literal("")),
  countyId: z.string().optional(),
  constituencyId: z.string().optional(),
  townId: z.string().optional(),
  bio: z.string().max(2000).optional().or(z.literal("")),
  categoryIds: z.array(z.string()).min(1, "Select at least one category"),
  specializationIds: z.array(z.string()).optional(),
  experienceYears: z.number().int().min(0).max(80).optional(),
  availabilityType: z.enum(["CASUAL", "HOURLY", "DAILY", "PER_JOB", "CONTRACT"]).optional(),
  serviceAreas: z.array(serviceAreaSchema).max(20).optional(),
});

export const affiliateApplySchema = z.object({
  name: z.string().min(2, "Name is too short").max(100),
  businessName: z.string().max(150).optional().or(z.literal("")),
  accountKind: z.enum(["INDIVIDUAL", "COMPANY"]),
  email: z.string().email("Enter a valid email"),
  phone: z
    .string()
    .min(7, "Enter a valid Kenyan phone number")
    .refine((value) => normalizePhone(value) !== null, {
      message: "Enter a valid Kenyan phone number (07xx xxx xxx or +254…)",
    }),
  payoutPhone: z
    .string()
    .min(7, "Enter a valid Kenyan M-Pesa number")
    .refine((value) => normalizePhone(value) !== null, {
      message: "Enter a valid Kenyan M-Pesa number (07xx xxx xxx or +254…)",
    }),
  county: z.string().min(2, "Select your county"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const affiliateApplyExistingSchema = z.object({
  payoutPhone: z
    .string()
    .min(7, "Enter a valid Kenyan M-Pesa number")
    .refine((value) => normalizePhone(value) !== null, {
      message: "Enter a valid Kenyan M-Pesa number (07xx xxx xxx or +254…)",
    }),
});

export const affiliatePayoutSchema = z.object({
  method: z.enum(["MPESA", "MANUAL"]),
  commissionIds: z.array(z.string()).min(1, "Select at least one commission to pay out"),
  note: z.string().max(500).optional().or(z.literal("")),
  clientReference: z.string().min(1),
});

export const campaignSchema = z.object({
  name: z.string().min(2, "Enter a campaign name").max(100),
  slug: z
    .string()
    .min(2)
    .max(60)
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and hyphens only"),
  description: z.string().max(500).optional().or(z.literal("")),
  commissionOverride: z.number().int().min(0).optional(),
});

export const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(1000).optional().or(z.literal("")),
});
