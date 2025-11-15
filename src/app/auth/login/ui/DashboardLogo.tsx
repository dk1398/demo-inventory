import Image from "next/image";

export function DashboardLogo() {
  return (
    <div className="flex items-center gap-3">
      {/* Logo en PNG */}
      <div className="relative w-10 h-10">
        <Image
          src="/gadget.png" // Ruta dentro de /public
          alt="Logo"
          fill // hace que ocupe todo el contenedor
          className="object-contain"
        />
      </div>

      {/* Texto */}
      <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
    </div>
  );
}
