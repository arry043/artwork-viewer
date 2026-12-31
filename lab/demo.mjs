// Original fixtures. No remote fonts, libraries or artwork bytes.
const html = (body) =>
  'data:text/html;charset=utf-8,' +
  encodeURIComponent(
    '<!doctype html><meta name="viewport" content="width=device-width"><style>*{margin:0}body{overflow:hidden}</style>' +
      body,
  );
export const phase = html(`<canvas></canvas><script>
const c=document.querySelector('canvas'), g=c.getContext('2d');
function resize(){c.width=innerWidth;c.height=innerHeight}
resize(); onresize=resize;
function draw(ms){
 const t=ms/1550,w=c.width,h=c.height;
 g.fillStyle='#0a1119';g.fillRect(0,0,w,h);
 g.save();g.translate(w/2,h/2);g.scale(Math.min(w/1.5,h)*.46,Math.min(w/1.5,h)*.46);
 g.rotate(-.27+.16*Math.cos(t*.32));
 for(let k=0;k<110;k++){
   let f=k/109,s=Math.sin(3*f+t*.38),u=f*2-1;
   g.beginPath();
   for(let j=0;j<=200;j++){
     let a=j*Math.PI/100,r=.8+.24*Math.cos(3*a+f*3+t*.3);
     let x=.83*u+.52*r*Math.cos(a+.4*s), y=.75*r*Math.sin(a)+.21*Math.sin(5*u+t);
     g.lineTo(x,y);
   }
   g.lineWidth=.0043;g.strokeStyle='hsla('+(8+34*f)+',98%,'+(56+29*f)+'%,.84)';g.stroke()
 }
 g.restore();requestAnimationFrame(draw)
}
requestAnimationFrame(draw);
</script>`);
export const still =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 440"><rect width="640" height="440" fill="#171c2a"/>' +
      Array.from(
        { length: 34 },
        (_, i) =>
          '<circle cx="' +
          (210 + 7 * i) +
          '" cy="220" r="' +
          (175 - i * 2.7) +
          '" fill="none" stroke="#e6ffac" stroke-width="2"/>',
      ).join('') +
      '</svg>',
  );
export const samples = {
  items: [
    { title: 'Phase drift', type: 'generative', source: phase },
    { title: 'Eccentric circles', type: 'image', source: still },
    { title: 'White field', type: 'generative', source: html('<body style="background:white"></body>') },
    { title: 'Startup failure', type: 'generative', source: html('<script>throw Error("fixture")</script>') },
  ],
};
