
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

import {
  Area,
  AreaChart,
  CartesianGrid,
  XAxis,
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

import { Button } from "@/components/ui/button";

interface EvolutionData {
  date: string;
  total: number;
}

const chartConfig = {
  total: {
    label: "Analyses",
    color: "#10b981",
  },
} satisfies ChartConfig;

type Period = "7d" | "30d" | "12m";

export default function AnalysesEvolutionChart() {
  const [data, setData] = useState<EvolutionData[]>([]);
  const [period, setPeriod] = useState<Period>("7d");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvolution = async () => {
      try {
        setLoading(true);

        const response = await api.get(
          `/stats/analyses-evolution?period=${period}`
        );

        setData(response.data);
      } catch (error) {
        console.error("Erreur évolution analyses :", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEvolution();
  }, [period]);

  const formatDate = (date: string) => {
    const parsed = new Date(date);

    return period === "12m"
      ? parsed.toLocaleDateString("fr-FR", { month: "short" })
      : parsed.toLocaleDateString("fr-FR", {
          day: "2-digit",
          month: "short",
        });
  };

  return (
    <Card className="border-slate-800 bg-[#121827] text-white">
      <CardHeader className="flex flex-row items-start justify-between gap-3">
        <div>
          <CardTitle className="text-base">
            Évolution des analyses
          </CardTitle>
          <CardDescription className="text-slate-400">
            Activité de la plateforme
          </CardDescription>
        </div>

        <div className="flex gap-1">
          {(["7d", "30d", "12m"] as Period[]).map((item) => (
            <Button
              key={item}
              size="sm"
              variant="ghost"
              onClick={() => setPeriod(item)}
              className={
                period === item
                  ? "bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/20"
                  : "text-slate-400 hover:text-white"
              }
            >
              {item === "7d" ? "7 j" : item === "30d" ? "30 j" : "12 mois"}
            </Button>
          ))}
        </div>
      </CardHeader>

      <CardContent>
        {loading ? (
          <div className="flex h-[260px] items-center justify-center text-sm text-slate-500">
            Chargement du graphique...
          </div>
        ) : data.length === 0 ? (
          <div className="flex h-[260px] items-center justify-center text-sm text-slate-500">
            Aucune donnée disponible.
          </div>
        ) : (
          <ChartContainer config={chartConfig} className="h-[260px] w-full">
            <AreaChart
              data={data}
              margin={{ left: 0, right: 12, top: 12 }}
            >
              <defs>
                <linearGradient id="analysisGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor="#10b981"
                    stopOpacity={0.35}
                  />
                  <stop
                    offset="95%"
                    stopColor="#10b981"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid
                vertical={false}
                stroke="#263244"
                strokeDasharray="3 3"
              />

              <XAxis
                dataKey="date"
                tickFormatter={formatDate}
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#94a3b8", fontSize: 11 }}
                minTickGap={25}
              />

              <ChartTooltip
                content={
                  <ChartTooltipContent
                    labelFormatter={(value) => formatDate(String(value))}
                  />
                }
              />

              <Area
                dataKey="total"
                type="monotone"
                stroke="#10b981"
                strokeWidth={2.5}
                fill="url(#analysisGradient)"
                dot={false}
                activeDot={{ r: 5, fill: "#10b981" }}
              />
            </AreaChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
