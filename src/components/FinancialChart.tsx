
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

import {
  Pie,
  PieChart,
  Cell,
} from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

interface FinancialData {
  pricePerKey: number;
  totalKeys: number;
  usedKeys: number;
  activeKeys: number;
  expiredKeys: number;
  revokedKeys: number;
  excludedKeys: number;
  totalValue: number;
  collectedAmount: number;
  availableAmount: number;
  collectionRate: number;
}

const chartConfig = {
  collected: {
    label: "Encaissé",
    color: "#10b981",
  },
  available: {
    label: "À encaisser",
    color: "#64748b",
  },
} satisfies ChartConfig;

const formatMoney = (amount: number) =>
  new Intl.NumberFormat("fr-FR").format(amount) + " FCFA";

export default function FinancialChart() {
  const [financial, setFinancial] = useState<FinancialData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFinancial = async () => {
      try {
        const response = await api.get("/stats/financial");
        setFinancial(response.data);
      } catch (error) {
        console.error("Erreur statistiques financières :", error);
      } finally {
        setLoading(false);
      }
    };

    fetchFinancial();
  }, []);

  if (loading) {
    return (
      <Card className="border-slate-800 bg-[#121827] text-white">
        <CardContent className="flex h-[350px] items-center justify-center text-sm text-slate-500">
          Chargement des données financières...
        </CardContent>
      </Card>
    );
  }

  if (!financial) {
    return (
      <Card className="border-slate-800 bg-[#121827] text-white">
        <CardContent className="flex h-[350px] items-center justify-center text-sm text-slate-500">
          Impossible de charger les données financières.
        </CardContent>
      </Card>
    );
  }

  const chartData = [
    {
      name: "Encaissé",
      value: financial.collectedAmount,
      fill: "#10b981",
    },
    {
      name: "À encaisser",
      value: financial.availableAmount,
      fill: "#64748b",
    },
  ];

  return (
    <Card className="border-slate-800 bg-[#121827] text-white">
      <CardHeader>
        <CardTitle className="text-base">
          Situation financière
        </CardTitle>
        <CardDescription className="text-slate-400">
          Valeur des clés utilisées et encore disponibles
        </CardDescription>
      </CardHeader>

      <CardContent>
        <div className="relative">
          <ChartContainer
            config={chartConfig}
            className="mx-auto h-[220px] w-full max-w-[280px]"
          >
            <PieChart>
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    formatter={(value) => formatMoney(Number(value))}
                  />
                }
              />

              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                innerRadius={65}
                outerRadius={95}
                paddingAngle={4}
                stroke="none"
              >
                {chartData.map((entry) => (
                  <Cell key={entry.name} fill={entry.fill} />
                ))}
              </Pie>
            </PieChart>
          </ChartContainer>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold text-white">
              {financial.collectionRate}%
            </span>
            <span className="text-xs text-slate-400">
              Encaissé
            </span>
          </div>
        </div>

        <div className="mt-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              <span className="text-sm text-slate-400">Montant encaissé</span>
            </div>
            <span className="text-sm font-semibold text-white">
              {formatMoney(financial.collectedAmount)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-500" />
              <span className="text-sm text-slate-400">Montant potentiel restant</span>
            </div>
            <span className="text-sm font-semibold text-white">
              {formatMoney(financial.availableAmount)}
            </span>
          </div>

          <div className="border-t border-slate-800 pt-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500">
                Clés expirées ou révoquées exclues
              </span>
              <span className="text-xs text-slate-400">
                {financial.excludedKeys}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
