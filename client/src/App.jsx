import { Activity } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

function App() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <Card className="w-full max-w-md border-slate-200 shadow-sm">
        <CardHeader className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-indigo-600">
              <Activity className="size-5" aria-hidden="true" />
              <span className="text-lg font-semibold tracking-tight text-slate-900">
                SubPulse
              </span>
            </div>
            <Badge variant="secondary">Setup Complete</Badge>
          </div>
          <CardTitle className="text-xl text-slate-900">
            Personal Subscription &amp; Renewal Burn-Rate Tracker
          </CardTitle>
          <CardDescription>
            React, Vite, Tailwind CSS, shadcn/ui, and Lucide icons are ready.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" className="w-full" disabled>
            Dashboard coming soon
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}

export default App;
