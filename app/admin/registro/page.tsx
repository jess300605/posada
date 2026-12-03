import { AdminAuthForm } from "@/components/admin/admin-auth-form";

export default function AdminSignupPage() {
  return (
    <main className="adm-page adm-auth">
      <AdminAuthForm mode="signup" />
    </main>
  );
}
