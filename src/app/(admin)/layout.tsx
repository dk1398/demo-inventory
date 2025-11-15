export const revalidate = 0;

import { auth } from "@/auth.config";
import { Sidebar } from "@/components";
import { redirect } from "next/navigation";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect("/auth/login");
  }
  
  return (
    <div className="flex h-screen bg-background">
      {/* Desktop Sidebar */}
      <div className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0">
        <div className="flex flex-col flex-grow border-r bg-card overflow-y-auto">
          <Sidebar role={session.user.role}/>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-col flex-1 md:pl-64">
        {/* Mobile Header */}
        <div className="flex items-center justify-between p-4 border-b md:hidden">
          <h1 className="text-lg font-semibold">Dashboard</h1>
          {/* <MobileSidebar /> */}
        </div>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4">{children}</main>
      </div>
    </div>
  );
}
