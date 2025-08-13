import { Tile, WinConditions, ScoringResult, ScoringPattern, PaymentCalculation, Kong } from './mahjong-types';

export class MahjongScorer {
  private static readonly PATTERNS: ScoringPattern[] = [
    {
      name: '平糊',
      englishName: 'All Chows',
      faan: 1,
      description: 'Every meld is a chow (sequence)',
      detected: false
    },
    {
      name: '對對糊',
      englishName: 'All Pongs/Kongs',
      faan: 3,
      description: 'Every meld is a pung or kong',
      detected: false
    },
    {
      name: '三槓子',
      englishName: 'Three Kongs',
      faan: 3,
      description: 'Hand contains three kongs',
      detected: false
    },
    {
      name: '混一色',
      englishName: 'All Suit and Honors',
      faan: 3,
      description: 'Only honor tiles and one suit',
      detected: false
    },
    {
      name: '清一色',
      englishName: 'One Suit Only',
      faan: 6,
      description: 'Only tiles from one suit',
      detected: false
    },
    {
      name: '小三元',
      englishName: 'Little Three Dragons',
      faan: 4,
      description: 'Two dragon pungs/kongs and a pair of the third dragon',
      detected: false
    },
    {
      name: '七對子',
      englishName: 'Seven Pairs',
      faan: 4,
      description: 'Hand consists of seven pairs',
      detected: false
    },
    {
      name: '三暗刻',
      englishName: 'Three Concealed Pongs + Kongs',
      faan: 3,
      description: 'Three concealed pungs or kongs',
      detected: false
    },
    {
      name: '門前清',
      englishName: 'Concealed Hand',
      faan: 0,
      description: 'No exposed melds',
      detected: false
    },
    {
      name: '自摸',
      englishName: 'Self-drawn',
      faan: 1,
      description: 'Win by drawing winning tile yourself',
      detected: false
    },
    {
      name: '中',
      englishName: 'Red Dragon',
      faan: 1,
      description: 'Pung or kong of red dragons',
      detected: false
    },
    {
      name: '發',
      englishName: 'Green Dragon',
      faan: 1,
      description: 'Pung or kong of green dragons',
      detected: false
    },
    {
      name: '白',
      englishName: 'White Dragon',
      faan: 1,
      description: 'Pung or kong of white dragons',
      detected: false
    },
    {
      name: '圈風牌',
      englishName: 'Round Wind',
      faan: 1,
      description: 'Pung or kong of round wind',
      detected: false
    },
    {
      name: '門風牌',
      englishName: 'Seat Wind',
      faan: 1,
      description: 'Pung or kong of your seat wind',
      detected: false
    },
    {
      name: '十三幺',
      englishName: 'Thirteen Orphans',
      faan: 13,
      description: 'Special hand with all terminals and honors',
      detected: false
    },
    {
      name: '明槓',
      englishName: 'Exposed Kong',
      faan: 1,
      description: 'Each exposed kong (melded from discard)',
      detected: false
    }
  ];

  static scoreHand(tiles: Tile[], winConditions: WinConditions): ScoringResult {
    const expectedTiles = 14 + winConditions.kongs.length; // Each kong adds 1 extra tile
    if (tiles.length !== expectedTiles) {
      return {
        patterns: [],
        totalFaan: 0,
        baseScore: 0,
        finalScore: 0,
        isValidHand: false,
        errorMessage: `Invalid hand size: ${tiles.length} tiles (expected ${expectedTiles} with ${winConditions.kongs.length} kong${winConditions.kongs.length !== 1 ? 's' : ''})`
      };
    }

    // Check for valid tile counts (max 4 of each type)
    const tileCounts = this.countTiles(tiles);
    for (const [key, count] of Array.from(tileCounts.entries())) {
      if (count > 4) {
        return {
          patterns: [],
          totalFaan: 0,
          baseScore: 0, 
          finalScore: 0,
          isValidHand: false,
          errorMessage: `Too many ${key} tiles: ${count} (max 4)`
        };
      }
    }

    // Detect patterns
    const detectedPatterns = this.detectPatterns(tiles, winConditions);
    const totalFaan = detectedPatterns.reduce((sum, pattern) => sum + (pattern.detected ? pattern.faan : 0), 0);

    // Check minimum faan requirement
    if (totalFaan < 3) {
      return {
        patterns: detectedPatterns,
        totalFaan,
        baseScore: 0,
        finalScore: 0,
        isValidHand: false,
        errorMessage: `Insufficient faan: ${totalFaan} (minimum 3 required)`
      };
    }

    const baseScore = this.calculateBaseScore(totalFaan);
    const finalScore = this.applyModifiers(baseScore, winConditions);

    return {
      patterns: detectedPatterns,
      totalFaan,
      baseScore,
      finalScore,
      isValidHand: true
    };
  }

