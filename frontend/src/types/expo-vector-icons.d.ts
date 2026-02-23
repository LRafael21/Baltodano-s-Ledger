declare module '@expo/vector-icons' {
  import type { ComponentType } from 'react';
  type IconProps = { name: string; size?: number; color?: string; style?: unknown; [key: string]: unknown };
  export const Ionicons: ComponentType<IconProps>;
  export const MaterialIcons: ComponentType<IconProps>;
}
