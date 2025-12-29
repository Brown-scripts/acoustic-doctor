
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Privacy() {
  return (
    <div className="container max-w-4xl py-8 space-y-6">
      <Card className="glass-panel">
        <CardHeader>
          <CardTitle className="text-3xl">Privacy Policy</CardTitle>
          <p className="text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</p>
        </CardHeader>
        <CardContent className="prose prose-slate dark:prose-invert max-w-none space-y-6">
          <section>
            <h2 className="text-2xl font-semibold mb-3">1. Information We Collect</h2>
            <p>We collect information that you provide directly to us, including:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Account information (name, email, profile picture via Google OAuth)</li>
              <li>Audio recordings and analysis data from your diagnostic sessions</li>
              <li>Project and machine configuration data</li>
              <li>Usage metrics and analytics</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-3">2. How We Use Your Information</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>To provide, maintain, and improve our services</li>
              <li>To process and analyze machine diagnostics</li>
              <li>To communicate with you about your account</li>
              <li>To ensure platform security and prevent fraud</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-3">3. Data Storage & Security</h2>
            <p>Your data is stored securely using Firebase with multi-tenant isolation. Each project's data is separated by project_id to ensure complete data isolation.</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-3">4. Data Deletion</h2>
            <p>You have the right to request deletion of your data at any time. Visit your account settings to initiate automated data deletion.</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-3">5. GDPR & CCPA Compliance</h2>
            <p>We comply with GDPR and CCPA regulations. You have the right to:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Access your personal data</li>
              <li>Rectify inaccurate data</li>
              <li>Delete your data</li>
              <li>Export your data</li>
              <li>Opt-out of data processing</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-3">6. Contact Us</h2>
            <p>For privacy-related questions, contact us at: privacy@acousticdoctor.com</p>
          </section>
        </CardContent>
      </Card>
    </div>
  );
}
