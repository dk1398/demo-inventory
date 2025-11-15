// // Define roles and their permissions
// export type UserRole = "admin"|"technique"|"seller";
// // export type UserRole = "admin" | "manager" | "seller" | "technique" | "viewer";

// export const rolePermissions: Record<UserRole, string[]> = {
//   admin: [
//     // "dashboard",
//     "users",
//     "products",
//     "categories",
//     // "customers",
//     // "suppliers",
//     // "inventory",
//     // "inventory.entries",
//     // "inventory.exits",
//     // "inventory.movements",
//     // "inventory.price-history",
//     // "inventory.rotation",
//     // "purchase-orders",
//     // "purchase-orders.history",
//     "sales",
//     "sales.history",
//     // "sales.returns",
//     // "analytics",
//     // "technical-service",
//     // "technical-service.list",
//     // "promotions",
//     // "documents",
//     // "documents.invoices",
//     // "documents.receipts",
//     // "documents.purchase-orders",
//     // "tools",
//     // "tools.qr",
//     // "tools.export",
//     // "tools.search",
//     // "notifications",
//     // "settings",
//     // "settings.roles",
//     // "settings.audit",
//     // "profile",
//   ],
//   // manager: [
//   //   "dashboard",
//   //   "products",
//   //   "categories",
//   //   "customers",
//   //   "suppliers",
//   //   "inventory",
//   //   "inventory.entries",
//   //   "inventory.exits",
//   //   "inventory.movements",
//   //   "inventory.price-history",
//   //   "inventory.rotation",
//   //   "purchase-orders",
//   //   "purchase-orders.history",
//   //   "sales",
//   //   "sales.history",
//   //   "analytics",
//   //   "technical-service",
//   //   "promotions",
//   //   "documents",
//   //   "documents.invoices",
//   //   "documents.receipts",
//   //   "tools.export",
//   //   "tools.search",
//   //   "notifications",
//   //   "settings",
//   //   "profile",
//   // ],
//   seller: [
//     "products",
//     "categories",
//     "sales",
//     "sales.history"
//   ],
//   technique: [
//     "technicalService",
//   ],
//   // viewer: [
//   //   "dashboard",
//   //   "products",
//   //   "categories",
//   //   "customers",
//   //   "inventory",
//   //   "analytics",
//   //   "technical-service",
//   //   "documents.invoices",
//   //   "notifications",
//   //   "profile",
//   // ],
// }

// export const hasPermission = (userRole: UserRole | string, permission: string) => {
//   return rolePermissions[userRole as UserRole]?.includes(permission) ?? false;
// }



// Define roles and their permissions
export type UserRole = "admin" | "technique" | "seller";

export const rolePermissions: Record<UserRole, string[]> = {
  admin: [
    "users",
    "products",
    "categories",
    "sales",
    "sales.history",
  ],
  seller: [
    "products",
    "categories",
    "sales",
    "sales.history",
  ],
  technique: [
    "technicalService",
    // "reports", // puedes agregar más si quieres
  ],
};

// 🔒 Safe permission checker
export const hasPermission = (userRole: string | undefined, permission: string): boolean => {
  if (!userRole) return false;

  // Normaliza el rol a minúsculas
  const normalizedRole = userRole.toLowerCase() as UserRole;

  // Si el rol no existe, devuelve false
  if (!(normalizedRole in rolePermissions)) {
    console.warn(`Rol no reconocido: "${userRole}"`);
    return false;
  }

  return rolePermissions[normalizedRole]?.includes(permission) ?? false;
};
