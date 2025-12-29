
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield } from "lucide-react";

export default function PrivacyPolicy() {
  return (
    <div className="container max-w-4xl py-8 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Shield className="h-8 w-8 text-primary" />
          Privacy Policy
        </h1>
        <p className="text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</p>
      </div>

      <Card className="glass-panel">
        <CardHeader>
          <CardTitle>Data Collection & Usage</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <section>
            <h3 className="font-semibold mb-2">Information We Collect</h3>
            <ul className="list-disc pl-6 space-y-1 text-muted-foreground">
              <li>Audio recordings for machine diagnostics (processed locally when possible)</li>
              <li>Machine scan results and analysis history</li>
              <li>Account information (email, name)</li>
              <li>Usage analytics and performance metrics</li>
            </ul>
          </section>

          <section>
            <h3 className="font-semibold mb-2">How We Use Your Data</h3>
            <ul className="list-disc pl-6 space-y-1 text-muted-foreground">
              <li>Provide AI-powered diagnostic services</li>
              <li>Improve algorithm accuracy and performance</li>
              <li>Send service updates and maintenance alerts</li>
              <li>Comply with legal obligations</li>
            </ul>
          </section>

          <section>
            <h3 className="font-semibold mb-2">Data Storage & Security</h3>
            <p className="text-muted-foreground">
              All data is encrypted at rest and in transit. Audio files are processed locally when possible
              and deleted from servers after 30 days. Scan results are retained for historical analysis
              unless you request deletion.
            </p>
          </section>

          <section>
            <h3 className="font-semibold mb-2">Your Rights (GDPR/CCPA)</h3>
            <ul className="list-disc pl-6 space-y-1 text-muted-foreground">
              <li>Right to access your data</li>
              <li>Right to deletion (see Account Settings)</li>
              <li>Right to data portability</li>
              <li>Right to opt-out of marketing communications</li>
            </ul>
          </section>

          <section>
            <h3 className="font-semibold mb-2">Third-Party Services</h3>
            <p className="text-muted-foreground">
              We use Firebase (Google) for authentication, Anthropic Claude for AI processing,
              and PayPal for payments. Each service has its own privacy policy.
            </p>
          </section>
        </CardContent>
      </Card>
    </div>
  );
}
