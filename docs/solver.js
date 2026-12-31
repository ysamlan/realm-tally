importScripts('deck.js', 'hand.js', 'scores.js');
onmessage = ({ data: { ids, locked } }) => postMessage(bestHand(ids, locked));
