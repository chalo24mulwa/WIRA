import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import {
  Bookmark,
  Briefcase,
  Building2,
  ClipboardList,
  LayoutDashboard,
  Link2,
  ListChecks,
  Mail,
  Megaphone,
  MessageCircle,
  Plus,
  Search,
  Settings,
  User,
  Users,
  Wallet,
} from "lucide-react";
import { IncomingRequestAlert } from "@/components/dashboard/IncomingRequestAlert";
import { QuotationPopupAlert } from "@/components/dashboard/QuotationPopupAlert";
import { DashboardNav } from "@/components/dashboard/DashboardNav";

type AttachedAffiliateStatus = "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED" | null;

/** Affiliate nav entries for a Customer/Professional account that has (or could apply for) an affiliate profile attached to it. */
function affiliateAddonLinks(status: AttachedAffiliateStatus) {
  if (status === "APPROVED") {
    return [
      { href: "/dashboard/affiliate", label: "Affiliate Overview", icon: Megaphone },
      { href: "/dashboard/affiliate/referrals", label: "My Referrals", icon: Link2 },
      { href: "/dashboard/affiliate/payouts", label: "Affiliate Payouts", icon: Wallet },
      { href: "/dashboard/affiliate/resources", label: "Marketing Resources", icon: Megaphone },
    ];
  }
  if (status) {
    return [{ href: "/dashboard/affiliate", label: "Affiliate Program", icon: Megaphone }];
  }
  return [{ href: "/dashboard/affiliate", label: "Become an Affiliate", icon: Megaphone }];
}

function customerLinks(accountKind: "INDIVIDUAL" | "COMPANY", affiliateStatus: AttachedAffiliateStatus) {
  return [
    { href: "/dashboard/customer", label: "Overview", icon: LayoutDashboard },
    { href: "/search", label: "Find Professionals", icon: Search },
    { href: "/dashboard/customer/hire", label: accountKind === "COMPANY" ? "Hire Workers" : "Hire", icon: Briefcase },
    { href: "/dashboard/customer/hiring-requests", label: "My Hiring Requests", icon: ClipboardList },
    { href: "/dashboard/customer/requests/new", label: "New Service Request", icon: ClipboardList },
    { href: "/dashboard/customer/bookings", label: "My Bookings", icon: ListChecks },
    { href: "/dashboard/customer/saved", label: "Saved Professionals", icon: Bookmark },
    { href: "/dashboard/customer/wallet", label: "WIRRA Coins Wallet", icon: Wallet },
    { href: "/dashboard/customer/messages", label: "Messages", icon: MessageCircle },
    ...(accountKind === "COMPANY"
      ? [{ href: "/dashboard/customer/company-profile", label: "Company Profile", icon: Building2 }]
      : []),
    ...affiliateAddonLinks(affiliateStatus),
    { href: "/dashboard/customer/settings", label: "Account Settings", icon: Settings },
  ];
}

function professionalLinks(accountKind: "INDIVIDUAL" | "COMPANY", affiliateStatus: AttachedAffiliateStatus) {
  return [
    { href: "/dashboard/professional", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/professional/requests", label: "Nearby Requests", icon: ClipboardList },
    { href: "/dashboard/professional/hiring-invitations", label: "Hiring Invitations", icon: Mail },
    { href: "/dashboard/professional/bookings", label: "My Bookings", icon: ListChecks },
    { href: "/dashboard/professional/messages", label: "Messages", icon: MessageCircle },
    { href: "/dashboard/professional/profile", label: "My Profile", icon: User },
    { href: "/dashboard/professional/subscription", label: "Subscription", icon: Wallet },
    ...(accountKind === "COMPANY"
      ? [
          { href: "/dashboard/professional/workers", label: "Worker Management", icon: Users },
          { href: "/dashboard/professional/company-profile", label: "Agency Profile", icon: Building2 },
        ]
      : []),
    ...affiliateAddonLinks(affiliateStatus),
    { href: "/dashboard/professional/settings", label: "Account Settings", icon: Settings },
  ];
}

function affiliateLinks() {
  return [
    { href: "/dashboard/affiliate", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/affiliate/referrals", label: "My Referrals", icon: Link2 },
    { href: "/dashboard/affiliate/payouts", label: "Payouts", icon: Wallet },
    { href: "/dashboard/affiliate/resources", label: "Marketing Resources", icon: Megaphone },
    { href: "/dashboard/affiliate/settings", label: "Account Settings", icon: Settings },
  ];
}

const ROLE_LABEL: Record<string, Record<string, string>> = {
  CUSTOMER: { INDIVIDUAL: "Individual Customer", COMPANY: "Company Customer" },
  PROFESSIONAL: { INDIVIDUAL: "Individual Professional", COMPANY: "Company / Agency" },
  AFFILIATE: { INDIVIDUAL: "Individual Affiliate", COMPANY: "Agency Affiliate" },
};

export default async function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  const session = await getSession();
  if (!session) redirect("/login");

  const attachedAffiliate =
    session.role === "CUSTOMER" || session.role === "PROFESSIONAL"
      ? await prisma.affiliate.findUnique({ where: { userId: session.userId }, select: { status: true } })
      : null;

  const links =
    session.role === "PROFESSIONAL"
      ? professionalLinks(session.accountKind, attachedAffiliate?.status ?? null)
      : session.role === "AFFILIATE"
      ? affiliateLinks()
      : customerLinks(session.accountKind, attachedAffiliate?.status ?? null);

  const HeaderIcon =
    session.role === "AFFILIATE"
      ? Megaphone
      : session.accountKind === "COMPANY"
      ? Users
      : session.role === "PROFESSIONAL"
      ? Briefcase
      : User;

  const navItems = links.map((link) => ({
    href: link.href,
    label: link.label,
    icon: <link.icon size={16} />,
  }));

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:px-8">
      <DashboardNav
        items={navItems}
        userName={session.name}
        roleLabel={ROLE_LABEL[session.role]?.[session.accountKind]}
        headerIcon={<HeaderIcon size={18} />}
        switchTo={
          session.role === "CUSTOMER" ? "PROFESSIONAL" : session.role === "PROFESSIONAL" ? "CUSTOMER" : undefined
        }
      />

      <div className="min-w-0 flex-1">
        {session.role === "CUSTOMER" && (
          <div className="mb-4 flex justify-end">
            <Link
              href="/dashboard/customer/requests/new"
              className="flex items-center gap-1.5 rounded-full wira-gradient-cta px-4 py-2 text-sm font-semibold text-navy shadow-sm hover:opacity-90"
            >
              <Plus size={16} />
              New Request
            </Link>
          </div>
        )}
        {children}
      </div>

      {session.role === "PROFESSIONAL" && <IncomingRequestAlert />}
      {session.role === "CUSTOMER" && <QuotationPopupAlert />}
    </div>
  );
}
