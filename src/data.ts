// Game content: buildings, upgrades and achievements.
// Ids are stored in saves: rename freely, but never change an id.

export interface Building {
  id: string;
  name: string;
  base_cost: number;
  growth: number;
  cps: number;
}

export interface Upgrade {
  id: string;
  name: string;
  icon: string | null;
  desc: string;
  cost: number;
  kind: 'click' | 'building';
  target: string | null; // building id, for kind 'building'
  multi?: number; // flat multiplier
  per?: string; // or: +bonus for every owned building with this id
  bonus?: number;
  requires: number; // clicks (kind 'click') or owned target buildings (kind 'building')
}

export interface Achievement {
  id: string;
  name: string;
  desc: string;
  icon: string | null;
  kind: 'clicks' | 'building' | 'cps' | 'earned';
  target: string | null;
  amount: number;
}

export const BUILDINGS: Building[] = [
  {
    "id": "click",
    "name": "Peeler",
    "base_cost": 10,
    "growth": 1.15,
    "cps": 0.1
  },
  {
    "id": "minesweeper",
    "name": "Potato Patch",
    "base_cost": 100,
    "growth": 1.15,
    "cps": 1
  },
  {
    "id": "tetris",
    "name": "Spud Farm",
    "base_cost": 1200,
    "growth": 1.15,
    "cps": 10
  },
  {
    "id": "faceit",
    "name": "Fry Factory",
    "base_cost": 14500,
    "growth": 1.15,
    "cps": 100
  },
  {
    "id": "basket",
    "name": "Potato Planet",
    "base_cost": 180000,
    "growth": 1.15,
    "cps": 1000
  }
];

export const ACHIEVEMENTS: Achievement[] = [
  {
    "id": "clicks1",
    "name": "First step on the potato field",
    "desc": "Click once on the potato in this save",
    "icon": null,
    "kind": "clicks",
    "target": null,
    "amount": 1
  },
  {
    "id": "cps1",
    "name": "One extra every second",
    "desc": "Gain 1 potato per second",
    "icon": null,
    "kind": "cps",
    "target": null,
    "amount": 1
  },
  {
    "id": "potato1",
    "name": "A small potato drawer",
    "desc": "Get a total of 10 potatoes earned",
    "icon": null,
    "kind": "earned",
    "target": null,
    "amount": 10
  },
  {
    "id": "cursors1",
    "name": "Another peeler??",
    "desc": "Buy 1 Peeler from the Shop",
    "icon": null,
    "kind": "building",
    "target": "click",
    "amount": 1
  },
  {
    "id": "sweeper1",
    "name": "Green thumb",
    "desc": "Buy 1 Potato Patch from the Shop",
    "icon": null,
    "kind": "building",
    "target": "minesweeper",
    "amount": 1
  },
  {
    "id": "tetris1",
    "name": "Old McSpud",
    "desc": "Buy 1 Spud Farm from the Shop",
    "icon": null,
    "kind": "building",
    "target": "tetris",
    "amount": 1
  },
  {
    "id": "faceit1",
    "name": "Would you like fries with that?",
    "desc": "Buy 1 Fry Factory from the Shop",
    "icon": null,
    "kind": "building",
    "target": "faceit",
    "amount": 1
  },
  {
    "id": "basket1",
    "name": "One small step for spud",
    "desc": "Buy 1 Potato Planet from the Shop",
    "icon": null,
    "kind": "building",
    "target": "basket",
    "amount": 1
  },
  {
    "id": "clicks2",
    "name": "Getting a hang of it",
    "desc": "Click 100 times on the potato in this save",
    "icon": null,
    "kind": "clicks",
    "target": null,
    "amount": 100
  },
  {
    "id": "cps2",
    "name": "A hundred per second?!",
    "desc": "Gain 100 potatoes per second",
    "icon": null,
    "kind": "cps",
    "target": null,
    "amount": 100
  },
  {
    "id": "potato2",
    "name": "A small potato shop",
    "desc": "Get a total of 1000 potatoes earned",
    "icon": null,
    "kind": "earned",
    "target": null,
    "amount": 1000
  },
  {
    "id": "cursors2",
    "name": "A whole band of peelers",
    "desc": "Buy 20 Peelers from the Shop",
    "icon": null,
    "kind": "building",
    "target": "click",
    "amount": 20
  },
  {
    "id": "sweeper2",
    "name": "Patchwork",
    "desc": "Buy 20 Potato Patches from the Shop",
    "icon": null,
    "kind": "building",
    "target": "minesweeper",
    "amount": 20
  },
  {
    "id": "tetris2",
    "name": "Amber waves of spud",
    "desc": "Buy 20 Spud Farms from the Shop",
    "icon": null,
    "kind": "building",
    "target": "tetris",
    "amount": 20
  },
  {
    "id": "faceit2",
    "name": "Fry-day every day",
    "desc": "Buy 20 Fry Factories from the Shop",
    "icon": null,
    "kind": "building",
    "target": "faceit",
    "amount": 20
  },
  {
    "id": "basket2",
    "name": "The spud system",
    "desc": "Buy 20 Potato Planets from the Shop",
    "icon": null,
    "kind": "building",
    "target": "basket",
    "amount": 20
  }
];

