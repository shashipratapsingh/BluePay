import {
  Bell,
  ClipboardCheck,
  Coffee,
  CreditCard,
  Fuel,
  Gauge,
  History,
  Plane,
  ReceiptText,
  RefreshCw,
  ScanLine,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Utensils,
  Wallet,
} from 'lucide-react';

const iconMap = {
  clipboard: ClipboardCheck,
  scan: ScanLine,
  gauge: Gauge,
  card: CreditCard,
  shopping: ShoppingBag,
  receipt: ReceiptText,
  wallet: Wallet,
  history: History,
  shield: ShieldCheck,
  refresh: RefreshCw,
  bell: Bell,
  sliders: SlidersHorizontal,
  coffee: Coffee,
  fuel: Fuel,
  food: Utensils,
  travel: Plane,
};

function Icon({ name, ...props }) {
  const IconComponent = iconMap[name];
  return IconComponent ? <IconComponent aria-hidden="true" {...props} /> : null;
}

export default Icon;
