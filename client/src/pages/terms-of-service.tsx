
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText } from "lucide-react";

export default function TermsOfService() {
  return (
    <div className="container max-w-4xl py-8 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <FileText className="h-8 w-8 text-primary" />
          Terms of Service
        </h1>
        <p className="text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</p>
      </div>

      <Card className="glass-panel">
        <CardContent className="space-y-4 text-sm pt-6">
          <section>
            <h3 className="font-semibold mb-2">1. Acceptance of Terms</h3>
            <p className="text-muted-foreground">
              By using Acoustic Doctor, you agree to these terms. This is a diagnostic tool and should not
              replace professional maintenance inspections.
            </p>
          </section>

          <section>
            <h3 className="font-semibold mb-2">2. Service Description</h3>
            <p className="text-muted-foreground">
              Acoustic Doctor provides AI-powered analysis of machinery sounds. Results are probabilistic
              and should be validated by qualified technicians.
            </p>
          </section>

          <section>
            <h3 className="font-semibold mb-2">3. User Responsibilities</h3>
            <ul className="list-disc pl-6 space-y-1 text-muted-foreground">
              <li>Provide accurate machine information</li>
              <li>Follow safety protocols when recording audio</li>
              <li>Not use the service for life-critical systems without human oversight</li>
              <li>Maintain confidentiality of your account credentials</li>
            </ul>
          </section>

          <section>
            <h3 className="font-semibold mb-2">4. Limitation of Liability</h3>
            <p className="text-muted-foreground">
              We are not liable for damages resulting from incorrect diagnoses, service outages,
              or user decisions based on AI recommendations. Maximum liability is limited to
              the subscription fees paid in the last 12 months.
            </p>
          </section>

          <section>
            <h3 className="font-semibold mb-2">5. Subscription & Payments</h3>
            <p className="text-muted-foreground">
              Subscriptions auto-renew monthly. You can cancel anytime. Refunds available within
              30 days of initial purchase only.
            </p>
          </section>

          <section>
            <h3 className="font-semibold mb-2">6. Intellectual Property</h3>
            <p className="text-muted-foreground">
              You retain ownership of uploaded audio. We retain rights to anonymized, aggregated
              data for model training.
            </p>
          </section>
        </CardContent>
      </Card>
    </div>
  );
}
