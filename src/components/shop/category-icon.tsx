import {
  Shirt,
  BedDouble,
  Archive,
  DoorClosed,
  CookingPot,
  UtensilsCrossed,
  Wrench,
  LayoutGrid,
  type LucideIcon,
} from "lucide-react";

export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  shirt: Shirt,
  bed: BedDouble,
  archive: Archive,
  door: DoorClosed,
  kitchen: CookingPot,
  dining: UtensilsCrossed,
  wrench: Wrench,
};

export function CategoryIcon({ icono, className }: { icono: string; className?: string }) {
  const Icon = CATEGORY_ICONS[icono] ?? LayoutGrid;
  return <Icon className={className} />;
}
