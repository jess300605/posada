import { AdminAuthForm } from "@/components/admin/admin-auth-form";

export default function AdminLoginPage() {
  return (
    <main className="adm-page adm-auth">
      <AdminAuthForm mode="login" />
    </main>
  );
}
