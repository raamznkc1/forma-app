import Svg, { Circle, Path, Rect } from 'react-native-svg';

type P = { size?: number; color: string; filled?: boolean };

export const IconToday = ({ size = 24, color, filled }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="8.5" stroke={color} strokeWidth={2} fill={filled ? color : 'none'} />
    <Path d="M12 7v5l3 2" stroke={filled ? '#0A0A0B' : color} strokeWidth={2} strokeLinecap="round" />
  </Svg>
);

export const IconTrain = ({ size = 24, color, filled }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x="2" y="9" width="3" height="6" rx="1" fill={color} />
    <Rect x="19" y="9" width="3" height="6" rx="1" fill={color} />
    <Rect x="5" y="6" width="3.5" height="12" rx="1.2" fill={filled ? color : 'none'} stroke={color} strokeWidth={2} />
    <Rect x="15.5" y="6" width="3.5" height="12" rx="1.2" fill={filled ? color : 'none'} stroke={color} strokeWidth={2} />
    <Path d="M8.5 12h7" stroke={color} strokeWidth={2.4} />
  </Svg>
);

export const IconFood = ({ size = 24, color, filled }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 21c-4.5 0-8-3.2-8-8 0-3.5 2.4-6 5.2-6 1.2 0 2 .5 2.8.5s1.6-.5 2.8-.5C17.6 7 20 9.5 20 13c0 4.8-3.5 8-8 8z"
      stroke={color}
      strokeWidth={2}
      fill={filled ? color : 'none'}
    />
    <Path d="M12 7c0-2 1-3.5 3-4" stroke={color} strokeWidth={2} strokeLinecap="round" />
  </Svg>
);

export const IconBody = ({ size = 24, color, filled }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x="3" y="7" width="18" height="10" rx="2.5" stroke={color} strokeWidth={2} fill={filled ? color : 'none'} />
    <Path d="M7 7v4M11 7v3M15 7v4M19 7v3" stroke={filled ? '#0A0A0B' : color} strokeWidth={2} strokeLinecap="round" />
  </Svg>
);

export const IconMe = ({ size = 24, color, filled }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="8" r="4" stroke={color} strokeWidth={2} fill={filled ? color : 'none'} />
    <Path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" stroke={color} strokeWidth={2} strokeLinecap="round" fill={filled ? color : 'none'} />
  </Svg>
);

export const IconPlus = ({ size = 20, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M12 5v14M5 12h14" stroke={color} strokeWidth={2.6} strokeLinecap="round" />
  </Svg>
);

export const IconBack = ({ size = 22, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M15 5l-7 7 7 7" stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const IconClose = ({ size = 22, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M6 6l12 12M18 6L6 18" stroke={color} strokeWidth={2.4} strokeLinecap="round" />
  </Svg>
);

export const IconCheck = ({ size = 18, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M5 12.5l4.5 4.5L19 7.5" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const IconTrash = ({ size = 18, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const IconStar = ({ size = 18, color, filled }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"
      stroke={color}
      strokeWidth={2}
      strokeLinejoin="round"
      fill={filled ? color : 'none'}
    />
  </Svg>
);

export const IconSearch = ({ size = 18, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="11" cy="11" r="6.5" stroke={color} strokeWidth={2.2} />
    <Path d="M16 16l4.5 4.5" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
  </Svg>
);

export const IconDrop = ({ size = 20, color, filled }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M12 3s6.5 7 6.5 11.5a6.5 6.5 0 01-13 0C5.5 10 12 3 12 3z" stroke={color} strokeWidth={2} fill={filled ? color : 'none'} />
  </Svg>
);

export const IconFlame = ({ size = 20, color, filled }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 22c4 0 7-2.8 7-6.8 0-4.2-3.4-6.2-4-10.2-2.2 1.6-3.3 3.6-3.4 6-1-.8-1.6-2-1.8-3.4C7.4 9.4 5 12 5 15.2 5 19.2 8 22 12 22z"
      stroke={color}
      strokeWidth={2}
      strokeLinejoin="round"
      fill={filled ? color : 'none'}
    />
  </Svg>
);

export const IconTimer = ({ size = 20, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="13" r="8" stroke={color} strokeWidth={2} />
    <Path d="M12 9v4l2.5 2M9 2h6" stroke={color} strokeWidth={2} strokeLinecap="round" />
  </Svg>
);

export const IconChevron = ({ size = 18, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M9 5l7 7-7 7" stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);
