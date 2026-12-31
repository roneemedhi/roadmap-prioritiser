import assert from "node:assert";
// WCAG AA contrast for the semantic text pairs used in both themes.
function lum(hex) {
  const c = hex.replace('#','').match(/../g).map((v) => { v = parseInt(v,16)/255;
    return v <= 0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055, 2.4); });
  return 0.2126*c[0] + 0.7152*c[1] + 0.0722*c[2];
}
function ratio(a,b) { const x=lum(a), y=lum(b); return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05); }
const pairs = [
  ["#0b2e2a", "#eef8f3"],
  ["#0b2e2a", "#ffffff"],
  ["#3f5a52", "#eef8f3"],
  ["#3f5a52", "#ffffff"],
  ["#b23c0a", "#eef8f3"],
  ["#b23c0a", "#ffffff"],
  ["#ffffff", "#0a6b66"],
  ["#0a6b66", "#ffffff"],
  ["#ecfdf7", "#04201e"],
  ["#ecfdf7", "#0a3330"],
  ["#b7ddd2", "#04201e"],
  ["#b7ddd2", "#0a3330"],
  ["#fdba74", "#04201e"],
  ["#fdba74", "#0a3330"],
  ["#5eead4", "#0a3330"],
  ["#04201e", "#5eead4"]
];
for (const [fg,bg] of pairs) assert.ok(ratio(fg,bg) >= 4.5, `${fg} on ${bg} = ${ratio(fg,bg).toFixed(2)}`);
console.log("roadmap-prioritiser theme contrast tests passed");
