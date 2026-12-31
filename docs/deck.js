// Adapted from fantasy-realms/fantasy-realms.github.io (MIT), see scoring-license.txt
var base = {
  'FR01': {
    id: 'FR01',
    suit: 'land',
    name: 'Mountain',
    strength: 9,
    bonus: true,
    penalty: false,
    bonusScore: function (hand) {
      return hand.contains('Smoke') && hand.contains('Wildfire') ? 50 : 0;
    },
    clearsPenalty: function (card) {
      return card.suit === 'flood';
    },
    relatedSuits: ['flood'],
    relatedCards: ['Smoke', 'Wildfire']
  },
  'FR02': {
    id: 'FR02',
    suit: 'land',
    name: 'Cavern',
    strength: 6,
    bonus: true,
    penalty: false,
    bonusScore: function (hand) {
      return hand.contains('Dwarvish Infantry') || hand.contains('Dragon') ? 25 : 0;
    },
    clearsPenalty: function (card) {
      return card.suit === 'weather' || isPhoenix(card);
    },
    relatedSuits: ['weather'],
    relatedCards: ['Dwarvish Infantry', 'Dragon']
  },
  'FR03': {
    id: 'FR03',
    suit: 'land',
    name: 'Bell Tower',
    strength: 8,
    bonus: true,
    penalty: false,
    bonusScore: function (hand) {
      return hand.containsSuit('wizard') ? 15 : 0;
    },
    relatedSuits: ['wizard'],
    relatedCards: []
  },
  'FR04': {
    id: 'FR04',
    suit: 'land',
    name: 'Forest',
    strength: 7,
    bonus: true,
    penalty: false,
    bonusScore: function (hand) {
      return 12 * hand.countSuit('beast') + (hand.contains('Elven Archers') ? 12 : 0);
    },
    relatedSuits: ['beast'],
    relatedCards: ['Elven Archers']
  },
  'FR05': {
    id: 'FR05',
    suit: 'land',
    name: 'Earth Elemental',
    strength: 4,
    bonus: true,
    penalty: false,
    bonusScore: function (hand) {
      return 15 * hand.countSuitExcluding('land', this.id);
    },
    relatedSuits: ['land'],
    relatedCards: []
  },
  'FR06': {
    id: 'FR06',
    suit: 'flood',
    name: 'Fountain of Life',
    strength: 1,
    bonus: true,
    penalty: false,
    bonusScore: function (hand) {
      var max = 0;
      for (const card of hand.nonBlankedCards()) {
        if (card.suit === 'weapon' || card.suit === 'flood' || card.suit === 'flame' || card.suit === 'land' || card.suit === 'weather' || isPhoenix(card)) {
          if (card.strength > max) {
            max = card.strength;
          }
        }
      }
      return max;
    },
    relatedSuits: ['weapon', 'flood', 'flame', 'land', 'weather'],
    relatedCards: []
  },
  'FR07': {
    id: 'FR07',
    suit: 'flood',
    name: 'Swamp',
    strength: 18,
    bonus: false,
    penalty: true,
    penaltyScore: function (hand) {
      var penaltyCards = hand.countSuit('flame');
      if (!isArmyClearedFromPenalty(this, hand)) {
        penaltyCards += hand.countSuit('army');
      }
      return -3 * penaltyCards;
    },
    relatedSuits: ['army', 'flame'],
    relatedCards: []
  },
  'FR08': {
    id: 'FR08',
    suit: 'flood',
    name: 'Great Flood',
    strength: 32,
    bonus: false,
    penalty: true,
    blanks: function (card, hand) {
      return (card.suit === 'army' && !isArmyClearedFromPenalty(this, hand)) ||
        (card.suit === 'land' && card.name !== 'Mountain') ||
        (card.suit === 'flame' && card.name !== 'Lightning') || card.id === PHOENIX_PROMO;
    },
    relatedSuits: ['army', 'land', 'flame'],
    relatedCards: ['Mountain', 'Lightning']
  },
  'FR09': {
    id: 'FR09',
    suit: 'flood',
    name: 'Island',
    strength: 14,
    bonus: true,
    penalty: false,
    action: true,
    relatedSuits: ['flood', 'flame'],
    relatedCards: []
  },
  'FR10': {
    id: 'FR10',
    suit: 'flood',
    name: 'Water Elemental',
    strength: 4,
    bonus: true,
    penalty: false,
    bonusScore: function (hand) {
      return 15 * hand.countSuitExcluding('flood', this.id);
    },
    relatedSuits: ['flood'],
    relatedCards: []
  },
  'FR11': {
    id: 'FR11',
    suit: 'weather',
    name: 'Rainstorm',
    strength: 8,
    bonus: true,
    penalty: true,
    bonusScore: function (hand) {
      return 10 * hand.countSuit('flood');
    },
    blanks: function (card, hand) {
      return (card.suit === 'flame' && card.name !== 'Lightning') || card.id === PHOENIX_PROMO;
    },
    relatedSuits: ['flood', 'flame'],
    relatedCards: ['Lightning']
  },
  'FR12': {
    id: 'FR12',
    suit: 'weather',
    name: 'Blizzard',
    strength: 30,
    bonus: false,
    penalty: true,
    penaltyScore: function (hand) {
      var penaltyCards = hand.countSuit('leader') + hand.countSuit('beast') + hand.countSuit('flame');
      if (!isArmyClearedFromPenalty(this, hand)) {
        penaltyCards += hand.countSuit('army');
      }
      return -5 * penaltyCards;
    },
    blanks: function (card, hand) {
      return card.suit === 'flood';
    },
    relatedSuits: ['leader', 'beast', 'flame', 'army', 'flood'],
    relatedCards: []
  },
  'FR13': {
    id: 'FR13',
    suit: 'weather',
    name: 'Smoke',
    strength: 27,
    bonus: false,
    penalty: true,
    blankedIf: function (hand) {
      return !hand.containsSuit('flame');
    },
    relatedSuits: ['flame'],
    relatedCards: []
  },
  'FR14': {
    id: 'FR14',
    suit: 'weather',
    name: 'Whirlwind',
    strength: 13,
    bonus: true,
    penalty: false,
    bonusScore: function (hand) {
      return hand.contains('Rainstorm') && (hand.contains('Blizzard') || hand.contains('Great Flood')) ? 40 : 0;
    },
    relatedSuits: ['Rainstorm'],
    relatedCards: ['Blizzard', 'Great Flood']
  },
  'FR15': {
    id: 'FR15',
    suit: 'weather',
    name: 'Air Elemental',
    strength: 4,
    bonus: true,
    penalty: false,
    bonusScore: function (hand) {
      return 15 * hand.countSuitExcluding('weather', this.id);
    },
    relatedSuits: ['weather'],
    relatedCards: []
  },
  'FR16': {
    id: 'FR16',
    suit: 'flame',
    name: 'Wildfire',
    strength: 40,
    bonus: false,
    penalty: true,
    blanks: function (card, hand) {
      return !(card.suit === 'flame' || card.suit === 'wizard' || card.suit === 'weather' ||
        card.suit === 'weapon' || card.suit === 'artifact' || card.suit === 'wild' || card.name === 'Mountain' ||
        card.name === 'Great Flood' || card.name === 'Island' || card.name === 'Unicorn' || card.name === 'Dragon' ||
        isPhoenix(card));
    },
    relatedSuits: allSuits(),
    relatedCards: ['Mountain', 'Great Flood', 'Island', 'Unicorn', 'Dragon']
  },
  'FR17': {
    id: 'FR17',
    suit: 'flame',
    name: 'Candle',
    strength: 2,
    bonus: true,
    penalty: false,
    bonusScore: function (hand) {
      return hand.contains('Book of Changes') && hand.contains('Bell Tower') && hand.containsSuit('wizard') ? 100 : 0;
    },
    relatedSuits: ['wizard'],
    relatedCards: ['Book of Changes', 'Bell Tower']
  },
  'FR18': {
    id: 'FR18',
    suit: 'flame',
    name: 'Forge',
    strength: 9,
    bonus: true,
    penalty: false,
    bonusScore: function (hand) {
      return 9 * (hand.countSuit('weapon') + hand.countSuit('artifact'));
    },
    relatedSuits: ['weapon', 'artifact'],
    relatedCards: []
  },
  'FR19': {
    id: 'FR19',
    suit: 'flame',
    name: 'Lightning',
    strength: 11,
    bonus: true,
    penalty: false,
    bonusScore: function (hand) {
      return hand.contains('Rainstorm') ? 30 : 0;
    },
    relatedSuits: [],
    relatedCards: ['Rainstorm']
  },
  'FR20': {
    id: 'FR20',
    suit: 'flame',
    name: 'Fire Elemental',
    strength: 4,
    bonus: true,
    penalty: false,
    bonusScore: function (hand) {
      return 15 * hand.countSuitExcluding('flame', this.id);
    },
    relatedSuits: ['flame'],
    relatedCards: []
  },
  'FR21': {
    id: 'FR21',
    suit: 'army',
    name: 'Knights',
    strength: 20,
    bonus: false,
    penalty: true,
    penaltyScore: function (hand) {
      return hand.containsSuit('leader') ? 0 : -8;
    },
    relatedSuits: ['leader'],
    relatedCards: []
  },
  'FR22': {
    id: 'FR22',
    suit: 'army',
    name: 'Elven Archers',
    strength: 10,
    bonus: true,
    penalty: false,
    bonusScore: function (hand) {
      return hand.containsSuit('weather') ? 0 : 5;
    },
    relatedSuits: ['weather'],
    relatedCards: []
  },
  'FR23': {
    id: 'FR23',
    suit: 'army',
    name: 'Light Cavalry',
    strength: 17,
    bonus: false,
    penalty: true,
    penaltyScore: function (hand) {
      return -2 * hand.countSuit('land');
    },
    relatedSuits: ['land'],
    relatedCards: []

  },
  'FR24': {
    id: 'FR24',
    suit: 'army',
    name: 'Dwarvish Infantry',
    strength: 15,
    bonus: false,
    penalty: true,
    penaltyScore: function (hand) {
      if (!isArmyClearedFromPenalty(this, hand)) {
        return -2 * hand.countSuitExcluding('army', this.id);
      }
      return 0;
    },
    relatedSuits: ['army'],
    relatedCards: []
  },
  'FR25': {
    id: 'FR25',
    suit: 'army',
    name: 'Rangers',
    strength: 5,
    bonus: true,
    penalty: false,
    bonusScore: function (hand) {
      return 10 * hand.countSuit('land');
    },
    relatedSuits: ['land', 'army'],
    relatedCards: []
  },
  'FR26': {
    id: 'FR26',
    suit: 'wizard',
    name: 'Collector',
    strength: 7,
    bonus: true,
    penalty: false,
    bonusScore: function (hand) {
      var bySuit = {};
      if (hand.containsId(PHOENIX_PROMO, true)) {
        var phoenix = hand.getCardById(PHOENIX_PROMO);
        bySuit['flame'] = {};
        bySuit['flame'][phoenix.name] = phoenix;
        bySuit['weather'] = {};
        bySuit['weather'][phoenix.name] = phoenix;
        bySuit[phoenix.suit] = {};
        bySuit[phoenix.suit][phoenix.name] = phoenix;
      }
      for (const card of hand.nonBlankedCards()) {
        if (card.id !== PHOENIX_PROMO) {
          if (card.id === PHOENIX) {
            if (bySuit['flame'] === undefined) {
              bySuit['flame'] = {};
            }
            bySuit['flame'][card.name] = card;
            if (bySuit['weather'] === undefined) {
              bySuit['weather'] = {};
            }
            bySuit['weather'][card.name] = card;
          }
          var suit = card.suit;
          if (bySuit[suit] === undefined) {
            bySuit[suit] = {};
          }
          bySuit[suit][card.name] = card;
        }
      }
      var bonus = 0;
      for (const suit of Object.values(bySuit)) {
        var count = Object.keys(suit).length;
        if (count === 3) {
          bonus += 10;
        } else if (count === 4) {
          bonus += 40;
        } else if (count >= 5) {
          bonus += 100;
        }
      }
      return bonus;
    },
    relatedSuits: allSuits(),
    relatedCards: []
  },
  'FR27': {
    id: 'FR27',
    suit: 'wizard',
    name: 'Beastmaster',
    strength: 9,
    bonus: true,
    penalty: false,
    bonusScore: function (hand) {
      return 9 * hand.countSuit('beast');
    },
    clearsPenalty: function (card) {
      return card.suit === 'beast';
    },
    relatedSuits: ['beast'],
    relatedCards: []
  },
  'FR28': {
    id: 'FR28',
    suit: 'wizard',
    name: 'Necromancer',
    strength: 3,
    bonus: true,
    penalty: false,
    relatedSuits: ['army', 'leader', 'wizard', 'beast'],
    relatedCards: [],
    extraCard: true
  },
  'FR29': {
    id: 'FR29',
    suit: 'wizard',
    name: 'Warlock Lord',
    strength: 25,
    bonus: false,
    penalty: true,
    penaltyScore: function (hand) {
      return -10 * (hand.countSuit('leader') + hand.countSuitExcluding('wizard', this.id));
    },
    relatedSuits: ['leader', 'wizard'],
    relatedCards: []
  },
  'FR30': {
    id: 'FR30',
    suit: 'wizard',
    name: 'Enchantress',
    strength: 5,
    bonus: true,
    penalty: false,
    bonusScore: function (hand) {
      return 5 * (hand.countSuit('land') + hand.countSuit('weather') + hand.countSuit('flood') + hand.countSuit('flame'));
    },
    relatedSuits: ['land', 'weather', 'flood', 'flame'],
    relatedCards: []
  },
  'FR31': {
    id: 'FR31',
    suit: 'leader',
    name: 'King',
    strength: 8,
    bonus: true,
    penalty: false,
    bonusScore: function (hand) {
      return (hand.contains('Queen') ? 20 : 5) * hand.countSuit('army');
    },
    relatedSuits: ['army'],
    relatedCards: ['Queen']
  },
  'FR32': {
    id: 'FR32',
    suit: 'leader',
    name: 'Queen',
    strength: 6,
    bonus: true,
    penalty: false,
    bonusScore: function (hand) {
      return (hand.contains('King') ? 20 : 5) * hand.countSuit('army');
    },
    relatedSuits: ['army'],
    relatedCards: ['King']
  },
  'FR33': {
    id: 'FR33',
    suit: 'leader',
    name: 'Princess',
    strength: 2,
    bonus: true,
    penalty: false,
    bonusScore: function (hand) {
      return 8 * (hand.countSuit('army') + hand.countSuit('wizard') + hand.countSuitExcluding('leader', this.id));
    },
    relatedSuits: ['army', 'wizard', 'leader'],
    relatedCards: []
  },
  'FR34': {
    id: 'FR34',
    suit: 'leader',
    name: 'Warlord',
    strength: 4,
    bonus: true,
    penalty: false,
    bonusScore: function (hand) {
      var total = 0;
      for (const card of hand.nonBlankedCards()) {
        if (card.suit === 'army') {
          total += card.strength;
        }
      }
      return total;
    },
    relatedSuits: ['army'],
    relatedCards: []
  },
  'FR35': {
    id: 'FR35',
    suit: 'leader',
    name: 'Empress',
    strength: 15,
    bonus: true,
    penalty: true,
    bonusScore: function (hand) {
      return 10 * hand.countSuit('army');
    },
    penaltyScore: function (hand) {
      return -5 * hand.countSuitExcluding('leader', this.id);
    },
    relatedSuits: ['army', 'leader'],
    relatedCards: []
  },
  'FR36': {
    id: 'FR36',
    suit: 'beast',
    name: 'Unicorn',
    strength: 9,
    bonus: true,
    penalty: false,
    bonusScore: function (hand) {
      return hand.contains('Princess') ? 30 : (hand.contains('Empress') || hand.contains('Queen') || hand.contains('Enchantress')) ? 15 : 0;
    },
    relatedSuits: [],
    relatedCards: ['Princess', 'Empress', 'Queen', 'Enchantress']
  },
  'FR37': {
    id: 'FR37',
    suit: 'beast',
    name: 'Basilisk',
    strength: 35,
    bonus: false,
    penalty: true,
    blanks: function (card, hand) {
      return (card.suit === 'army' && !isArmyClearedFromPenalty(this, hand)) ||
        card.suit === 'leader' ||
        (card.suit === 'beast' && card.id !== this.id && card.id !== PHOENIX);
    },
    relatedSuits: ['army', 'leader', 'beast'],
    relatedCards: []
  },
  'FR38': {
    id: 'FR38',
    suit: 'beast',
    name: 'Warhorse',
    strength: 6,
    bonus: true,
    penalty: false,
    bonusScore: function (hand) {
      return hand.containsSuit('leader') || hand.containsSuit('wizard') ? 14 : 0;
    },
    relatedSuits: ['leader', 'wizard'],
    relatedCards: []
  },
  'FR39': {
    id: 'FR39',
    suit: 'beast',
    name: 'Dragon',
    strength: 30,
    bonus: false,
    penalty: true,
    penaltyScore: function (hand) {
      return hand.containsSuit('wizard') ? 0 : -40;
    },
    relatedSuits: ['wizard'],
    relatedCards: []
  },
  'FR40': {
    id: 'FR40',
    suit: 'beast',
    name: 'Hydra',
    strength: 12,
    bonus: true,
    penalty: false,
    bonusScore: function (hand) {
      return hand.contains('Swamp') ? 28 : 0;
    },
    relatedSuits: [],
    relatedCards: ['Swamp']
  },
  'FR41': {
    id: 'FR41',
    suit: 'weapon',
    name: 'Warship',
    strength: 23,
    bonus: true,
    penalty: true,
    blankedIf: function (hand) {
      return !hand.containsSuit('flood');
    },
    relatedSuits: ['army', 'flood'],
    relatedCards: []
  },
  'FR42': {
    id: 'FR42',
    suit: 'weapon',
    name: 'Magic Wand',
    strength: 1,
    bonus: true,
    penalty: false,
    bonusScore: function (hand) {
      return hand.containsSuit('wizard') ? 25 : 0;
    },
    relatedSuits: ['wizard'],
    relatedCards: []
  },
  'FR43': {
    id: 'FR43',
    suit: 'weapon',
    name: 'Sword of Keth',
    strength: 7,
    bonus: true,
    penalty: false,
    bonusScore: function (hand) {
      return hand.containsSuit('leader') ? (hand.contains('Shield of Keth') ? 40 : 10) : 0;
    },
    relatedSuits: ['leader'],
    relatedCards: ['Shield of Keth']
  },
  'FR44': {
    id: 'FR44',
    suit: 'weapon',
    name: 'Elven Longbow',
    strength: 3,
    bonus: true,
    penalty: false,
    bonusScore: function (hand) {
      return hand.contains('Elven Archers') || hand.contains('Warlord') || hand.contains('Beastmaster') ? 30 : 0;
    },
    relatedSuits: [],
    relatedCards: ['Elven Archers', 'Warlord', 'Beastmaster']
  },
  'FR45': {
    id: 'FR45',
    suit: 'weapon',
    name: 'War Dirigible',
    strength: 35,
    bonus: false,
    penalty: true,
    blankedIf: function (hand) {
      return (!hand.containsSuit('army') && !isArmyClearedFromPenalty(this, hand)) || hand.containsSuitExcluding('weather', PHOENIX);
    },
    relatedSuits: ['army', 'weather'],
    relatedCards: []
  },
  'FR46': {
    id: 'FR46',
    suit: 'artifact',
    name: 'Shield of Keth',
    strength: 4,
    bonus: true,
    penalty: false,
    bonusScore: function (hand) {
      return hand.containsSuit('leader') ? (hand.contains('Sword of Keth') ? 40 : 15) : 0;
    },
    relatedSuits: ['leader'],
    relatedCards: ['Sword of Keth']
  },
  'FR47': {
    id: 'FR47',
    suit: 'artifact',
    name: 'Gem of Order',
    strength: 5,
    bonus: true,
    penalty: false,
    bonusScore: function (hand) {
      var strengths = hand.nonBlankedCards().map(card => card.strength).sort(function (a, b) { return a - b; });
      var bonus = 0;
      var runFound = false;
      do {
        var run = [];
        for (var i = 0; i < strengths.length; i++) {
          var strength = strengths[i];
          if (run.length !== 0 && (strength === run[run.length - 1] + 1)) {
            run.push(strength);
          } else if (run.length < 3 && !run.includes(strength)) {
            run = [strength];
          }
        }
        if (run.length < 3) {
          runFound = false;
        } else {
          runFound = true;
          for (var i = 0; i < run.length; i++) {
            strengths.splice(strengths.indexOf(run[i]), 1);
          }
          if (run.length === 3) {
            bonus += 10;
          } else if (run.length === 4) {
            bonus += 30;
          } else if (run.length === 5) {
            bonus += 60;
          } else if (run.length === 6) {
            bonus += 100;
          } else if (run.length >= 7) {
            bonus += 150;
          }
        }
      } while (runFound);
      return bonus;
    },
    relatedSuits: [],
    relatedCards: []
  },
  'FR48': {
    id: 'FR48',
    suit: 'artifact',
    name: 'World Tree',
    strength: 2,
    bonus: true,
    penalty: false,
    bonusScore: function (hand) {
      var suits = [];
      for (const card of hand.nonBlankedCards()) {
        if (isPhoenix(card)) {
          if (suits.includes('weather') || suits.includes('flame')) {
            return 0;
          }
          suits.push('weather');
          suits.push('flame');
        }
        if (suits.includes(card.suit)) {
          return 0;
        }
        suits.push(card.suit);
      }
      return 50;
    },
    relatedSuits: allSuits(),
    relatedCards: []
  },
  'FR49': {
    id: 'FR49',
    suit: 'artifact',
    name: 'Book of Changes',
    strength: 3,
    bonus: true,
    penalty: false,
    action: true,
    relatedSuits: [], // empty because the main reason for relatedSuits is to determine how to use 'Book of Changes'
    relatedCards: []
  },
  'FR50': {
    id: 'FR50',
    suit: 'artifact',
    name: 'Protection Rune',
    strength: 1,
    bonus: true,
    penalty: false,
    clearsPenalty: function (card) {
      return true;
    },
    relatedSuits: [],
    relatedCards: []
  },
  'FR51': {
    id: 'FR51',
    suit: 'wild',
    name: 'Shapeshifter',
    strength: 0,
    bonus: true,
    penalty: false,
    impersonator: true,
    action: true,
    relatedSuits: ['artifact', 'leader', 'wizard', 'weapon', 'beast'].sort(),
    relatedCards: []
  },
  'FR52': {
    id: 'FR52',
    suit: 'wild',
    name: 'Mirage',
    strength: 0,
    bonus: true,
    penalty: false,
    impersonator: true,
    action: true,
    relatedSuits: ['army', 'land', 'weather', 'flood', 'flame'].sort(),
    relatedCards: []
  },
  'FR53': {
    id: 'FR53',
    suit: 'wild',
    name: 'Doppelgänger',
    strength: 0,
    bonus: true,
    penalty: false,
    impersonator: true,
    action: true,
    relatedSuits: [],
    relatedCards: []
  },
  'FR54': {
    id: 'FR54',
    suit: 'wizard',
    name: 'Jester',
    strength: 3,
    bonus: true,
    penalty: false,
    bonusScore: function (hand) {
      var oddCount = 0;
      for (const card of hand.nonBlankedCards()) {
        if (card.strength % 2 === 1) {
          oddCount++;
        }
      }
      if (oddCount === hand.size()) {
        return 50;
      } else {
        return (oddCount - 1) * 3;
      }
    },
    relatedSuits: [],
    relatedCards: []
  },
  'FR55': {
    id: 'FR55',
    suit: 'beast',
    name: 'Phoenix',
    strength: 14,
    bonus: true,
    penalty: true,
    blankedIf: function (hand) {
      return hand.containsSuit('flood');
    },
    relatedSuits: [],
    relatedCards: []
  },
  'FR55P': {
    id: 'FR55P',
    suit: 'beast',
    name: 'Phoenix (Promo)',
    strength: 14,
    bonus: true,
    penalty: true,
    blankedIf: function (hand) {
      return hand.containsSuit('flood');
    },
    relatedSuits: [],
    relatedCards: []
  },
};

