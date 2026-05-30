import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const AdminLogin = () => (
  <main className="min-h-screen flex items-center justify-center bg-background px-4">
    <div className="max-w-md text-center space-y-4">
      <h1 className="text-2xl font-bold">Admin panel disabled</h1>
      <p className="text-muted-foreground">
        The backend is turned off for this build. Reconnect Lovable Cloud (or your own backend) to use admin features.
      </p>
      <Button asChild><Link to="/">Back to site</Link></Button>
    </div>
  </main>
);

export default AdminLogin;