export const UPGRADES: Upgrade[] = [
  {
    "id": "tapper1",
    "name": "Tapper",
    "icon": null,
    "desc": "+100% to the amount of potatoes per click",
    "cost": 100,
    "kind": "click",
    "target": null,
    "multi": 2,
    "requires": 10
  },
  {
    "id": "cursorer1",
    "name": "Sharp Peeler",
    "icon": null,
    "desc": "+100% potatoes per second from Peelers",
    "cost": 200,
    "kind": "building",
    "target": "click",
    "multi": 2,
    "requires": 10
  },
  {
    "id": "cursorers",
    "name": "Turbo Peelers",
    "icon": null,
    "desc": "+1% potatoes per click for every Peeler you own",
    "cost": 2000,
    "kind": "click",
    "target": null,
    "per": "click",
    "bonus": 0.01,
    "requires": 700
  },
  {
    "id": "mine1",
    "name": "Rich Soil",
    "icon": null,
    "desc": "+100% potatoes per second from Potato Patches",
    "cost": 600,
    "kind": "building",
    "target": "minesweeper",
    "multi": 2,
    "requires": 10
  },
  {
    "id": "tetris1",
    "name": "Tractor",
    "icon": null,
    "desc": "+100% potatoes per second from Spud Farms",
    "cost": 6000,
    "kind": "building",
    "target": "tetris",
    "multi": 2,
    "requires": 10
  },
  {
    "id": "tapper2",
    "name": "Fast Tapper",
    "icon": null,
    "desc": "+100% to the amount of potatoes per click",
    "cost": 1000,
    "kind": "click",
    "target": null,
    "multi": 2,
    "requires": 120
  },
  {
    "id": "cursorer2",
    "name": "Matvey's Peeler",
    "icon": null,
    "desc": "+100% potatoes per second from Peelers",
    "cost": 5000,
    "kind": "building",
    "target": "click",
    "multi": 2,
    "requires": 25
  },
  {
    "id": "mine2",
    "name": "Watering Can",
    "icon": null,
    "desc": "+100% potatoes per second from Potato Patches",
    "cost": 2000,
    "kind": "building",
    "target": "minesweeper",
    "multi": 2,
    "requires": 25
  },
  {
    "id": "tetris2",
    "name": "Bigger Fields",
    "icon": null,
    "desc": "+100% potatoes per second from Spud Farms",
    "cost": 25000,
    "kind": "building",
    "target": "tetris",
    "multi": 2,
    "requires": 25
  },
  {
    "id": "tapper3",
    "name": "Really Fast Tapper",
    "icon": null,
    "desc": "+100% to the amount of potatoes per click",
    "cost": 30000,
    "kind": "click",
    "target": null,
    "multi": 2,
    "requires": 2000
  },
  {
    "id": "cursorer3",
    "name": "Anton's Peeler",
    "icon": null,
    "desc": "+100% potatoes per second from Peelers",
    "cost": 20000,
    "kind": "building",
    "target": "click",
    "multi": 2,
    "requires": 50
  },
  {
    "id": "mine3",
    "name": "Compost",
    "icon": null,
    "desc": "+100% potatoes per second from Potato Patches",
    "cost": 7000,
    "kind": "building",
    "target": "minesweeper",
    "multi": 2,
    "requires": 50
  },
  {
    "id": "tetris3",
    "name": "Crop Rotation",
    "icon": null,
    "desc": "+100% potatoes per second from Spud Farms",
    "cost": 86000,
    "kind": "building",
    "target": "tetris",
    "multi": 2,
    "requires": 50
  },
  {
    "id": "tapper4",
    "name": "Brutal Tapper",
    "icon": null,
    "desc": "+200% to the amount of potatoes per click",
    "cost": 199999,
    "kind": "click",
    "target": null,
    "multi": 4,
    "requires": 5600
  },
  {
    "id": "cursorer4",
    "name": "Maxim's Peeler",
    "icon": null,
    "desc": "+200% potatoes per second from Peelers",
    "cost": 120000,
    "kind": "building",
    "target": "click",
    "multi": 4,
    "requires": 120
  },
  {
    "id": "mine4",
    "name": "Sprinklers",
    "icon": null,
    "desc": "+200% potatoes per second from Potato Patches",
    "cost": 130000,
    "kind": "building",
    "target": "minesweeper",
    "multi": 4,
    "requires": 100
  },
  {
    "id": "tetris4",
    "name": "Irrigation",
    "icon": null,
    "desc": "+200% potatoes per second from Spud Farms",
    "cost": 250000,
    "kind": "building",
    "target": "tetris",
    "multi": 4,
    "requires": 100
  },
  {
    "id": "tapper5",
    "name": "True Tapper",
    "icon": null,
    "desc": "+200% to the amount of potatoes per click",
    "cost": 500000,
    "kind": "click",
    "target": null,
    "multi": 4,
    "requires": 9999
  },
  {
    "id": "cursorer5",
    "name": "Dima's Peeler",
    "icon": null,
    "desc": "+200% potatoes per second from Peelers",
    "cost": 300000,
    "kind": "building",
    "target": "click",
    "multi": 4,
    "requires": 333
  },
  {
    "id": "mine5",
    "name": "Greenhouse",
    "icon": null,
    "desc": "+200% potatoes per second from Potato Patches",
    "cost": 1000000,
    "kind": "building",
    "target": "minesweeper",
    "multi": 4,
    "requires": 250
  },
  {
    "id": "tetris5",
    "name": "Combine Harvester",
    "icon": null,
    "desc": "+200% potatoes per second from Spud Farms",
    "cost": 4545454,
    "kind": "building",
    "target": "tetris",
    "multi": 4,
    "requires": 223
  },
  {
    "id": "tapper6",
    "name": "Larp Tapper",
    "icon": null,
    "desc": "+400% to the amount of potatoes per click",
    "cost": 3000000,
    "kind": "click",
    "target": null,
    "multi": 8,
    "requires": 25000
  },
  {
    "id": "cursorer6",
    "name": "David's Peeler",
    "icon": null,
    "desc": "+400% potatoes per second from Peelers",
    "cost": 5000000,
    "kind": "building",
    "target": "click",
    "multi": 8,
    "requires": 654
  },
  {
    "id": "mine6",
    "name": "Golden Seeds",
    "icon": null,
    "desc": "+400% potatoes per second from Potato Patches",
    "cost": 52000000,
    "kind": "building",
    "target": "minesweeper",
    "multi": 8,
    "requires": 666
  },
  {
    "id": "tetris6",
    "name": "Farmhands",
    "icon": null,
    "desc": "+400% potatoes per second from Spud Farms",
    "cost": 77777777,
    "kind": "building",
    "target": "tetris",
    "multi": 8,
    "requires": 443
  }
];
