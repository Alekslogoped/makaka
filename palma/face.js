// Лицо в локальных координатах 480x480. Контуры губ, зубов и языка
// отрисовываются по отдельности с общей фазой движения.
function drawPose(ctx,id,time,still=false){
  const c=ctx; c.setTransform(c.canvas.width/480,0,0,c.canvas.height/480,0,0);
  c.clearRect(0,0,480,480);
  const ease=n=>{n=Math.max(0,Math.min(1,n));return n*n*(3-2*n)};
  const a=still?1:ease((time-.15)/.72);
  const t=Math.max(0,time-.87);
  const wave=still?.97:Math.sin(t*Math.PI*.86);
  const loop=still?.12:.5-.5*Math.cos(t*Math.PI*1.28);
  const path=(s,fill,stroke,width=1)=>{const p=new Path2D(s);if(fill){c.fillStyle=fill;c.fill(p)}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}return p};
  const grad=(top,bot,...colors)=>{const g=c.createLinearGradient(0,top,0,bot);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
  const oval=(x,y,w,h,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()};
  c.save();c.translate(240,303);c.lineCap=c.lineJoin='round';
  const smile=(w,dy=0)=>path('M '+(-w)+' '+(-7+dy)+' C '+(-w*.53)+' '+(22+dy)+' '+(w*.53)+' '+(22+dy)+' '+w+' '+(-7+dy),null,'#772e19',5);
  if(id==='football'){
    const x=wave*87, r=34*a*Math.abs(wave);
    if(r>.01){let g=c.createRadialGradient(x-7,-3,0,x,0,r);g.addColorStop(0,'#ffe1ad');g.addColorStop(.7,'#ffa47499');g.addColorStop(1,'#bd543000');oval(x,0,r,r,g)}
    smile(38);c.restore();return;
  }
  if(id==='tube'){
    if(a<.5){smile(43-60*a);c.restore();return}
    c.scale(.58+.42*a,.58+.42*a);
    c.shadowColor='#773a2166';c.shadowBlur=12;c.shadowOffsetY=5;
    path('M-32 2 Q-19 -27 0 -17 Q18 -27 32 2 Q21 29 0 27 Q-22 29 -32 2',grad(-20,26,'#f49b72','#c0583e','#f59976','#ad482d'));
    c.shadowColor='transparent';oval(0,2,10,7,'#742819');path('M-14 15 Q0 20 10 15',null,'#ffcaa284',3);
    c.restore();return
  }
  if(id==='smile'||a<.025){smile(42+26*a);c.restore();return}
  let W=64,H=54,curve=4;
  if(id==='fence'){W=82;H=38;curve=14}
  if(id==='hippo'){W=52;H=82;curve=0}
  if(id==='horse'){H=47+19*loop}
  if(id==='clock'||id==='teeth'){W=78;H=42}
  if(id==='mushroom'||id==='painter'||id==='swing'){H=70}
  W=43+(W-43)*a;H*=a;curve=17*(1-a)+curve*a;
  const top=7-H/2-curve*.22,base=top+H,edge=top+H*.3-curve;
  const outline='M '+-W+' '+edge+' C '+(-W*.62)+' '+(top+curve*.35)+' '+(W*.62)+' '+(top+curve*.35)+' '+W+' '+edge+' C '+(W*.84)+' '+(base+H*.14)+' '+(-W*.84)+' '+(base+H*.14)+' '+-W+' '+edge+'Z';
  c.shadowColor='#9f412866';c.shadowBlur=9;c.shadowOffsetY=2;
  const mouth=path(outline,grad(top,base,'#3f1716','#722326','#a23839'),'#a14729',5);
  c.shadowColor='transparent';c.shadowOffsetY=0;c.save();c.clip(mouth);
  const teeth=(upper,full=false)=>{
    const y=full?top+H*.51:upper?top+H*.22:base-H*.16;
    for(let i=-4;i<4;i++){
      const w=W*.239,x=i*w,off=-((i+.5)**2)*.49;
      const ty=upper?y+off-38:y+off+.8;
      c.beginPath();c.roundRect(x+.2,ty,w-.4,38,upper?[1,1,4,4]:[4,4,1,1]);
      c.fillStyle=upper?grad(y-19,y,'#d7b59d','#fffdf6','#fffbef'):grad(y,y+18,'#ffe9d5','#fffef5','#ddbaa9');c.fill();
    }
  };
  if(id==='fence'){teeth(true,true);teeth(false,true)}
  else{
    teeth(true);teeth(false);
    if(id==='hippo'||id==='teeth')oval(id==='teeth'?wave*50:0,base-2,37,14,grad(base-15,base+4,'#ff978e','#c54f5a'));
    if(['horse','mushroom','painter','swing'].includes(id)){
      const y=top+H*(id==='swing'?.19+.45*loop:id==='horse'?.14+.47*loop:id==='painter'?.14+.18*loop:.12);
      const w=id==='mushroom'?47:id==='painter'?27+loop*8:35;
      path('M-29 '+(base+6)+' Q-29 '+(y+37)+' '+(-w)+' '+(y+15)+' C '+(-w-8)+' '+(y-8)+' '+(w+8)+' '+(y-8)+' '+w+' '+(y+15)+' Q29 '+(y+37)+' 29 '+(base+6)+'Z',grad(y,base,'#fda199','#d95865','#a52e44'),'#ab4144',1.4);
      if(id==='mushroom')path('M-20 '+(y+10)+' Q0 '+(y+20)+' -5 '+base+' L5 '+base+' Q0 '+(y+20)+' 20 '+(y+10),grad(y,base,'#d86c6d','#f7a29b'));
    }
  }
  c.restore();path(outline,null,'#7d331e',3.3);
  if(['spatula','cup','needle','clock','jam'].includes(id)&&a>.25){
    c.save();c.translate(0,top+H*.54);c.scale(ease((a-.25)/.75),ease((a-.25)/.75));
    if(id==='clock'){
      const x=wave*73;
      c.shadowColor='#68231155';c.shadowBlur=4;c.shadowOffsetY=2;
      const sign=x<0?-1:1;
      c.scale(sign,1);
      const dx=Math.abs(x),dy=26-12*dx/73;
      path('M-22 3 Q-8 -9 17 -4 Q'+(dx+20)+' -1 '+(dx+17)+' '+(dy-9)+' C'+(dx+17)+' '+(dy+4)+' '+(dx+3)+' '+(dy+8)+' '+(dx-10)+' '+dy+' Q-21 20 -22 3Z',grad(-6,dy+4,'#b64250','#f77d83','#ffaba2','#e86974'),'#a03e40',1.5);
      c.shadowColor='transparent';
      path('M-1 -2 Q'+(dx*.35)+' 1 '+(dx*.73)+' '+(dy*.61),null,'#c34c5680',1.7);
      c.restore();c.restore();return
    }
    const tip=id==='clock'?wave*84:0;
    const y=id==='jam'? -39+loop*70:id==='clock'?18:id==='needle'?56:47;
    const w=id==='needle'?10:id==='clock'?19:43;
    const root=id==='needle'?24:id==='clock'?26:39;
    const control=id==='jam'?y-13:y+14;
    const body=id==='jam'?'M-32 2 C-42 '+y+' -28 '+(y-11)+' 0 '+(y-11)+' C28 '+(y-11)+' 42 '+y+' 32 2 Q0 21 -32 2Z':id==='cup'?'M-44 -4 Q-49 -27 -34 -14 Q0 18 34 -14 Q49 -27 44 -4 Q44 45 0 47 Q-44 45 -44 -4Z':
    'M '+-root+' 4 Q0 -15 '+root+' 4 C '+(root+tip*.35)+' '+(y*.5)+' '+(tip+w)+' '+(y*.48)+' '+(tip+w*.8)+' '+(y*.85)+' C '+(tip+w*.55)+' '+control+' '+(tip-w*.55)+' '+control+' '+(tip-w*.8)+' '+(y*.85)+' C '+(tip-w)+' '+(y*.48)+' '+(-root+tip*.35)+' '+(y*.5)+' '+-root+' 4Z';
    c.shadowBlur=5;c.shadowColor='#77312155';c.shadowOffsetY=2;
    path(body,grad(-7,y+6,'#c34350','#f98388','#ff9e97','#d86262'),'#b9524c',1.8);
    c.shadowColor='transparent';
    if(id==='cup')path('M-34 -5 Q0 24 34 -5 Q0 45 -34 -5','#cb5559');
    else path('M0 0 Q'+(tip*.48)+' '+(y*.32)+' '+(tip*.89)+' '+(y*.68),null,'#b14b505e',1.7);
    c.restore()
  }
  c.restore()
}
