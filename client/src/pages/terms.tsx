
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Terms() {
  return (
    <div className="container max-w-4xl py-8 space-y-6">
      <Card className="glass-panel">
        <CardHeader>
          <CardTitle className="text-3xl">Terms of Service</CardTitle>
          <p className="text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</p>
        </CardHeader>
        <CardContent className="prose prose-slate dark:prose-invert max-w-none space-y-6">
          <section>
            <h2 className="text-2xl font-semibold mb-3">1. Acceptance of Terms</h2>
            <p>By accessing and using AcousticDoctor, you agree to be bound by these Terms of Service and all applicable laws and regulations.</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-3">2. Use License</h2>
            <p>Permission is granted to use AcousticDoctor for commercial and personal diagnostic purposes subject to the following restrictions:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>You must not redistribute or resell the service</li>
              <li>You must not reverse engineer the diagnostic algorithms</li>
              <li>You must comply with all credit limits of your subscription tier</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-3">3. Service Credits & Billing</h2>
            <p>Different subscription tiers provide different monthly credit allocations. Credits are used for:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Audio analysis and diagnostics</li>
              <li>AI-powered recommendations</li>
              <li>Advanced features like Material Whisperer and Tool Life Betting</li>
            </ul>
            <p>Unused credits do not roll over to the next billing period.</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-3">4. Data Accuracy Disclaimer</h2>
            <p>While AcousticDoctor uses advanced AI for machine diagnostics, results should be used as guidance only. Always verify critical findings with qualified technicians.</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-3">5. Account Termination</h2>
            <p>We reserve the right to terminate accounts that violate these terms or engage in fraudulent activity.</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-3">6. Limitation of Liability</h2>
            <p>AcousticDoctor shall not be liable for any indirect, incidental, or consequential damages arising from the use of the service.</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-3">7. Contact</h2>
            <p>For questions about these Terms, contact us at: legal@acousticdoctor.com</p>
          </section>
        </CardContent>
      </Card>
    </div>
  );
}
