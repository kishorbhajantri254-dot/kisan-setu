import { Wheat, Sprout, Leaf, Flower2, Cherry, Bean, Flame } from 'lucide-react';

const CATEGORY_STYLE = {
  Cereal: { bg: 'bg-harvest-soft', text: 'text-harvest-ink', Icon: Wheat },
  'Cash crop': { bg: 'bg-field-soft', text: 'text-field', Icon: Flower2 },
  Spice: { bg: 'bg-terra-soft', text: 'text-terra', Icon: Flame },
  Pulse: { bg: 'bg-[#F3EDE1]', text: 'text-[#6D4C2F]', Icon: Bean },
  Fruit: { bg: 'bg-[#FCEEF1]', text: 'text-[#9E3552]', Icon: Cherry },
  Vegetable: { bg: 'bg-sprout-soft', text: 'text-sprout', Icon: Leaf },
  Oilseed: { bg: 'bg-[#FBF3D9]', text: 'text-[#84620D]', Icon: Sprout },
};

export default function CropIcon({ category, size = 'md' }) {
  const style = CATEGORY_STYLE[category] || CATEGORY_STYLE.Vegetable;
  const Icon = style.Icon;
  const box = size === 'sm' ? 'w-8 h-8 rounded-lg' : size === 'lg' ? 'w-11 h-11 rounded-xl' : 'w-9 h-9 rounded-xl';
  const iconCls = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';

  return (
    <div className={`${box} ${style.bg} ${style.text} flex items-center justify-center shrink-0`}>
      <Icon className={iconCls} />
    </div>
  );
}
