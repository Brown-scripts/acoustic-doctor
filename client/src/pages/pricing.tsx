
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Zap, Trophy, Rocket } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

interface Plan {
  id: string;
  name: string;
  price: number;
  credits: number;
  features: string[];
  icon: any;
  badge?: string;
}

export default function Pricing() {
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const [_, setLocation] = useLocation();
  const { toast } = useToast();

  const plans: Plan[] = [
    {
      id: 'starter',
      name: 'Starter',
      price: 29,
      credits: 50,
      icon: Zap,
      features: [
        'Acoustic Doctor - Machine diagnostics',
        'Material Whisperer - Alloy identification',
        'Shift Handover - Voice-to-technical notes',
        'Ghost Operator - Monitor 1 machine remotely',
        'Basic analytics & history',
        'Offline mode (local scans)',
        'Email support'
      ]
    },
    {
      id: 'professional',
      name: 'Professional',
      price: 79,
      credits: 200,
      icon: Trophy,
      badge: 'MOST POPULAR',
      features: [
        'Everything in Starter, plus:',
        'Ghost Operator - Monitor up to 5 machines',
        'Tool-Life Betting Engine - Predictive wear analysis',
        'Social Studio - Auto-generate marketing content',
        'Advanced AI diagnostics (Socratic Q&A)',
        'Priority support',
        'Export scan reports (PDF)',
        'Team collaboration (3 users)'
      ]
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      price: 199,
      credits: 1000,
      icon: Rocket,
      features: [
        'Everything in Professional, plus:',
        'Ghost Operator - Unlimited machines',
        'Custom machine presets & profiles',
        'API access for integrations',
        'White-label branding',
        'Dedicated account manager',
        'Custom training sessions',
        'Unlimited team members',
        '99.9% SLA guarantee'
      ]
    }
  ];

  const handlePurchase = async (planId: string) => {
    if (!user) {
      setLocation('/login');
      return;
    }

    setLoading(true);
    try {
      const orderRes = await fetch('/api/payment/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId, userId: user.uid })
      });
      const { orderId } = await orderRes.json();

      // Load PayPal SDK and show popup
      const paypal = (window as any).paypal;
      if (paypal) {
        paypal.Buttons({
          createOrder: () => orderId,
          onApprove: async (data: any) => {
            const captureRes = await fetch('/api/payment/capture-order', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ orderId: data.orderID })
            });
            
            if (captureRes.ok) {
              toast({
                title: "Payment Successful!",
                description: "Your credits have been added."
              });
              setLocation('/');
            }
          }
        }).render('#paypal-button-container');
      }
    } catch (error) {
      toast({
        title: "Payment Failed",
        description: "Please try again later.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-12 py-8">
      <div className="text-center space-y-4">
        <Badge variant="outline" className="mb-2">PRICING</Badge>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
          Choose Your <span className="text-primary">Diagnostic Suite</span>
        </h1>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          AI-powered tools for machinists, maintenance teams, and shop owners
        </p>
      </div>

      {/* Feature Showcase */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="glass-panel text-center p-6">
          <div className="text-3xl mb-2">🎤</div>
          <h3 className="font-semibold mb-1">Acoustic Doctor</h3>
          <p className="text-xs text-muted-foreground">Detect bearing faults & tool wear</p>
        </Card>
        <Card className="glass-panel text-center p-6">
          <div className="text-3xl mb-2">🔬</div>
          <h3 className="font-semibold mb-1">Material Whisperer</h3>
          <p className="text-xs text-muted-foreground">Identify alloys from photos</p>
        </Card>
        <Card className="glass-panel text-center p-6">
          <div className="text-3xl mb-2">👻</div>
          <h3 className="font-semibold mb-1">Ghost Operator</h3>
          <p className="text-xs text-muted-foreground">Remote machine monitoring</p>
        </Card>
        <Card className="glass-panel text-center p-6">
          <div className="text-3xl mb-2">⚙️</div>
          <h3 className="font-semibold mb-1">Tool-Life Betting</h3>
          <p className="text-xs text-muted-foreground">Predict tool failure risk</p>
        </Card>
      </div>

      {/* Pricing Cards */}
      <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
        {plans.map((plan) => {
          const Icon = plan.icon;
          return (
            <Card key={plan.id} className={`glass-panel flex flex-col relative ${
              plan.badge ? 'border-primary/50 shadow-lg shadow-primary/20' : ''
            }`}>
              {plan.badge && (
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary">
                  {plan.badge}
                </Badge>
              )}
              <CardHeader>
                <div className="flex items-center justify-between mb-2">
                  <Icon className="h-8 w-8 text-primary" />
                </div>
                <CardTitle className="text-2xl">{plan.name}</CardTitle>
                <CardDescription>
                  <div className="text-4xl font-bold text-primary mt-4">
                    ${plan.price}
                    <span className="text-sm text-muted-foreground">/month</span>
                  </div>
                </CardDescription>
                <Badge variant="secondary" className="w-fit mt-3">
                  {plan.credits} scans/month
                </Badge>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col justify-between">
                <ul className="space-y-3 mb-6">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Button 
                  onClick={() => handlePurchase(plan.id)}
                  disabled={loading}
                  className="w-full"
                  variant={plan.badge ? 'default' : 'outline'}
                >
                  Get Started
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Trust Signals */}
      <div className="text-center space-y-4 pt-8">
        <div className="flex justify-center gap-8 flex-wrap">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">70%</div>
            <div className="text-xs text-muted-foreground">Reduction in downtime</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">$12k</div>
            <div className="text-xs text-muted-foreground">Avg. saved per year</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">3 weeks</div>
            <div className="text-xs text-muted-foreground">Early fault detection</div>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          ✓ No credit card required for trial · ✓ Cancel anytime · ✓ 30-day money-back guarantee
        </p>
      </div>

      <div id="paypal-button-container"></div>
    </div>
  );
}