var deck = {
  cards: { ...base },
  cursedItems: {},
  getCardByName: function(cardName) {
    for (const id in this.cards) {
      const card = this.cards[id];
      if (card.name === cardName) {
        return card;
      }
    }
    for (const id in this.cursedItems) {
      const card = this.cursedItems[id];
      if (card.name === cardName) {
        return card;
      }
    }
  },
  getCardById: function (id) {
    if (typeof (id) == "number") {
      id = id.toString()
    }

    if (id.match(/^[0-9+]+$/)) {
      id = 'FR' + id.padStart(2, '0')
    }
    return this.cards[id] || this.cursedItems[id];
  },
  getCardsBySuit: function (suits) {
    var cardsBySuit = {};
    for (const id in this.cards) {
      const card = this.cards[id];
      if (suits === undefined || suits.includes(card.suit)) {
        if (cardsBySuit[card.suit] === undefined) {
          cardsBySuit[card.suit] = [];
        }
        cardsBySuit[card.suit].push(card);
      }
    }
    var ordered = {};
    if (Object.keys(this.cursedItems).length > 0 && (suits === undefined || suits.includes('cursed-item'))) {
      ordered['cursed-item'] = [];
      for (const id in this.cursedItems) {
        ordered['cursed-item'].push(this.cursedItems[id]);
      }
    }
    Object.keys(cardsBySuit).sort((a, b) => jQuery.i18n.prop('suit.' + a).localeCompare(jQuery.i18n.prop('suit.' + b))).forEach(function (key) {
      ordered[key] = cardsBySuit[key];
    });
    return ordered;
  },
  suits: function () {
    var suits = {};
    for (const id in this.cards) {
      const card = this.cards[id];
      suits[card.suit] = card.suit;
    }
    return Object.keys(suits).sort();
  }
};