  static calculatePayments(scoringResult: ScoringResult, winConditions: WinConditions): PaymentCalculation {
    if (!scoringResult.isValidHand) {
      return {
        eastPayment: 0,
        southPayment: 0,
        westPayment: 0,
        northPayment: 0,
        totalReceived: 0
      };
    }

    const basePayment = scoringResult.finalScore;
    let eastPayment = basePayment;
    let southPayment = basePayment;
    let westPayment = basePayment;
    let northPayment = basePayment;

    // Apply doubling rules based on win conditions
    if (winConditions.winType === 'selfdraw') {
      // Self-draw: all players pay double
      eastPayment *= 2;
      southPayment *= 2;
      westPayment *= 2;
      northPayment *= 2;
    } else if (winConditions.winType === 'discard' && winConditions.discardedBy) {
      // Discard win: the player who discarded pays double
      switch (winConditions.discardedBy) {
        case 'south':
          southPayment *= 2;
          break;
        case 'west':
          westPayment *= 2;
          break;
        case 'north':
          northPayment *= 2;
          break;
        case 'east':
          eastPayment *= 2;
          break;
      }
    }

    // If player is dealer (East), all payments are doubled
    if (winConditions.playerPosition === 'east') {
      eastPayment *= 2;
      southPayment *= 2;
      westPayment *= 2;
      northPayment *= 2;
    }

    // Set winner's payment to 0
    switch (winConditions.playerPosition) {
      case 'east':
        eastPayment = 0;
        break;
      case 'south':
        southPayment = 0;
        break;
      case 'west':
        westPayment = 0;
        break;
      case 'north':
        northPayment = 0;
        break;
    }

    const totalReceived = eastPayment + southPayment + westPayment + northPayment;

    return {
      eastPayment: -eastPayment,
      southPayment: -southPayment,
      westPayment: -westPayment,
      northPayment: -northPayment,
      totalReceived
    };
  }

  private static countTiles(tiles: Tile[]): Map<string, number> {
    const counts = new Map<string, number>();
    tiles.forEach(tile => {
      const key = `${tile.suit}-${tile.value}`;
      counts.set(key, (counts.get(key) || 0) + 1);
    });
    return counts;
  }

  private static detectPatterns(tiles: Tile[], winConditions: WinConditions): ScoringPattern[] {
    const patterns = [...this.PATTERNS];

    // Check for Thirteen Orphans
    if (this.isThirteenOrphans(tiles)) {
      patterns.find(p => p.englishName === 'Thirteen Orphans')!.detected = true;
      return patterns; // Special hand, no other patterns count
    }

    // Score user-specified kongs
    const exposedKongs = winConditions.kongs.filter(kong => !kong.concealed);

    // Add faan for exposed kongs only (1 faan each)
    // Concealed kongs don't give faan points in HK mahjong
    if (exposedKongs.length > 0) {
      const exposedKongPattern = patterns.find(p => p.englishName === 'Exposed Kong')!;
      exposedKongPattern.detected = true;
      exposedKongPattern.faan = 1 * exposedKongs.length;
      exposedKongPattern.description = `${exposedKongs.length} exposed kong${exposedKongs.length > 1 ? 's' : ''} (1 faan each)`;
    }

    // Check for Seven Pairs (only if no kongs)
    if (winConditions.kongs.length === 0 && this.isSevenPairs(tiles)) {
      patterns.find(p => p.englishName === 'Seven Pairs')!.detected = true;
    } else if (winConditions.kongs.length === 0) {
      // Check for regular hand patterns (only if no kongs for simplicity)
      const melds = this.findMelds(tiles);

      //Debug
      console.log('Input tiles:', tiles);
      console.log('CheckedMelds:', melds);
      
      if (this.isAllChows(melds)) {
        patterns.find(p => p.englishName === 'All Chows')!.detected = true;
      }
      
      if (this.isAllPungs(melds)) {
        patterns.find(p => p.englishName === 'All Pongs/Kongs')!.detected = true;
      }
    }

    // Check suit patterns
    const suits = new Set(tiles.map(t => t.suit));
    const hasHonors = suits.has('winds') || suits.has('dragons');
    const suitCount = Array.from(suits).filter(s => s !== 'winds' && s !== 'dragons').length;

    if (suitCount === 1 && hasHonors) {
      patterns.find(p => p.englishName === 'All Suit and Honors')!.detected = true;
    } else if (suitCount === 1 && !hasHonors) {
      patterns.find(p => p.englishName === 'One Suit Only')!.detected = true;
    }

    // Check for Three Kongs
    if (winConditions.kongs.length >= 3) {
      patterns.find(p => p.englishName === 'Three Kongs')!.detected = true;
    }

    // Check for Little Three Dragons
    if (this.isLittleThreeDragons(tiles)) {
      patterns.find(p => p.englishName === 'Little Three Dragons')!.detected = true;
    }

    // Check for Three Concealed Pongs + Kongs
    if (this.hasThreeConcealedPongs(tiles, winConditions)) {
      patterns.find(p => p.englishName === 'Three Concealed Pongs + Kongs')!.detected = true;
    }

    // Check dragon patterns
    this.checkDragonPatterns(tiles, patterns);

    // Check wind patterns
    this.checkWindPatterns(tiles, winConditions, patterns);

    // Check win condition patterns
    if (winConditions.winType === 'selfdraw') {
      patterns.find(p => p.englishName === 'Self-drawn')!.detected = true;
    }

    if (winConditions.concealed) {
      patterns.find(p => p.englishName === 'Concealed Hand')!.detected = true;
    }

    return patterns;
  }

