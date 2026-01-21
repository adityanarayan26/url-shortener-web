"use client"

import { Area, AreaChart, CartesianGrid, XAxis } from "recharts"

import {
    ChartConfig,
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from "@/components/ui/chart"


interface ClicksChartProps {
    data: { day: string; clicks: number }[];
}

const chartConfig = {
    clicks: {
        label: "Clicks",
        color: "hsl(var(--chart-1))",
    },
} satisfies ChartConfig

export function ClicksChart({ data }: ClicksChartProps) {
    return (
        <ChartContainer config={chartConfig} id="clicks-chart" className="h-[200px] w-full">
            <AreaChart
                accessibilityLayer
                data={data}
                margin={{
                    left: 12,
                    right: 12,
                }}
            >
                <CartesianGrid vertical={false} />
                <XAxis
                    dataKey="day"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    interval={0}
                />
                <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent indicator="line" />}
                />
                <Area
                    dataKey="clicks"
                    type="natural"
                    fill="var(--color-clicks)"
                    fillOpacity={0.4}
                    stroke="var(--color-clicks)"
                />
            </AreaChart>
        </ChartContainer>
    )
}
