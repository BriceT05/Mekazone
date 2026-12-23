import Image from "next/image";
import { LoginForm } from "@/components/admin/LoginForm";
import { brand } from "@/data/site";
import { getSupabaseConfig } from "@/lib/supabase/config";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-noir px-4 py-10">
      <div className="w-full max-w-md">
        <Image src={brand.logo.src} alt="MEKAZONE" width={brand.logo.width} height={brand.logo.height} sizes="240px" priority className="mx-auto h-20 w-auto" />
        <div className="mt-6 rounded-xl bg-white p-6 sm:p-8">
          <h1 className="mb-6 text-2xl">Gérer le site</h1>
          {getSupabaseConfig() ? (
            <LoginForm />
          ) : (
            <p className="text-lg text-gris-fonce">La gestion du site n&apos;est pas encore activée.</p>
          )}
        </div>
      </div>
    </main>
  );
}
