import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BrainCircuit } from "lucide-react";
import { useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";

export default function Login() {
  const { isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      setLocation("/");
    }
  }, [isLoading, isAuthenticated, setLocation]);

  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-5xl grid lg:grid-cols-2 gap-12 items-center">
        {/* Left Side: Brand */}
        <div className="hidden lg:block space-y-6">
          <div className="inline-flex items-center gap-3 bg-primary/10 px-4 py-2 rounded-full text-primary font-medium">
             <BrainCircuit size={20} />
             <span>Neuro-inclusive Productivity</span>
          </div>
          <h1 className="text-6xl font-display font-bold leading-tight tracking-tight">
            FocusFlow
          </h1>
          <p className="text-xl text-muted-foreground leading-relaxed max-w-md">
            Overcome task paralysis and time blindness with a workspace designed for your brain.
          </p>
          
          <div className="grid grid-cols-2 gap-4 pt-4">
            <div className="bg-card p-4 rounded-xl border border-border shadow-sm">
              <h3 className="font-bold mb-1">AI Task Breakdown</h3>
              <p className="text-sm text-muted-foreground">Turn overwhelming projects into tiny steps automatically.</p>
            </div>
            <div className="bg-card p-4 rounded-xl border border-border shadow-sm">
              <h3 className="font-bold mb-1">Visual Focus</h3>
              <p className="text-sm text-muted-foreground">High contrast & dyslexia friendly modes built-in.</p>
            </div>
          </div>
        </div>

        {/* Right Side: Login Card */}
        <div className="flex justify-center">
          <Card className="w-full max-w-md shadow-2xl border-primary/10">
            <CardHeader className="text-center space-y-4 pb-8">
              <div className="mx-auto w-12 h-12 bg-primary rounded-xl flex items-center justify-center text-primary-foreground mb-2">
                <BrainCircuit size={28} />
              </div>
              <CardTitle className="text-2xl">Welcome Back</CardTitle>
              <CardDescription>
                Sign in to access your personalized workspace.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                onClick={handleLogin}
                size="lg" 
                className="w-full text-lg py-6 font-semibold shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 transition-all"
              >
                Sign In / Register
              </Button>
              <p className="text-center text-xs text-muted-foreground mt-6">
                Powered by Replit Auth. Secure and Private.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
