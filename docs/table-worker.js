importScripts('deck.js', 'hand.js', 'scores.js');
onmessage = ({ data }) =>
  postMessage(
    data.map(({ i, ids, locked }) => {
      const score = bestHand(ids, locked);
      return { i, score: score || bestHand(ids, { ...locked, [ISLAND]: null }), reset: !score };
    }),
  );
