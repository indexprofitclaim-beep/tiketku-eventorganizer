import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lock, Eye, EyeOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface AdminLoginProps {
  onLogin: () => void;
  role?: "admin" | "subadmin";
}

export default function AdminLogin({ onLogin, role = "admin" }: AdminLoginProps) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  // Different passwords for different roles
  const ADMIN_PASSWORD = "tiketku2025admin";
  const SUBADMIN_PASSWORD = "bank2025subadmin";
  
  const correctPassword = role === "admin" ? ADMIN_PASSWORD : SUBADMIN_PASSWORD;

  const handleLogin = () => {
    setIsLoading(true);
    
    // Simulate loading for better UX
    setTimeout(() => {
      if (password === correctPassword) {
        localStorage.setItem(`${role}Authenticated`, "true");
        localStorage.setItem(`${role}LoginTime`, Date.now().toString());
        onLogin();
        toast({
          title: "Berhasil",
          description: `Login ${role === "admin" ? "admin" : "sub admin"} berhasil`,
        });
      } else {
        toast({
          title: "Error",
          description: "Password salah!",
          variant: "destructive",
        });
        setPassword("");
      }
      setIsLoading(false);
    }, 500);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleLogin();
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto bg-primary/10 w-12 h-12 rounded-full flex items-center justify-center mb-4">
            <Lock className="h-6 w-6 text-primary" />
          </div>
          <CardTitle className="text-2xl font-bold">
            {role === "admin" ? "Admin Login" : "Sub Admin Login"}
          </CardTitle>
          <p className="text-muted-foreground">
            Masukkan password untuk mengakses panel {role === "admin" ? "admin" : "sub admin"}
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="password">Password Admin</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Masukkan password admin"
                className="pr-10"
                data-testid="input-admin-password"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <Eye className="h-4 w-4 text-muted-foreground" />
                )}
              </Button>
            </div>
          </div>
          
          <Button 
            onClick={handleLogin} 
            className="w-full" 
            disabled={!password || isLoading}
            data-testid="button-admin-login"
          >
            {isLoading ? "Login..." : "Login Admin"}
          </Button>
          
          <div className="text-center text-sm text-muted-foreground">
            <p>Password: <code className="bg-muted px-2 py-1 rounded text-xs">
              {role === "admin" ? "tiketku2025admin" : "bank2025subadmin"}
            </code></p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}