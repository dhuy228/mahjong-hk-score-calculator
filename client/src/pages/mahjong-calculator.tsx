import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Coins,
  HelpCircle,
  Settings,
  Save,
  FolderOpen,
  RefreshCw,
  Info,
  AlertCircle,
  CheckCircle,
  Instagram,
} from "lucide-react";

import {
  Tile,
  TileSuit,
  WinConditions,
  TILE_NAMES,
  TILE_COLORS,
} from "@/lib/mahjong-types";
import { MahjongScorer } from "@/lib/mahjong-scoring";
import { apiRequest } from "@/lib/queryClient";

export default function MahjongCalculator() {
  const [selectedTiles, setSelectedTiles] = useState<Tile[]>([]);
  const [winConditions, setWinConditions] = useState<WinConditions>({
    winType: "discard",
    playerPosition: "east",
    roundWind: "east",
    concealed: false,
    kongs: [],
    discardedBy: "east",
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Calculate scoring in real-time
  const scoringResult = MahjongScorer.scoreHand(selectedTiles, winConditions);
  const paymentCalculation = MahjongScorer.calculatePayments(
    scoringResult,
    winConditions,
  );

  // Queries and mutations for saved hands
  const { data: savedHands } = useQuery({
    queryKey: ["/api/saved-hands"],
  });

  const saveHandMutation = useMutation({
    mutationFn: async (data: {
      name: string;
      tiles: Tile[];
      winConditions: WinConditions;
    }) => {
      const response = await apiRequest("POST", "/api/saved-hands", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/saved-hands"] });
      toast({
        title: "Hand Saved",
        description: "Your hand configuration has been saved successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Save Failed",
        description: "Failed to save hand configuration.",
        variant: "destructive",
      });
    },
  });

  const createTile = (suit: TileSuit, value: any): Tile => ({
    suit,
    value,
    id: `${suit}-${value}-${Date.now()}-${Math.random()}`,
  });

  const selectTile = (suit: TileSuit, value: any) => {
    const maxTiles = 14 + winConditions.kongs.length;
    if (selectedTiles.length >= maxTiles) {
      toast({
        title: "Hand Full",
        description: `You can only select ${maxTiles} tiles for a winning hand${winConditions.kongs.length > 0 ? ` (14 + ${winConditions.kongs.length} kong${winConditions.kongs.length > 1 ? "s" : ""})` : ""}.`,
        variant: "destructive",
      });
      return;
    }

    // Check if we already have 4 of this tile type
    const existingCount = selectedTiles.filter(
      (t) => t.suit === suit && t.value === value,
    ).length;

    if (existingCount >= 4) {
      toast({
        title: "Tile Limit Reached",
        description: "You can only have 4 of each tile type.",
        variant: "destructive",
      });
      return;
    }

    const newTile = createTile(suit, value);
    setSelectedTiles([...selectedTiles, newTile]);
  };

  const removeTile = (tileId: string) => {
    setSelectedTiles(selectedTiles.filter((t) => t.id !== tileId));
  };

  const clearSelection = () => {
    setSelectedTiles([]);
  };

  // Kong management functions
  const addKong = (suit: TileSuit, value: any, concealed: boolean = true) => {
    const tileKey = `${suit}-${value}`;
    const kongId = `kong-${Date.now()}-${Math.random()}`;
    const newKong = { tileType: tileKey, concealed, id: kongId };
    setWinConditions((prev) => ({ ...prev, kongs: [...prev.kongs, newKong] }));
  };

  const removeKong = (kongId: string) => {
    setWinConditions((prev) => ({
      ...prev,
      kongs: prev.kongs.filter((k) => k.id !== kongId),
    }));
  };

  const saveCurrentHand = () => {
    const expectedTiles = 14 + winConditions.kongs.length;
    if (selectedTiles.length !== expectedTiles) {
      toast({
        title: "Invalid Hand",
        description: `Please select exactly ${expectedTiles} tiles${winConditions.kongs.length > 0 ? ` (including ${winConditions.kongs.length} kong${winConditions.kongs.length > 1 ? "s" : ""})` : ""} before saving.`,
        variant: "destructive",
      });
      return;
    }

    const name = `Hand ${new Date().toLocaleString()}`;
    saveHandMutation.mutate({
      name,
      tiles: selectedTiles,
      winConditions,
    });
  };

  const renderTileSelector = (
    suit: TileSuit,
    values: any[],
    title: string,
    colorClass: string,
  ) => (
    <div className="mb-6">
      <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center">
        <span
          className={`w-3 h-3 rounded-full ƒmr-2 ${colorClass.replace("text-", "bg-")}`}
        ></span>
        {title}
      </h3>
      <div
        className={`grid gap-2 ${suit === "winds" || suit === "dragons" ? "grid-cols-4" : "grid-cols-9"}`}
      >
        {values.map((value) => {
          const existingCount = selectedTiles.filter(
            (t) => t.suit === suit && t.value === value,
          ).length;
          const maxTiles = 14 + winConditions.kongs.length;
          const isDisabled =
            existingCount >= 4 || selectedTiles.length >= maxTiles;
          const tileKey = `${suit}-${value}`;
          const isKong = winConditions.kongs.some(
            (k) => k.tileType === tileKey,
          );
          const canMakeKong = existingCount === 4 && !isKong;

          return (
            <div key={`${suit}-${value}`} className="relative">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      className={`
                        w-10 h-14 border-2 rounded-lg flex items-center justify-center text-sm font-medium
                        transition-all duration-200 user-select-none relative
                        ${
                          isDisabled
                            ? "border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed"
                            : "border-gray-300 bg-white hover:border-primary hover:-translate-y-1 hover:shadow-lg cursor-pointer"
                        }
                        ${isKong ? "border-orange-500 bg-orange-100" : ""}
                        ${colorClass}
                      `}
                      onClick={() => !isDisabled && selectTile(suit, value)}
                      disabled={isDisabled}
                    >
                      {
                        TILE_NAMES[suit][
                          value as keyof (typeof TILE_NAMES)[typeof suit]
                        ]
                      }
                      {existingCount > 0 && (
                        <span className="absolute -top-1 -right-1 bg-primary text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                          {existingCount}
                        </span>
                      )}
                      {isKong && (
                        <span className="absolute -bottom-1 -right-1 bg-orange-600 text-white text-xs rounded-full w-3 h-3 flex items-center justify-center leading-none">
                          K
                        </span>
                      )}
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>
                      {suit} {value} ({existingCount}/4)
                      {isKong ? " - Kong" : ""}
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              {/* Kong Add Button */}
              {canMakeKong && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        className="absolute -bottom-1 -left-1 w-4 h-4 bg-green-600 text-white text-xs rounded-full flex items-center justify-center hover:bg-green-700 transition-colors"
                        onClick={() => addKong(suit, value, true)}
                        title="Make Kong"
                      >
                        +
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Make Kong from these 4 tiles</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-surface">
        {/* Header */}
        <header className="bg-gradient-to-br from-pink-500 to-rose-500 shadow-lg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center border border-white/30">
                  <Coins className="text-white" size={20} />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-white">
                    Hong Kong Mahjong Scorer
                  </h1>
                  <p className="text-sm text-pink-100">
                    Calculate your winning hand points
                  </p>
                </div>
              </div>
            </div>

            {/* Compact Instagram Section */}
            <div className="mt-2 pt-2 border-t border-white/20">
              <a 
                href="https://instagram.com/luckytiles.social"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center space-x-2 text-pink-100 hover:text-white transition-colors group py-1"
              >
                <Instagram size={16} className="group-hover:scale-110 transition-transform" />
                <div className="text-center">
                  <span className="text-xs font-medium">Follow us on Instagram</span>
                  <span className="text-xs ml-1">400 followers</span>
                </div>
              </a>
            </div>
          </div>
        </header>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Tile Selector */}
            <div className="lg:col-span-2">
              <Card className="shadow-md">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-semibold text-gray-900">
                      Select Your Winning Hand
                    </h2>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-600">
                        Selected: {selectedTiles.length}/
                        {14 + winConditions.kongs.length}
                        {winConditions.kongs.length > 0 && (
                          <span className="ml-2 text-orange-600 font-medium">
                            ({winConditions.kongs.length} Kong
                            {winConditions.kongs.length > 1 ? "s" : ""})
                          </span>
                        )}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={clearSelection}
                        disabled={selectedTiles.length === 0}
                      >
                        Clear All
                      </Button>
                    </div>
                  </div>

                  {/* Selected Tiles Display */}
                  <div className="mb-6 p-4 bg-gray-50 rounded-lg min-h-16">
                    <h3 className="text-sm font-medium text-gray-700 mb-2">
                      Your Hand
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedTiles.length === 0 ? (
                        <div className="text-sm text-gray-500">
                          Click tiles below to add to your hand
                        </div>
                      ) : (
                        selectedTiles.map((tile) => {
                          // Check if this tile is part of a user-specified kong
                          const tileKey = `${tile.suit}-${tile.value}`;
                          const isPartOfKong = winConditions.kongs.some(
                            (kong) => kong.tileType === tileKey,
                          );

                          return (
                            <button
                              key={tile.id}
                              className={`
                                w-8 h-11 border rounded text-xs font-medium
                                hover:bg-red-50 cursor-pointer transition-colors relative
                                ${
                                  isPartOfKong
                                    ? "border-orange-500 bg-orange-100"
                                    : "border-primary bg-blue-50"
                                }
                                ${TILE_COLORS[tile.suit]}
                              `}
                              onClick={() => removeTile(tile.id)}
                              title={
                                isPartOfKong
                                  ? "Part of Kong - Click to remove"
                                  : "Click to remove"
                              }
                            >
                              {
                                TILE_NAMES[tile.suit][
                                  tile.value as keyof (typeof TILE_NAMES)[typeof tile.suit]
                                ]
                              }
                              {isPartOfKong && (
                                <span className="absolute -top-1 -right-1 bg-orange-600 text-white text-xs rounded-full w-3 h-3 flex items-center justify-center text-xs leading-none">
                                  K
                                </span>
                              )}
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>

                  {/* Kong Management */}
                  <div className="mb-6 p-4 bg-orange-50 rounded-lg border border-orange-200">
                    <div className="flex items-center mb-2">
                      <h3 className="text-sm font-medium text-orange-700">
                        Kongs (槓)
                      </h3>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info size={14} className="ml-2 text-orange-400" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Manually specify which 4-tile sets are kongs</p>
                        </TooltipContent>
                      </Tooltip>
                    </div>

                    {winConditions.kongs.length > 0 ? (
                      <div className="flex flex-wrap gap-2 mb-2">
                        {winConditions.kongs.map((kong) => {
                          const [suit, value] = kong.tileType.split("-");
                          return (
                            <button
                              key={kong.id}
                              className="px-3 py-1 bg-orange-200 text-orange-800 text-sm rounded flex items-center gap-2 hover:bg-orange-300 transition-colors"
                              onClick={() => removeKong(kong.id)}
                              title="Click to remove kong"
                            >
                              {(TILE_NAMES as any)[suit][value]} ×4
                              <span className="text-orange-600 font-bold">
                                ×
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    ) : null}

                    <div className="text-xs text-orange-600">
                      Select 4 identical tiles, then use the green + button to
                      make a kong
                    </div>
                  </div>

                  {/* Tile Selection Grids */}
                  {renderTileSelector(
                    "dots",
                    [1, 2, 3, 4, 5, 6, 7, 8, 9],
                    "Dots (筒子)",
                    "text-red-600",
                  )}
                  {renderTileSelector(
                    "bamboo",
                    [1, 2, 3, 4, 5, 6, 7, 8, 9],
                    "Bamboo (索子)",
                    "text-green-600",
                  )}
                  {renderTileSelector(
                    "chars",
                    [1, 2, 3, 4, 5, 6, 7, 8, 9],
                    "Characters (萬子)",
                    "text-blue-600",
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {renderTileSelector(
                      "winds",
                      ["east", "south", "west", "north"],
                      "Winds (風牌)",
                      "text-purple-600",
                    )}
                    {renderTileSelector(
                      "dragons",
                      ["red", "green", "white"],
                      "Dragons (三元牌)",
                      "text-orange-600",
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Scoring Panel */}
            <div className="space-y-6">
              {/* Win Conditions */}
              <Card className="shadow-md">
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Win Conditions
                  </h3>

                  {/* Win Type */}
                  <div className="mb-4">
                    <Label className="text-sm font-medium text-gray-700 mb-2 block">
                      Win Type
                    </Label>
                    <RadioGroup
                      value={winConditions.winType}
                      onValueChange={(value: "discard" | "selfdraw") =>
                        setWinConditions({ ...winConditions, winType: value })
                      }
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="discard" id="discard" />
                        <Label htmlFor="discard" className="text-sm">
                          Won by Discard
                        </Label>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Info size={14} className="text-gray-400" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Someone discarded your winning tile</p>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="selfdraw" id="selfdraw" />
                        <Label htmlFor="selfdraw" className="text-sm">
                          Self-drawn Win (自摸)
                        </Label>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Info size={14} className="text-gray-400" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>You drew your winning tile yourself (+1 faan)</p>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                    </RadioGroup>
                  </div>

                  {/* Concealed Hand */}
                  <div className="mb-4">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="concealed"
                        checked={winConditions.concealed}
                        onCheckedChange={(checked) =>
                          setWinConditions({
                            ...winConditions,
                            concealed: !!checked,
                          })
                        }
                      />
                      <Label htmlFor="concealed" className="text-sm">
                        Concealed Hand (門前清)
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Info
                              size={14}
                              className="inline ml-1 text-gray-400"
                            />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>
                              Hand has no exposed melds (chows, pungs, or kongs)
                            </p>
                          </TooltipContent>
                        </Tooltip>
                      </Label>
                    </div>
                  </div>

                  {/* Discard-specific options */}
                  {winConditions.winType === "discard" && (
                    <div className="mb-4 p-3 bg-blue-50 rounded border border-blue-200">
                      <div>
                        <Label className="text-sm font-medium text-gray-700 mb-2 block">
                          Who discarded your winning tile?
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Info
                                size={14}
                                className="inline ml-1 text-gray-400"
                              />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>This player pays double the points</p>
                            </TooltipContent>
                          </Tooltip>
                        </Label>
                        <Select
                          value={winConditions.discardedBy || "south"}
                          onValueChange={(value: any) =>
                            setWinConditions({
                              ...winConditions,
                              discardedBy: value,
                            })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="south">
                              South Player (南家)
                            </SelectItem>
                            <SelectItem value="west">
                              West Player (西家)
                            </SelectItem>
                            <SelectItem value="north">
                              North Player (北家)
                            </SelectItem>
                            <SelectItem value="east">
                              East Player (東家)
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  )}

                  {/* Player Position */}
                  <div className="mb-4">
                    <Label className="text-sm font-medium text-gray-700 mb-2 block">
                      Your Position
                    </Label>
                    <Select
                      value={winConditions.playerPosition}
                      onValueChange={(value: any) =>
                        setWinConditions({
                          ...winConditions,
                          playerPosition: value,
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="east">East (Dealer 東家)</SelectItem>
                        <SelectItem value="south">South (南家)</SelectItem>
                        <SelectItem value="west">West (西家)</SelectItem>
                        <SelectItem value="north">North (北家)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Round Wind */}
                  <div className="mb-4">
                    <Label className="text-sm font-medium text-gray-700 mb-2 block">
                      Round Wind
                    </Label>
                    <Select
                      value={winConditions.roundWind}
                      onValueChange={(value: any) =>
                        setWinConditions({
                          ...winConditions,
                          roundWind: value,
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="east">East Round (東圈)</SelectItem>
                        <SelectItem value="south">
                          South Round (南圈)
                        </SelectItem>
                        <SelectItem value="west">West Round (西圈)</SelectItem>
                        <SelectItem value="north">
                          North Round (北圈)
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>

              {/* Scoring Results */}
              <Card className="shadow-md">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">
                      Scoring Results
                    </h3>
                    <Badge
                      variant="secondary"
                      className="bg-gradient-to-r from-blue-500 to-blue-600 text-white"
                    >
                      {scoringResult.totalFaan} Faan
                    </Badge>
                  </div>

                  {/* Hand Status */}
                  <div className="mb-4">
                    {selectedTiles.length !==
                    14 + winConditions.kongs.length ? (
                      <Alert>
                        <Info className="h-4 w-4" />
                        <AlertDescription>
                          Select {14 + winConditions.kongs.length} tiles to
                          calculate score
                          {winConditions.kongs.length > 0 && (
                            <span className="block text-orange-600 text-xs mt-1">
                              {winConditions.kongs.length} Kong
                              {winConditions.kongs.length > 1 ? "s" : ""}{" "}
                              specified - need {winConditions.kongs.length}{" "}
                              extra tile
                              {winConditions.kongs.length > 1 ? "s" : ""}
                            </span>
                          )}
                        </AlertDescription>
                      </Alert>
                    ) : !scoringResult.isValidHand ? (
                      <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>
                          {scoringResult.errorMessage}
                        </AlertDescription>
                      </Alert>
                    ) : (
                      <Alert className="border-green-200 bg-green-50">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <AlertDescription className="text-green-800">
                          Valid winning hand detected!
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>

                  {/* Detected Patterns */}
                  <div className="mb-4">
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">
                      Detected Patterns
                    </h4>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {scoringResult.patterns.filter((p) => p.detected)
                        .length === 0 ? (
                        <div className="text-sm text-gray-500">
                          No patterns detected yet
                        </div>
                      ) : (
                        scoringResult.patterns
                          .filter((p) => p.detected)
                          .map((pattern, index) => (
                            <div
                              key={index}
                              className="flex justify-between items-center py-1"
                            >
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <span className="text-sm text-gray-600 cursor-help">
                                    {pattern.name} ({pattern.englishName})
                                  </span>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>{pattern.description}</p>
                                </TooltipContent>
                              </Tooltip>
                              <Badge variant="outline" className="text-xs">
                                {pattern.faan} faan
                              </Badge>
                            </div>
                          ))
                      )}
                    </div>
                  </div>

                  {/* Base Score */}
                  <Separator className="my-4" />
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Base Score:</span>
                      <span className="font-medium">
                        {scoringResult.baseScore} points
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">
                        With Modifiers:
                      </span>
                      <span className="font-semibold text-lg text-green-600">
                        {scoringResult.finalScore} points
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Payment Calculation */}
              <Card className="shadow-md">
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Payment Calculation
                  </h3>

                  <div className="space-y-3">
                    {winConditions.playerPosition !== "east" && (
                      <div className="flex justify-between items-center py-2 border-b">
                        <span className="text-sm text-gray-600">
                          East Player:
                        </span>
                        <span className="font-medium text-red-600">
                          {paymentCalculation.eastPayment} points
                        </span>
                      </div>
                    )}
                    {winConditions.playerPosition !== "south" && (
                      <div className="flex justify-between items-center py-2 border-b">
                        <span className="text-sm text-gray-600">
                          South Player:
                        </span>
                        <span className="font-medium text-red-600">
                          {paymentCalculation.southPayment} points
                        </span>
                      </div>
                    )}
                    {winConditions.playerPosition !== "west" && (
                      <div className="flex justify-between items-center py-2 border-b">
                        <span className="text-sm text-gray-600">
                          West Player:
                        </span>
                        <span className="font-medium text-red-600">
                          {paymentCalculation.westPayment} points
                        </span>
                      </div>
                    )}
                    {winConditions.playerPosition !== "north" && (
                      <div className="flex justify-between items-center py-2 border-b">
                        <span className="text-sm text-gray-600">
                          North Player:
                        </span>
                        <span className="font-medium text-red-600">
                          {paymentCalculation.northPayment} points
                        </span>
                      </div>
                    )}

                    <div className="flex justify-between items-center pt-2 font-semibold">
                      <span className="text-gray-900">You receive:</span>
                      <span className="text-lg text-green-600">
                        +{paymentCalculation.totalReceived} points
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card className="shadow-md">
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Quick Actions
                  </h3>

                  <div className="space-y-3">
                    <Button
                      className="w-full"
                      onClick={saveCurrentHand}
                      disabled={
                        selectedTiles.length !==
                          14 + winConditions.kongs.length ||
                        saveHandMutation.isPending
                      }
                    >
                      <Save className="mr-2" size={16} />
                      Save This Hand
                    </Button>

                    <Button variant="outline" className="w-full">
                      <FolderOpen className="mr-2" size={16} />
                      Load Saved Hand
                    </Button>

                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => {
                        clearSelection();
                        setWinConditions({
                          winType: "discard",
                          playerPosition: "east",
                          roundWind: "east",
                          concealed: false,
                          kongs: [],
                          discardedBy: "east",
                        });
                      }}
                    >
                      <RefreshCw className="mr-2" size={16} />
                      New Game
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Educational Section */}
          <Card className="mt-8 shadow-md">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Hong Kong Mahjong Scoring Reference
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Basic Patterns */}
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">
                    Basic Patterns
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="text-gray-600 cursor-help">All Chows</span>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Hand consists of only sequences (Chows)</p>
                        </TooltipContent>
                      </Tooltip>
                      <Badge variant="secondary" className="text-xs">1 Faan</Badge>
                    </div>

                    <div className="flex justify-between">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="text-gray-600 cursor-help">All Pongs/Kongs</span>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Hand consists of only triplets or quads</p>
                        </TooltipContent>
                      </Tooltip>
                      <Badge variant="secondary" className="text-xs">3 Faan</Badge>
                    </div>

                    <div className="flex justify-between">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="text-gray-600 cursor-help">Three Kongs</span>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Hand includes exactly three Kongs</p>
                        </TooltipContent>
                      </Tooltip>
                      <Badge variant="secondary" className="text-xs">3 Faan</Badge>
                    </div>

                    <div className="flex justify-between">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="text-gray-600 cursor-help">All Suit and Honors</span>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Hand consists of the same suited tiles and honor tiles only</p>
                        </TooltipContent>
                      </Tooltip>
                      <Badge variant="secondary" className="text-xs">3 Faan</Badge>
                    </div>

                    <div className="flex justify-between">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="text-gray-600 cursor-help">One Suit Only</span>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Hand consists of tiles from one suit only</p>
                        </TooltipContent>
                      </Tooltip>
                      <Badge variant="secondary" className="text-xs">6 Faan</Badge>
                    </div>
                  </div>
                </div>

                {/* Honor Tiles */}
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">
                    Honor Tiles
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="text-gray-600 cursor-help">
                            Dragon Pung
                          </span>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Pung of any dragon tile</p>
                        </TooltipContent>
                      </Tooltip>
                      <Badge variant="secondary" className="text-xs">
                        1 Faan
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="text-gray-600 cursor-help">
                            Seat Wind Pung
                          </span>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Pung of your seat wind</p>
                        </TooltipContent>
                      </Tooltip>
                      <Badge variant="secondary" className="text-xs">
                        1 Faan
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="text-gray-600 cursor-help">
                            Round Wind Pung
                          </span>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Pung of current round wind</p>
                        </TooltipContent>
                      </Tooltip>
                      <Badge variant="secondary" className="text-xs">
                        1 Faan
                      </Badge>
                    </div>
                  </div>
                </div>

                {/* Special Conditions */}
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">
                    Win Conditions
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="text-gray-600 cursor-help">
                            Self-drawn (自摸)
                          </span>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Win by drawing winning tile yourself</p>
                        </TooltipContent>
                      </Tooltip>
                      <Badge variant="secondary" className="text-xs">
                        1 Faan
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>

              <Alert className="mt-6 border-blue-200 bg-blue-50">
                <Info className="h-4 w-4 text-blue-600" />
                <AlertDescription className="text-blue-800">
                  <strong>Minimum Requirements:</strong> Hong Kong Mahjong
                  typically requires a minimum of 3 faan to win. Hands with less
                  than 3 faan are called "Chicken Hands" (雞糊) and cannot win
                  in most rule variations.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </div>
      </div>
    </TooltipProvider>
  );
}
