import { BarChart3, Brain, Cloud, Code2, Coffee, Globe, Layers, LayoutTemplate, LineChart, Palette, Server, Shield, Smartphone, Sparkles, type LucideIcon } from "lucide-react";
import type { DomainIcon as DomainIconName } from "@/data/domains";

export const domainIconMap: Record<DomainIconName, LucideIcon> = {
  globe: Globe, layout: LayoutTemplate, server: Server, layers: Layers, code: Code2, coffee: Coffee, chart: LineChart,
  brain: Brain, sparkles: Sparkles, smartphone: Smartphone, shield: Shield, cloud: Cloud, palette: Palette, bar: BarChart3,
};
