import {
  AlertTriangle,
  Archive,
  BarChart3,
  CheckCircle2,
  Clock3,
  Package,
  ReceiptText,
  RotateCcw,
  ShoppingCart,
} from 'lucide-react';

const icons = {
  alert: AlertTriangle,
  archive: Archive,
  chart: BarChart3,
  check: CheckCircle2,
  clock: Clock3,
  package: Package,
  receipt: ReceiptText,
  return: RotateCcw,
  sale: ShoppingCart,
};

export default function AppIcon({ name, size = 18, ...props }) {
  const Icon = icons[name] || Package;
  return <Icon size={size} strokeWidth={1.8} aria-hidden="true" {...props} />;
}
