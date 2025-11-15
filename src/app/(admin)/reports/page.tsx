"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BarChart3, TrendingUp, DollarSign, Wallet } from "lucide-react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts";

// Datos de ejemplo para ventas semanales
const weeklyData = [
  { name: "Lun", ventas: 4200, ganancias: 2400, productos: 24 },
  { name: "Mar", ventas: 3800, ganancias: 2100, productos: 19 },
  { name: "Mié", ventas: 5100, ganancias: 2900, productos: 31 },
  { name: "Jue", ventas: 4600, ganancias: 2600, productos: 27 },
  { name: "Vie", ventas: 6200, ganancias: 3500, productos: 38 },
  { name: "Sáb", ventas: 7800, ganancias: 4400, productos: 45 },
  { name: "Dom", ventas: 6900, ganancias: 3900, productos: 41 },
];

// Datos de ejemplo para ventas mensuales
const monthlyData = [
  { name: "Ene", ventas: 65000, ganancias: 38000, productos: 420 },
  { name: "Feb", ventas: 59000, ganancias: 35000, productos: 380 },
  { name: "Mar", ventas: 80000, ganancias: 48000, productos: 520 },
  { name: "Abr", ventas: 81000, ganancias: 49000, productos: 540 },
  { name: "May", ventas: 95000, ganancias: 57000, productos: 620 },
  { name: "Jun", ventas: 92000, ganancias: 55000, productos: 600 },
  { name: "Jul", ventas: 105000, ganancias: 63000, productos: 680 },
  { name: "Ago", ventas: 98000, ganancias: 59000, productos: 640 },
  { name: "Sep", ventas: 87000, ganancias: 52000, productos: 560 },
  { name: "Oct", ventas: 90000, ganancias: 54000, productos: 580 },
  { name: "Nov", ventas: 110000, ganancias: 66000, productos: 720 },
  { name: "Dic", ventas: 125000, ganancias: 75000, productos: 820 },
];

// Datos de ejemplo para ventas anuales
const yearlyData = [
  { name: "2019", ventas: 850000, ganancias: 510000, productos: 5200 },
  { name: "2020", ventas: 920000, ganancias: 552000, productos: 5800 },
  { name: "2021", ventas: 1050000, ganancias: 630000, productos: 6500 },
  { name: "2022", ventas: 1180000, ganancias: 708000, productos: 7200 },
  { name: "2023", ventas: 1320000, ganancias: 792000, productos: 8100 },
  { name: "2024", ventas: 1487000, ganancias: 892200, productos: 9180 },
];

export default function ReportsPage() {
  const [period, setPeriod] = useState<"weekly" | "monthly" | "yearly">(
    "monthly"
  );
  const [year, setYear] = useState("2024");

  const getData = () => {
    switch (period) {
      case "weekly":
        return weeklyData;
      case "monthly":
        return monthlyData;
      case "yearly":
        return yearlyData;
      default:
        return monthlyData;
    }
  };

  const getMetrics = () => {
    const data = getData();
    const totalVentas = data.reduce((sum, item) => sum + item.ventas, 0);
    const totalGanancias = data.reduce((sum, item) => sum + item.ganancias, 0);
    const totalProductos = data.reduce((sum, item) => sum + item.productos, 0);
    const capital = totalVentas - (totalVentas - totalGanancias);

    return {
      ventas: totalVentas,
      ganancias: totalGanancias,
      productos: totalProductos,
      capital: capital,
    };
  };

  const metrics = getMetrics();

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">
            Reportes de Ventas
          </h2>
          <p className="text-muted-foreground">
            Análisis detallado de ventas, ganancias y capital
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Select
            value={period}
            onValueChange={(value: "weekly" | "monthly" | "yearly") =>
              setPeriod(value)
            }
          >
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Seleccionar período" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="weekly">Semanal</SelectItem>
              <SelectItem value="monthly">Mensual</SelectItem>
              <SelectItem value="yearly">Anual</SelectItem>
            </SelectContent>
          </Select>
          {period !== "yearly" && (
            <Select value={year} onValueChange={setYear}>
              <SelectTrigger className="w-full sm:w-[120px]">
                <SelectValue placeholder="Año" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="2024">2024</SelectItem>
                <SelectItem value="2023">2023</SelectItem>
                <SelectItem value="2022">2022</SelectItem>
              </SelectContent>
            </Select>
          )}
        </div>
      </div>

      {/* Métricas principales */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Ventas Totales
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${metrics.ventas.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600 font-medium">+12.5%</span> vs
              período anterior
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Ganancias Netas
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${metrics.ganancias.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600 font-medium">+8.2%</span> vs
              período anterior
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Capital</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${metrics.capital.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600 font-medium">+15.3%</span> vs
              período anterior
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Productos Vendidos
            </CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {metrics.productos.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600 font-medium">+18.7%</span> vs
              período anterior
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Gráficos */}
      <Tabs defaultValue="ventas" className="space-y-4">
        <TabsList>
          <TabsTrigger value="ventas">Ventas</TabsTrigger>
          <TabsTrigger value="ganancias">Ganancias</TabsTrigger>
          <TabsTrigger value="comparacion">Comparación</TabsTrigger>
        </TabsList>

        <TabsContent value="ventas" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Evolución de Ventas</CardTitle>
              <CardDescription>
                Ventas totales en el período{" "}
                {period === "weekly"
                  ? "semanal"
                  : period === "monthly"
                  ? "mensual"
                  : "anual"}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-2">
              <ResponsiveContainer width="100%" height={350}>
                <AreaChart data={getData()}>
                  <defs>
                    <linearGradient
                      id="colorVentas"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="ventas"
                    stroke="#3b82f6"
                    fillOpacity={1}
                    fill="url(#colorVentas)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ganancias" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Ganancias Netas</CardTitle>
              <CardDescription>
                Ganancias netas en el período{" "}
                {period === "weekly"
                  ? "semanal"
                  : period === "monthly"
                  ? "mensual"
                  : "anual"}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-2">
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={getData()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar
                    dataKey="ganancias"
                    fill="#10b981"
                    radius={[8, 8, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="comparacion" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Comparación Ventas vs Ganancias</CardTitle>
              <CardDescription>
                Análisis comparativo en el período{" "}
                {period === "weekly"
                  ? "semanal"
                  : period === "monthly"
                  ? "mensual"
                  : "anual"}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-2">
              <ResponsiveContainer width="100%" height={350}>
                <LineChart data={getData()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="ventas"
                    stroke="#3b82f6"
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="ganancias"
                    stroke="#10b981"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Tabla de resumen */}
      <Card>
        <CardHeader>
          <CardTitle>Resumen Detallado</CardTitle>
          <CardDescription>Desglose de ventas por período</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2 font-medium">Período</th>
                  <th className="text-right p-2 font-medium">Ventas</th>
                  <th className="text-right p-2 font-medium">Ganancias</th>
                  <th className="text-right p-2 font-medium">Productos</th>
                  <th className="text-right p-2 font-medium">Margen</th>
                </tr>
              </thead>
              <tbody>
                {getData().map((item, index) => {
                  const margen = ((item.ganancias / item.ventas) * 100).toFixed(
                    1
                  );
                  return (
                    <tr key={index} className="border-b hover:bg-muted/50">
                      <td className="p-2">{item.name}</td>
                      <td className="text-right p-2">
                        ${item.ventas.toLocaleString()}
                      </td>
                      <td className="text-right p-2">
                        ${item.ganancias.toLocaleString()}
                      </td>
                      <td className="text-right p-2">{item.productos}</td>
                      <td className="text-right p-2">{margen}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
