(()=>{
 const media=matchMedia('(prefers-reduced-motion: reduce)'), fine=matchMedia('(hover:hover) and (pointer:fine)');
 if(media.matches||!fine.matches)return;
 const canvas=document.createElement('canvas');canvas.id='fluid-ink';canvas.setAttribute('aria-hidden','true');document.body.append(canvas);
 const ctx=canvas.getContext('2d');if(!ctx)return;
 const name=document.querySelector('.name');let w,h,dpr,points=[],last=null,raf=0,light=0,target=0,nx=0,ny=0;
 function resize(){dpr=Math.min(devicePixelRatio||1,2);w=innerWidth;h=innerHeight;canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);points=[];last=null;}
 resize();addEventListener('resize',resize);
 function wake(){if(!raf)raf=requestAnimationFrame(draw);}
 addEventListener('pointermove',e=>{if(e.pointerType==='touch'||media.matches)return;const x=e.clientX,y=e.clientY,t=performance.now();if(last&&t-last.t>120)last=null;const dist=last?Math.hypot(x-last.x,y-last.y):0;const n=Math.min(12,Math.max(1,Math.ceil(dist/12)));for(let i=1;i<=n;i++){const k=i/n;points.push({x:last?last.x+(x-last.x)*k:x,y:last?last.y+(y-last.y)*k:y,t,hue:((t/18+i*4)%110)+205,phase:i+t/90});}if(points.length>140)points.splice(0,points.length-140);last={x,y,t};if(name){const r=name.getBoundingClientRect();nx=x-r.left;ny=y-r.top;target=document.querySelector('#home.active')&&y>r.top-130&&y<r.bottom+100?1:0;name.style.setProperty('--nx',nx+'px');name.style.setProperty('--ny',ny+'px');}wake();},{passive:true});
 document.addEventListener('pointerleave',()=>{last=null;target=0;wake();});
 function draw(t){raf=0;ctx.clearRect(0,0,w,h);if(media.matches){points=[];return;}points=points.filter(p=>t-p.t<1050);if(last&&t-last.t>250)target=0;light+=(target-light)*.13;if(name)name.style.setProperty('--lit',light.toFixed(3));
 for(const p of points){const age=Math.max(0,(t-p.t)/1050),a=(1-age)**2;const x=p.x+Math.sin(p.phase+age*3)*age*19,y=p.y+Math.cos(p.phase)*age*24;const radius=18+age*65;const g=ctx.createRadialGradient(x,y,0,x,y,radius);g.addColorStop(0,`hsla(${p.hue},76%,69%,${a*.12})`);g.addColorStop(.4,`hsla(${p.hue+18},80%,76%,${a*.065})`);g.addColorStop(1,`hsla(${p.hue},80%,80%,0)`);ctx.fillStyle=g;ctx.fillRect(x-radius,y-radius,radius*2,radius*2);}
 if(points.length>1){ctx.lineCap='round';for(let i=1;i<points.length;i++){const p=points[i],q=points[i-1];if(p.t-q.t>120||Math.hypot(p.x-q.x,p.y-q.y)>100)continue;const a=Math.max(0,1-(t-p.t)/1050);ctx.beginPath();ctx.moveTo(q.x,q.y);ctx.lineTo(p.x,p.y);ctx.strokeStyle=`hsla(${p.hue+12},78%,65%,${a*a*.18})`;ctx.lineWidth=1+a*3;ctx.stroke();}}
 if(points.length||light>.005||target)wake();}
})();