export type TileSuit = 'dots' | 'bamboo' | 'chars' | 'winds' | 'dragons';
export type TileValue = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type WindValue = 'east' | 'south' | 'west' | 'north';
export type DragonValue = 'red' | 'green' | 'white';

export interface Tile {
  suit: TileSuit;
  value: TileValue | WindValue | DragonValue;
  id: string;
}

export interface WinConditions {
  winType: 'discard' | 'selfdraw';
  playerPosition: WindValue;
  prevalentWind: WindValue;
  concealed: boolean;
}

export interface ScoringPattern {
  name: string;
  englishName: string;
  faan: number;
  description: string;
  detected: boolean;
}

export interface ScoringResult {
  patterns: ScoringPattern[];
  totalFaan: number;
  baseScore: number;
  finalScore: number;
  isValidHand: boolean;
  errorMessage?: string;
}

export interface PaymentCalculation {
  eastPayment: number;
  southPayment: number;
  westPayment: number;
  northPayment: number;
  totalReceived: number;
}

export const TILE_NAMES = {
  dots: {
    1: '1筒', 2: '2筒', 3: '3筒', 4: '4筒', 5: '5筒',
    6: '6筒', 7: '7筒', 8: '8筒', 9: '9筒'
  },
  bamboo: {
    1: '1索', 2: '2索', 3: '3索', 4: '4索', 5: '5索',
    6: '6索', 7: '7索', 8: '8索', 9: '9索'
  },
  chars: {
    1: '1萬', 2: '2萬', 3: '3萬', 4: '4萬', 5: '5萬',
    6: '6萬', 7: '7萬', 8: '8萬', 9: '9萬'
  },
  winds: {
    east: '東', south: '南', west: '西', north: '北'
  },
  dragons: {
    red: '中', green: '發', white: '白'
  }
};

export const TILE_COLORS = {
  dots: 'text-red-600',
  bamboo: 'text-green-600',
  chars: 'text-blue-600',
  winds: 'text-purple-600',
  dragons: 'text-orange-600'
};
