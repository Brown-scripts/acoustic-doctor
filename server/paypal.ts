
import paypal from '@paypal/checkout-server-sdk';

const environment = process.env.PAYPAL_MODE === 'live'
  ? new paypal.core.LiveEnvironment(
      process.env.PAYPAL_CLIENT_ID!,
      process.env.PAYPAL_CLIENT_SECRET!
    )
  : new paypal.core.SandboxEnvironment(
      process.env.PAYPAL_CLIENT_ID!,
      process.env.PAYPAL_CLIENT_SECRET!
    );

export const paypalClient = new paypal.core.PayPalHttpClient(environment);

export interface PaymentPlan {
  id: string;
  name: string;
  price: number;
  credits: number;
  features: string[];
}

export const PAYMENT_PLANS: PaymentPlan[] = [
  {
    id: 'starter',
    name: 'Starter',
    price: 29,
    credits: 100,
    features: ['100 scans/month', 'Basic analytics', 'Email support']
  },
  {
    id: 'professional',
    name: 'Professional',
    price: 79,
    credits: 500,
    features: ['500 scans/month', 'Advanced analytics', 'Priority support', 'API access']
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 199,
    credits: 2000,
    features: ['2000 scans/month', 'Custom models', 'Dedicated support', 'White-label option']
  }
];

export async function createPayPalOrder(planId: string, userId: string) {
  const plan = PAYMENT_PLANS.find(p => p.id === planId);
  if (!plan) throw new Error('Invalid plan');

  const request = new paypal.orders.OrdersCreateRequest();
  request.prefer('return=representation');
  request.requestBody({
    intent: 'CAPTURE',
    purchase_units: [{
      description: `AcousticDoctor - ${plan.name} Plan`,
      amount: {
        currency_code: 'USD',
        value: plan.price.toString()
      },
      custom_id: JSON.stringify({ userId, planId })
    }]
  });

  const order = await paypalClient.execute(request);
  return order.result;
}

export async function capturePayPalOrder(orderId: string) {
  const request = new paypal.orders.OrdersCaptureRequest(orderId);
  request.requestBody({});
  
  const capture = await paypalClient.execute(request);
  return capture.result;
}
