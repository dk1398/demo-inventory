"use client";

import { useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Home,
  Users,
  BarChart3,
  Settings,
  FileText,
  Bell,
  Menu,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Package,
  ShoppingCart,
  Wrench,
  FolderTree,
  ChevronDown,
  ChevronUp,
  Plus,
  History,
  User,
  Loader,
} from "lucide-react";
import { hasPermission } from "@/lib/roles-permissions";
import { logout } from "@/actions";
import { useRouter } from "next/navigation";

const sidebarItems = [
  {
    title: "Dashboard",
    href: "/",
    icon: Home,
    permission: "dashboard",
  },
  {
    title: "Usuarios",
    href: "/users",
    icon: Users,
    permission: "users",
  },
  {
    title: "Productos",
    href: "/products",
    icon: Package,
    permission: "products",
  },
  {
    title: "Categorías",
    href: "/categoryProducts",
    icon: FolderTree,
    permission: "categories",
  },
  {
    title: "Ventas",
    icon: ShoppingCart,
    permission: "sales",
    submenu: [
      {
        title: "Realizar Venta",
        href: "/sales",
        icon: Plus,
        permission: "sales",
      },
      {
        title: "Historial de Ventas",
        href: "/sales/history",
        icon: History,
        permission: "sales.history",
      },
    ],
  },
  {
    title: "Servicio Técnico",
    href: "/technicalService",
    icon: Wrench,
    permission: "technicalService",
  },
  {
    title: "Reportes",
    href: "/reports",
    icon: BarChart3,
    permission: "reports",
  },
  {
    title: "Documentos",
    href: "/documents",
    icon: FileText,
    permission: "documents",
  },
  {
    title: "Notificaciones",
    href: "/notifications",
    icon: Bell,
    permission: "notifications",
  },
  {
    title: "Configuración",
    href: "/settings",
    icon: Settings,
    permission: "settings",
  },
];

interface SidebarProps {
  className?: string;
  role:string;
}


