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
  kongs: Kong[]; // Array of user-specified kongs
  discardedBy?: WindValue; // Which player discarded the winning tile (for discard wins only)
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

export interface Kong {
  tileType: string; // e.g., "dots-1", "winds-east"
  concealed: boolean;
  id: string; // Unique identifier for the kong
}

export const TILE_NAMES = {
  dots: {
    1: '1🀙', 2: '2🀚', 3: '3🀛', 4: '4🀜', 5: '5🀝',
    6: '6🀞', 7: '7🀟', 8: '8🀠', 9: '9🀡'
  },
  bamboo: {
    1: '1🀐', 2: '2🀑', 3: '3🀒', 4: '4🀓', 5: '5🀔', 6: '6🀕',
    7: '7🀖', 8: '8🀗', 9: '9🀘'
  },
  chars: {
    1: '1🀇', 2: '2🀈', 3: '3🀉', 4: '4🀊', 5: '5🀋',
    6: '6🀌', 7: '7🀍', 8: '8🀎', 9: '9🀏'
  },
  winds: {
    east: '東', south: '南', west: '西', north: '北'
  },
  dragons: {
    red: '中🀄︎', green: '發🀅', white: '白🀆'
  }
};

export const TILE_COLORS = {
  dots: 'text-red-600',
  bamboo: 'text-green-600',
  chars: 'text-blue-600',
  winds: 'text-purple-600',
  dragons: 'text-orange-600'
};