  private static isThirteenOrphans(tiles: Tile[]): boolean {
    const required = [
      'dots-1', 'dots-9', 'bamboo-1', 'bamboo-9', 'chars-1', 'chars-9',
      'winds-east', 'winds-south', 'winds-west', 'winds-north',
      'dragons-red', 'dragons-green', 'dragons-white'
    ];

    const tileCounts = this.countTiles(tiles);
    const keys = Array.from(tileCounts.keys());
    
    // Must have exactly one of each terminal/honor and one pair
    if (keys.length !== 13) return false;
    
    let pairFound = false;
    for (const key of keys) {
      if (!required.includes(key)) return false;
      const count = tileCounts.get(key)!;
      if (count === 2) {
        if (pairFound) return false;
        pairFound = true;
      } else if (count !== 1) {
        return false;
      }
    }
    
    return pairFound;
  }
  
  private static isSevenPairs(tiles: Tile[]): boolean {
    const idCounts = new Map<string, number>();
    tiles.forEach(tile => {
      idCounts.set(tile.id, (idCounts.get(tile.id) || 0) + 1);
    });

    return idCounts.size === 7 && 
           Array.from(idCounts.values()).every(count => count === 2);
  }

  private static findMelds(tiles: Tile[]): string[] {
    const melds: string[] = [];
    const tileGroups = this.groupTilesByType(tiles);

    // Find pungs/kongs (3 or 4 identical tiles)
    for (const [tileKey, tileList] of tileGroups.entries()) {
      if (tileList.length >= 3) {
        // Handle kongs (4 identical tiles)
        if (tileList.length === 4) {
          melds.push(`kong:${tileKey}`);
        } else if (tileList.length === 3) {
          melds.push(`pung:${tileKey}`);
        }
      }
    }

    // Find chows (sequences) - only possible with numbered suits
    const numberedSuits: TileSuit[] = ['bamboo', 'chars', 'dots'];

    for (const suit of numberedSuits) {
      const suitTiles = tiles.filter(tile => tile.suit === suit);
      const sequences = this.findSequences(suitTiles);
      sequences.forEach(seq => melds.push(`chow:${seq}`));
    }

    // Debug logging
    console.log('Input tiles:', tiles);
    console.log('Found melds:', melds);

    return melds;
  }

  private static groupTilesByType(tiles: Tile[]): Map<string, Tile[]> {
    const groups = new Map<string, Tile[]>();

    for (const tile of tiles) {
      const key = `${tile.suit}-${tile.value}`;
      if (!groups.has(key)) {
        groups.set(key, []);
      }
      groups.get(key)!.push(tile);
    }

    return groups;
  }

  private static findSequences(suitTiles: Tile[]): string[] {
    if (suitTiles.length < 3) return [];

    const sequences: string[] = [];
    const suit = suitTiles[0].suit;

    // Sort tiles by value
    const sortedTiles = [...suitTiles].sort((a, b) => (a.value as number) - (b.value as number));

    // Check for sequences of 3 consecutive tiles
    for (let i = 0; i <= sortedTiles.length - 3; i++) {
      const val1 = sortedTiles[i].value as number;
      const val2 = sortedTiles[i + 1].value as number;
      const val3 = sortedTiles[i + 2].value as number;

      if (val2 === val1 + 1 && val3 === val2 + 1) {
        sequences.push(`${suit}-${val1}-${val2}-${val3}`);
        // Skip the tiles we just used
        i += 2;
      }
    }

    return sequences;
  }

