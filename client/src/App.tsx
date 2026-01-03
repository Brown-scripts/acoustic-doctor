import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { Layout } from "@/components/layout";
import { AuthProvider } from "@/contexts/auth-context";
import Home from "@/pages/home";
import Analysis from "@/pages/analysis";
import History from "@/pages/history";
import ShiftHandover from "@/pages/shift-handover";
import Studio from "@/pages/studio";
import AdminDashboard from "@/pages/admin";
import Login from "@/pages/login";
import Pricing from "@/pages/pricing";
import MaterialWhisperer from "@/pages/material-whisperer";
import GhostOperator from "@/pages/ghost-operator";
import ToolLifeBetting from "@/pages/tool-life-betting";
import MachineTwin from "@/pages/machine-twin";
import Privacy from "@/pages/privacy";
import Terms from "@/pages/terms";
import AccountSettings from "@/pages/account";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/login" component={Login} />
        <Route path="/pricing" component={Pricing} />
        <Route path="/" component={Home} />
        <Route path="/analysis" component={Analysis} />
        <Route path="/history" component={History} />
        <Route path="/shift-handover" component={ShiftHandover} />
        <Route path="/studio" component={Studio} />
        <Route path="/admin" component={AdminDashboard} />
        <Route path="/material-whisperer" component={MaterialWhisperer} />
        <Route path="/ghost-operator" component={GhostOperator} />
        <Route path="/tool-life-betting" component={ToolLifeBetting} />
        <Route path="/machines/:id" component={MachineTwin} />
        <Route path="/privacy" component={Privacy} />
        <Route path="/terms" component={Terms} />
        <Route path="/account" component={AccountSettings} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Toaster />
        <Router />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;