function isArmyClearedFromPenalty(card, hand) {
  // FR25, CH19: Rangers: CLEARS the word Army from all Penalties
  // FR41: Warship: CLEARS the word Army from all Penalties of all Floods
  return hand.containsId('FR25', true) || hand.containsId('CH19', true) || (card.suit === 'flood' && hand.containsId('FR41', true));
}

function allSuits() {
  return ['land', 'flood', 'weather', 'flame', 'army', 'wizard', 'leader', 'beast', 'weapon', 'artifact', 'wild', 'building', 'outsider', 'undead'].sort();
}

function isPhoenix(card) {
  return card.id === PHOENIX || card.id === PHOENIX_PROMO;
}

var NONE = -1;
var ISLAND = 'FR09';
var NECROMANCER = 'FR28';
var BOOK_OF_CHANGES = 'FR49';
var SHAPESHIFTER = 'FR51';
var MIRAGE = 'FR52';
var DOPPELGANGER = 'FR53';
var PHOENIX = 'FR55';
var PHOENIX_PROMO = 'FR55P';

var CH_NECROMANCER = 'CH20';
var CH_SHAPESHIFTER = 'CH22';
var CH_MIRAGE = 'CH23';
var CH_DEMON = 'CH10';
var CH_LICH = 'CH14';
var CH_ANGEL = 'CH08';

var ACTION_ORDER = [DOPPELGANGER, MIRAGE, CH_MIRAGE, SHAPESHIFTER, CH_SHAPESHIFTER, BOOK_OF_CHANGES, ISLAND, CH_ANGEL];
