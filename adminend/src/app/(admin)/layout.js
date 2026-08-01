import { AuthProvider } from "@/components/auth/AuthProvider";
import PermissionGate from "@/components/auth/PermissionGate";

export default function AdminGroupLayout({ children }) {
  return (
    <AuthProvider>
      <PermissionGate>{children}</PermissionGate>
    </AuthProvider>
  );
}