export function Sidebar({ className,role }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);
  const router = useRouter();
  // const { data: session, status } = useSession();
  // const userRole = role;

  const toggleSubmenu = (title: string) => {
    setOpenSubmenu(openSubmenu === title ? null : title);
  };

  const filterSubmenuByPermissions = (
    submenu: (typeof sidebarItems)[0]["submenu"]
  ) => {
    if (!submenu) return [];
    return submenu.filter(
      (item) => role && hasPermission(role, item.permission)
    );
  };

  const handleLogout = async () => {
    await logout();
    router.refresh(); // 🔁 fuerza actualización de sesión y recarga el árbol de componentes
  };

  // if (status === "loading") {
  //   return (
  //     <div
  //       className={cn(
  //         "pb-12 min-h-screen flex items-center justify-center",
  //         className
  //       )}
  //     >
  //       <Loader className="h-6 w-6 animate-spin text-muted-foreground" />
  //     </div>
  //   );
  // }

  // if (!session || !userRole) {
  //   return (
  //     <div
  //       className={cn(
  //         "pb-12 min-h-screen flex items-center justify-center",
  //         className
  //       )}
  //     >
  //       <div className="text-center">
  //         <p className="text-muted-foreground mb-4">No hay rol asignado</p>
  //         <Button onClick={() => logout()}>Volver al Login</Button>
  //       </div>
  //     </div>
  //   );
  // }

  return (
    <div key={role} className={cn("pb-12 min-h-screen", className)}>
      <div className="space-y-4 py-4">
        <div className="px-3 py-2">
          <div className="flex items-center justify-between mb-2">
            <h2
              className={cn(
                "text-lg font-semibold tracking-tight",
                collapsed && "sr-only"
              )}
            >
              Dashboard
            </h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCollapsed(!collapsed)}
              className="h-8 w-8 p-0"
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </Button>
          </div>
          <div className="space-y-1">
            {sidebarItems.map((item) => {
              const hasAccess = hasPermission(role, item.permission);
              const filteredSubmenu = item.submenu
                ? filterSubmenuByPermissions(item.submenu)
                : null;

              return (
                <div key={item.title}>
                  {item.submenu ? (
                    <>
                      <Button
                        variant="ghost"
                        className={cn(
                          "w-full justify-start",
                          collapsed && "justify-center px-2",
                          !hasAccess &&
                            "opacity-50 cursor-not-allowed hover:bg-transparent"
                        )}
                        onClick={() => hasAccess && toggleSubmenu(item.title)}
                        disabled={!hasAccess}
                      >
                        <item.icon className="h-4 w-4" />
                        {!collapsed && (
                          <>
                            <span className="ml-2 flex-1 text-left">
                              {item.title}
                            </span>
                            {hasAccess &&
                              (openSubmenu === item.title ? (
                                <ChevronUp className="h-4 w-4" />
                              ) : (
                                <ChevronDown className="h-4 w-4" />
                              ))}
                          </>
                        )}
                      </Button>
                      {!collapsed &&
                        hasAccess &&
                        openSubmenu === item.title && (
                          <div className="ml-4 mt-1 space-y-1">
                            {filteredSubmenu?.map((subItem) => (
                              <Button
                                key={subItem.href}
                                variant="ghost"
                                className="w-full justify-start text-sm"
                                asChild
                              >
                                <Link href={subItem.href}>
                                  <subItem.icon className="h-3 w-3" />
                                  <span className="ml-2">{subItem.title}</span>
                                </Link>
                              </Button>
                            ))}
                          </div>
                        )}
                    </>
                  ) : (
                    <Button
                      variant="ghost"
                      className={cn(
                        "w-full justify-start",
                        collapsed && "justify-center px-2",
                        !hasAccess &&
                          "opacity-50 cursor-not-allowed hover:bg-transparent"
                      )}
                      disabled={!hasAccess}
                      asChild={hasAccess}
                    >
                      {hasAccess ? (
                        <Link href={item.href!}>
                          <item.icon className="h-4 w-4" />
                          {!collapsed && (
                            <span className="ml-2">{item.title}</span>
                          )}
                        </Link>
                      ) : (
                        <>
                          <item.icon className="h-4 w-4" />
                          {!collapsed && (
                            <span className="ml-2">{item.title}</span>
                          )}
                        </>
                      )}
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        {/* <div className="px-3">
          <Button
            variant="ghost"
            className={cn(
              "w-full justify-start",
              collapsed && "justify-center px-2"
            )}
            asChild
          >
            <Link href="/profile">
              <User className="h-4 w-4" />
              {!collapsed && <span className="ml-2">Mi Perfil</span>}
            </Link>
          </Button>
        </div> */}
        <div className="px-3">
          <Button
            variant="ghost"
            className={cn(
              "w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50",
              collapsed && "justify-center px-2"
            )}
            onClick={() => handleLogout()}
          >
            <LogOut className="h-4 w-4" />
            {!collapsed && <span className="ml-2">Cerrar Sesión</span>}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function MobileSidebar({className,role}:SidebarProps) {
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);

  const toggleSubmenu = (title: string) => {
    setOpenSubmenu(openSubmenu === title ? null : title);
  };

  const filterSubmenuByPermissions = (
    submenu: (typeof sidebarItems)[0]["submenu"]
  ) => {
    if (!submenu) return [];
    return submenu.filter(
      (item) => role && hasPermission(role, item.permission)
    );
  };


  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="md:hidden bg-transparent"
        >
          <Menu className="h-4 w-4" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="p-0">
        <SheetTitle className="sr-only">Menú de navegación</SheetTitle>
        <ScrollArea className="h-full">
          <div className="space-y-4 py-4">
            <div className="px-3 py-2">
              <h2 className="text-lg font-semibold tracking-tight mb-2">
                Dashboard
              </h2>
              <div className="space-y-1">
                {sidebarItems.map((item) => {
                  const hasAccess = hasPermission(role, item.permission);
                  const filteredSubmenu = item.submenu
                    ? filterSubmenuByPermissions(item.submenu)
                    : null;

                  return (
                    <div key={item.title}>
                      {item.submenu ? (
                        <>
                          <Button
                            variant="ghost"
                            className={cn(
                              "w-full justify-start",
                              !hasAccess &&
                                "opacity-50 cursor-not-allowed hover:bg-transparent"
                            )}
                            onClick={() =>
                              hasAccess && toggleSubmenu(item.title)
                            }
                            disabled={!hasAccess}
                          >
                            <item.icon className="h-4 w-4" />
                            <span className="ml-2 flex-1 text-left">
                              {item.title}
                            </span>
                            {hasAccess &&
                              (openSubmenu === item.title ? (
                                <ChevronUp className="h-4 w-4" />
                              ) : (
                                <ChevronDown className="h-4 w-4" />
                              ))}
                          </Button>
                          {hasAccess && openSubmenu === item.title && (
                            <div className="ml-4 mt-1 space-y-1">
                              {filteredSubmenu?.map((subItem) => (
                                <Button
                                  key={subItem.href}
                                  variant="ghost"
                                  className="w-full justify-start text-sm"
                                  asChild
                                >
                                  <Link href={subItem.href}>
                                    <subItem.icon className="h-3 w-3" />
                                    <span className="ml-2">
                                      {subItem.title}
                                    </span>
                                  </Link>
                                </Button>
                              ))}
                            </div>
                          )}
                        </>
                      ) : (
                        <Button
                          variant="ghost"
                          className={cn(
                            "w-full justify-start",
                            !hasAccess &&
                              "opacity-50 cursor-not-allowed hover:bg-transparent"
                          )}
                          disabled={!hasAccess}
                          asChild={hasAccess}
                        >
                          {hasAccess ? (
                            <Link href={item.href!}>
                              <item.icon className="h-4 w-4" />
                              <span className="ml-2">{item.title}</span>
                            </Link>
                          ) : (
                            <>
                              <item.icon className="h-4 w-4" />
                              <span className="ml-2">{item.title}</span>
                            </>
                          )}
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
            {/* <div className="px-3">
              <Button variant="ghost" className="w-full justify-start" asChild>
                <Link href="/profile">
                  <User className="h-4 w-4" />
                  <span className="ml-2">Mi Perfil</span>
                </Link>
              </Button>
            </div> */}
            <div className="px-3">
              <Button
                variant="ghost"
                className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
                onClick={() => logout()}
              >
                <LogOut className="h-4 w-4" />
                <span className="ml-2">Cerrar Sesión</span>
              </Button>
            </div>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