  private static isAllChows(melds: string[]): boolean {
    // Check if all melds are sequences (chows)
    return melds.length === 4 && melds.every(meld => meld.startsWith('chow:'));
  }

  private static isAllPungs(melds: string[]): boolean {
    // Check if all melds are triplets/quadruplets (pungs/kongs)
    return melds.length === 4 && melds.every(meld => 
      meld.startsWith('pung:') || meld.startsWith('kong:')
    );
  }

  private static checkDragonPatterns(tiles: Tile[], patterns: ScoringPattern[]): void {
    const dragonCounts = {
      red: tiles.filter(t => t.suit === 'dragons' && t.value === 'red').length,
      green: tiles.filter(t => t.suit === 'dragons' && t.value === 'green').length,
      white: tiles.filter(t => t.suit === 'dragons' && t.value === 'white').length
    };

    if (dragonCounts.red >= 3) {
      patterns.find(p => p.englishName === 'Red Dragon')!.detected = true;
    }
    if (dragonCounts.green >= 3) {
      patterns.find(p => p.englishName === 'Green Dragon')!.detected = true;
    }
    if (dragonCounts.white >= 3) {
      patterns.find(p => p.englishName === 'White Dragon')!.detected = true;
    }
  }

  private static checkWindPatterns(tiles: Tile[], winConditions: WinConditions, patterns: ScoringPattern[]): void {
    const windCounts = {
      east: tiles.filter(t => t.suit === 'winds' && t.value === 'east').length,
      south: tiles.filter(t => t.suit === 'winds' && t.value === 'south').length,
      west: tiles.filter(t => t.suit === 'winds' && t.value === 'west').length,
      north: tiles.filter(t => t.suit === 'winds' && t.value === 'north').length
    };

    // Check round wind
    if (windCounts[winConditions.roundWind] >= 3) {
      patterns.find(p => p.englishName === 'Round Wind')!.detected = true;
    }

    // Check seat wind
    if (windCounts[winConditions.playerPosition] >= 3) {
      patterns.find(p => p.englishName === 'Seat Wind')!.detected = true;
    }
  }

  private static calculateBaseScore(faan: number): number {
    // Hong Kong scoring: exponential base on faan
    if (faan < 3) return 0;
    if (faan === 3) return 1;
    if (faan === 4) return 2;
    if (faan === 5) return 4;
    if (faan === 6) return 8;
    if (faan === 7) return 16;
    if (faan >= 13) return 500; // Limit hand
    return Math.pow(2, faan - 3);
  }

  private static applyModifiers(baseScore: number, winConditions: WinConditions): number {
    let finalScore = baseScore;

    // Apply any additional modifiers based on win conditions
    // For now, just return base score
    return finalScore;
  }

  private static isLittleThreeDragons(tiles: Tile[]): boolean {
    const dragonCounts = {
      red: tiles.filter(t => t.suit === 'dragons' && t.value === 'red').length,
      green: tiles.filter(t => t.suit === 'dragons' && t.value === 'green').length,
      white: tiles.filter(t => t.suit === 'dragons' && t.value === 'white').length
    };

    // Little Three Dragons: two dragon pungs/kongs and a pair of the third dragon
    const pungs = Object.values(dragonCounts).filter(count => count >= 3).length;
    const pairs = Object.values(dragonCounts).filter(count => count === 2).length;
    
    return pungs === 2 && pairs === 1;
  }

  private static hasThreeConcealedPongs(tiles: Tile[], winConditions: WinConditions): boolean {
    const tileCounts = this.countTiles(tiles);
    let concealedPongs = 0;

    // Check if it is concealed hands
    if (winConditions.concealed == true) {
      // Count concealed pungs from tiles (3 of the same tile)
      for (const count of Array.from(tileCounts.values())) {
        if (count >= 3) {
          concealedPongs++;
        }
      }
      // Add concealed kongs
      const concealedKongs = winConditions.kongs.filter(kong => kong.concealed).length;
      concealedPongs += concealedKongs;
      
    }
    
    return concealedPongs >= 3;
  }

  private static detectKongs(tiles: Tile[]): Kong[] {
    const tileCounts = this.countTiles(tiles);
    const kongs: Kong[] = [];

    for (const [tileKey, count] of Array.from(tileCounts.entries())) {
      if (count === 4) {
        // For now, assume all kongs are concealed unless specified otherwise
        // In a real implementation, this would depend on game state/meld tracking
        kongs.push({
          tileType: tileKey,
          concealed: true,
          id: `auto-kong-${tileKey}-${Date.now()}`
        });
      }
    }

    return kongs;
  }
}
