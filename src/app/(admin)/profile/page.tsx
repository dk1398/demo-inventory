import { auth } from "@/auth.config";
import { ChangePassword } from "./ui/ChangePassword";
import { PersonalInformation } from "./ui/PersonalInformation";
import { TitleProfile } from "./ui/TitleProfile";
import { redirect } from "next/navigation";

export default async function ProfilePage() {
  const session = await auth();

  if (!session?.user) {
    // redirect('/auth/login?returnTo=/perfil');
    redirect("/");
  }
  

  return (
    <div className="space-y-6">
      <TitleProfile
        title="Mi Perfil"
        description="Administra tu información personal y seguridad"
      />
      <div className="grid gap-6 md:grid-cols-2">
        <PersonalInformation user={session.user} />
        <ChangePassword />
      </div>
    </div>
  );
}
