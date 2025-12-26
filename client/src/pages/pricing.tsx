
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

interface Plan {
  id: string;
  name: string;
  price: number;
  credits: number;
  features: string[];
}

export default function Pricing() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const [_, setLocation] = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    fetch('/api/payment/plans')
      .then(res => res.json())
      .then(data => setPlans(data.plans));
  }, []);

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
    <div className="space-y-8 py-8">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold">Choose Your Plan</h1>
        <p className="text-muted-foreground">Select the perfect plan for your diagnostic needs</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <Card key={plan.id} className="glass-panel flex flex-col">
            <CardHeader>
              <CardTitle>{plan.name}</CardTitle>
              <CardDescription>
                <div className="text-3xl font-bold text-primary mt-2">
                  ${plan.price}
                  <span className="text-sm text-muted-foreground">/month</span>
                </div>
              </CardDescription>
              <Badge variant="secondary" className="w-fit mt-2">
                {plan.credits} scans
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
              >
                Get Started
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <div id="paypal-button-container"></div>
    </div>
  );
}
