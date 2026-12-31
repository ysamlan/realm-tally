const colors = {
  army: '#ffaa97',
  wizard: '#f9a2d9',
  leader: '#ceb1ff',
  weapon: '#e2e7ef',
  artifact: '#ffc371',
  beast: '#8cdbad',
  land: '#dfa985',
  weather: '#b0dcff',
  flood: '#91b2ff',
  flame: '#ff9572',
  wild: '#e8ce99',
};
const cap = (s) => s[0].toUpperCase() + s.slice(1);
function example(multi = false, can = document.createElement('canvas')) {
  can.width = multi ? 2600 : 1520;
  can.height = multi ? 1150 : 1040;
  const ctx = can.getContext('2d');
  ctx.fillStyle = '#352524';
  ctx.fillRect(0, 0, can.width, can.height);
  const demoIds = ['FR01', 'FR16', 'FR13', 'FR08', 'FR14', 'FR52', 'FR15'];
  if (multi) demoIds.push('FR17', 'FR49', 'FR46', 'FR47', 'FR32', 'FR43', 'FR03');
  demoIds.forEach((id, j) => {
    const c = base[id],
      x = multi ? 15 + (j % 7) * 370 : 25 + (j % 4) * 370 + (j > 3 ? 185 : 0),
      y = multi ? (j < 7 ? 30 : 640) : j < 4 ? 20 : 530;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#efe2c8';
    ctx.beginPath();
    ctx.roundRect(0, 0, 350, 486, 14);
    ctx.fill();
    ctx.fillStyle = '#17273e';
    ctx.fillRect(10, 10, 330, 466);
    ctx.fillStyle = '#9b2925';
    ctx.fillRect(10, 21, 330, 60);
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'white';
    ctx.font = 'bold 29px Georgia,serif';
    ctx.fillText(c.name, 175, 51, 310);
    ctx.fillStyle = colors[c.suit];
    ctx.strokeStyle = ctx.fillStyle;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(175, 260, 92, 0, Math.PI * 2);
    ctx.stroke();
    ctx.font = '72px Georgia,serif';
    ctx.fillText(c.strength, 175, 260);
    ctx.font = '26px Georgia,serif';
    ctx.fillText(cap(c.suit), 175, 418);
    ctx.translate(175, 260);
    for (let i = 0; i < 32; i++) {
      ctx.rotate(Math.PI / 16);
      ctx.fillRect(-1, 98, 2, i % 2 ? 10 : 20);
    }
    ctx.restore();
  });
  return can;
}
