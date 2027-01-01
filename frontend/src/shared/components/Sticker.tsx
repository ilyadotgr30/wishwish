import {
  CakeSlice,
  Camera,
  Footprints,
  Gem,
  Gift,
  Headphones,
  House,
  Mail,
  Orbit,
  Plane,
  ToyBrick,
  TreePine,
} from 'lucide-react';

const shapes = {
  '🎁': Gift,
  '🎂': CakeSlice,
  '🏠': House,
  '💌': Mail,
  '✈️': Plane,
  '🎧': Headphones,
  '🌲': TreePine,
  '💫': Orbit,
  '👟': Footprints,
  '📷': Camera,
  '🧸': ToyBrick,
  '💍': Gem,
};
export const stickers = Object.keys(shapes);
export function Sticker({ value }: { value: string }) {
  const Icon = shapes[value as keyof typeof shapes] ?? Gift;
  return (
    <span
      aria-hidden
      className="relative inline-grid place-items-center drop-shadow-[0_2px_0_#101d3d30]"
    >
      <Icon size="1.08em" strokeWidth={3.8} stroke="white" fill="white" />
      <Icon
        className="absolute"
        size="1.08em"
        strokeWidth={1.6}
        stroke="var(--color-ink)"
        fill={['🎁', '🎂', '🎧', '🌲'].includes(value) ? 'var(--color-cherry)' : 'white'}
      />
      {value === '💌' && (
        <svg aria-hidden className="absolute w-[55%] top-[35%]" viewBox="0 0 32 28">
          <path fill="var(--color-cherry)" d="M16 27 3 14C-6 4 8-6 16 5 24-6 38 4 29 14Z" />
        </svg>
      )}
    </span>
  );
}
export function Star() {
  return (
    <svg
      aria-hidden
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
    >
      <path d="M12 1v22M1 12h22M4 4l16 16M20 4 4 20" />
    </svg>
  );
}
