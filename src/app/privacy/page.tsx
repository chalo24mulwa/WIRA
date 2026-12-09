import type { Metadata } from "next";
import { StaticPage } from "@/components/StaticPage";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <StaticPage title="Privacy Policy" subtitle="Last updated: December 2026">
      <p>
        This policy covers both wirra.co.ke and the NikoWirra mobile and
        desktop apps, which share the same account, data and backend — there
        is no separate app-only account or database.
      </p>
      <p>
        We collect the information you provide when registering, such as your
        name, email, phone number and location, along with service requests,
        quotations and bookings you create, so that the marketplace can
        connect customers and professionals effectively.
      </p>
      <h2>Location data</h2>
      <p>
        With your permission, we use your device&apos;s GPS location to show
        you nearby professionals and to help professionals discover nearby
        requests. You can decline location access and search manually by
        county instead.
      </p>
      <h2>Payments</h2>
      <p>
        Wallet top-ups and subscription payments are processed through
        Safaricom M-Pesa. We receive the M-Pesa phone number you provide and
        the payment confirmation (amount, receipt number, status) to credit
        your wallet — we never see or store your M-Pesa PIN.
      </p>
      <h2>Push notifications (app only)</h2>
      <p>
        If you use the NikoWirra Android app, we store a device token
        (via Firebase Cloud Messaging) so we can deliver notifications about
        your requests, messages and bookings. You can disable notifications
        in your device settings at any time.
      </p>
      <h2>Crash and diagnostic data (app only)</h2>
      <p>
        The NikoWirra Android app uses Firebase Crashlytics to report crashes
        and errors, which may include device model, OS version and a
        technical error trace, so we can fix problems. This diagnostic data
        is not linked to your profile content.
      </p>
      <h2>Data sharing</h2>
      <p>
        Profile details relevant to a booking (such as name and phone number)
        are shared between the customer and the professional involved in that
        booking. We do not sell your personal data to third parties.
      </p>
    </StaticPage>
  );
}
