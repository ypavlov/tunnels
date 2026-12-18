// The engraving is cached. Only the light, dust and moving figures redraw.
const cave=(()=>{
 const screen=document.querySelector('canvas'),out=screen.getContext('2d')
 const plate=document.createElement('canvas')
 plate.width=1600;plate.height=900
 let c=plate.getContext('2d'),seed,title,kind,enemy,fire,hurt,blind,travel=0
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function line(x,y,X,Y,color,w=1){
   c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
 }
 function shape(d,fill,stroke,w=1){
   const path=new Path2D(d)
   if(fill){c.fillStyle=fill;c.fill(path)}
   if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(path)}
   return path
 }
 function dot(x,y,r,color){
   c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,7);c.fill()
 }
 function glow(x,y,r,color){
   const g=c.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,color);g.addColorStop(1,'transparent')
   c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 function stone(x,y,w,h,light){
   let d='M'+x+' '+y
   for(const [a,b] of [[.35,-.14],[.88,.04],[1,.4],[.83,.83],[.52,1],[.08,.86],[-.12,.27]]){
     d+=' L'+(x+w*(a+rnd()*.15))+' '+(y+h*(b+rnd()*.15))
   }
   const p=shape(d+'Z','#080808','#292927')
   c.save();c.clip(p)
   for(let i=-w;i<w*2;i+=2+rnd()*3){
     const l=h*(.12+rnd()*.88)*(1-Math.abs(i/w-.46))
     line(x+i,y-h*.2,x+i-l*.4,y+l,'rgba(213,210,193,'+light*rnd()+')',.4+rnd()*1.4)
   }
   for(let i=0;i<h*.65;i+=4)line(x,y+i,x+w*rnd(),y+i-w*.19,'#aaa89c26')
   c.restore()
 }
 function timber(x,y,X,Y,w=14){
   line(x,y,X,Y,'#030303',w+3)
   for(let j=0;j<14;j++){
     const a=rnd()*w-w/2,b=Math.atan2(X-x,y-Y),u=Math.cos(b)*a,v=Math.sin(b)*a
     line(x+u,y+v,X+u,Y+v,'rgba(196,191,173,'+rnd()*.45+')',.8)
   }
 }
 function paint(){
   c=plate.getContext('2d')
   c.fillStyle='#090909';c.fillRect(0,0,1600,900)
   const shaft=title?1110:740+Math.floor(rnd()*300)
   glow(shaft,280,690,'#bcbab0')
   for(let j=0;j<3;j++){
     for(let i=-100;i<1700;i+=20+rnd()*85){
       let h=Math.min(610,Math.abs(i-shaft)*(.45+rnd())+rnd()*240)
       shape('M'+i+' 630 l'+(rnd()*100)+' -'+h+' l120 '+h+'Z',['#575753','#343432','#1a1a19'][j])
     }
     glow(shaft,420,530-j*55,'#bab9ad88')
   }
   for(let i=0;i<65;i++){
     const x=shaft-75+rnd()*150
     shape('M'+x+' 0 l'+(-250+rnd()*380)+' 570 h'+(5+rnd()*110)+'Z','#fffce604')
   }
   for(let i=0;i<36;i++){
     const x=rnd()*1600,h=Math.min(460,Math.abs(x-shaft)*.54)*rnd()
     shape('M'+x+' 0 l'+(rnd()*38)+' '+h+' l'+(rnd()*85)+' -'+h+'Z','#0e0e0e')
   }
   for(let i=0;i<60;i++){
     const x=rnd()*1600
     if(Math.abs(x-shaft)>95)stone(x,-90,65+rnd()*180,Math.min(510,Math.abs(x-shaft)*.52)*(rnd()+.4),.24)
   }
   for(let j=0;j<2;j++)for(let i=0;i<38;i++){
     const x=rnd()*280-140
     stone(j?1390+x:x,rnd()*630-120,105+rnd()*195,90+rnd()*260,.35)
   }
   // Hanging cables and ruined pithead
   for(let i=0;i<11;i++){
     const x=rnd()*1450,y=120+rnd()*350
     line(x,0,x,y,'#070707',1+rnd()*3)
     for(let k=0;k<6;k++)line(x,y-5,x+rnd()*9-4,y+rnd()*18,'#101010')
   }
   const a=title?1270:1280
   timber(a,560,a-32,116,29);timber(a-136,510,a-124,139,21)
   timber(a-196,170,a+81,119,29);timber(a-135,311,a-20,145)
   shape('M-20 33 Q660 453 '+a+' 134 Q1500 298 1680 170',null,'#080808',5)
   shape('M-20 40 Q660 480 '+a+' 140',null,'#111',2)
   for(let i=0;i<22;i++){
     const x=520+i*33,y=402+Math.sin(i/22*Math.PI)*68
     if(i!==6&&i!==14)timber(x,y,x+31,y+Math.cos(i/22*Math.PI)*10,8)
     if(i%3===0)line(x,y,x,y-77,'#111',4)
   }
   shape('M520 325 Q883 462 1240 322',null,'#161616',3)
   for(let j=0;j<3;j++)for(let x=-50;x<1650;x+=30+rnd()*60){
     stone(x,526+j*55+rnd()*18,50+rnd()*130,72+rnd()*105,.64-j*.16)
   }
   for(let i=0;i<600;i++){
     const x=rnd()*1600,y=513+rnd()*56
     line(x,y,x+rnd()*17,y-rnd()*4,rnd()<.48?'#ccc8b778':'#030303',rnd()*3)
   }
   if(!title) prop()
   for(let i=0;i<82000;i++){
     c.fillStyle=rnd()<.5?'#00000026':'#eee9d71c'
     c.fillRect(rnd()*1600,rnd()*730,1+rnd()*2,1)
   }
   const shade=c.createLinearGradient(0,0,0,900)
   shade.addColorStop(0,'#000b');shade.addColorStop(.3,'transparent');shade.addColorStop(.58,'transparent');shade.addColorStop(.83,'#030303')
   c.fillStyle=shade;c.fillRect(0,0,1600,900)
   if(title){
     const dark=c.createLinearGradient(0,0,1100,0)
     dark.addColorStop(0,'#000');dark.addColorStop(.58,'#000b');dark.addColorStop(1,'transparent')
     c.fillStyle=dark;c.fillRect(0,0,1100,900)
   }
   c=out
 }
 function prop(){
   c.save();c.translate(960,526)
   if(kind===0||kind===1){
     timber(-114,0,-103,-223);timber(110,0,99,-224);timber(-145,-222,144,-222)
     line(0,-220,0,0,'#131313',5)
     for(let j=0;j<3;j++)for(let i=-2;i<2;i++)stone(i*60+(j%2)*16,-77+j*26,58,29,.89)
   }else if(kind===2||kind===5){
     for(let i=0;i<22;i++){
       const x=rnd()*370-195,h=rnd()*115+30
       timber(x,0,x+15,-h,7)
       c.save();c.translate(x+15,-h);c.scale(h/100,h/100)
       shape('M-53 3 Q0 -78 53 3 Q0 24 -53 3','#151515','#d6d3c5',2)
       for(let j=-43;j<44;j+=5)line(j,3,0,11,'#aaa79a')
       c.restore()
     }
   }else if(kind===12){
     c.fillStyle='#090909';c.fillRect(-290,-38,1020,180)
     for(let i=0;i<630;i++){
       let x=rnd()*910-290,y=rnd()*150-38
       line(x,y,x+rnd()*90,y,'#aba99855')
     }
   }else if([3,4,9,10].includes(kind)){
     for(let i=0;i<6;i++)timber(-143,-12*i,130,-12*i)
     timber(-130,0,-130,-80);timber(110,0,110,-84)
     if(kind===3){line(0,-210,0,-83,'#ddd8cb',14);line(-44,-168,44,-168,'#ddd8cb',14)}
     else timber(-165,-61,57,-172)
   }else{
     for(let i=0;i<31;i++){
       const x=rnd()*340-170,h=rnd()*169+51
       if(kind===6){line(x,-530,x,-h,'#999689');stone(x,-h,33,75,.78)}
       else shape('M'+x+' 0 l'+(x*.41)+' -'+h+' l42 '+h+'Z','#101010','#aca99d')
     }
   }
   c.restore()
 }
 function hero(t){
   c.save();c.translate(title?1020:475,535)
   const b=Math.sin(t*2)*2
   glow(60,-75,231,'#e3923866')
   shape('M-18 -56 L-14 -7 L-25 0 H-4 L4 -47 L15 -4 H36 L26 -11 L21 -62Z','#050505','#878478')
   c.translate(0,b)
   shape('M-32 -38 Q-19 -92 -19 -98 L-26 -112 Q-12 -167 14 -132 L26 -107 L14 -94 L28 -43 L8 -49 L-2 -38 L-14 -45Z','#060606','#bcb6a5',2)
   for(let i=0;i<8;i++)line(-16+i*3,-91,-29+i*4,-44,'#706d62',.8)
   shape('M-24 -111 Q-8 -147 19 -120 L3 -116 L-3 -97Z','#383733','#a19e91')
   shape('M5 -88 L32 -70 L58 -94 L63 -88 L32 -58 L7 -67','#0b0b0b','#b4aa96',2)
   shape('M-19 -96 Q-50 '+(-112+b*3)+' -79 '+(-92+b*4)+' Q-60 -93 -48 -88 L-21 -88 L14 -84 L19 -99Z','#b91d1a','#e33728')
   line(61,-92,61,-76,'#aaa08b',2)
   glow(61,-65,84,'#f7a547aa');glow(61,-66,30,'#ffcb74')
   shape('M54 -75 h14 v19 h-14Z','#fff2b0','#362415',3)
   if(hurt)shape('M-11 -75 l14 5 -4 26Z','#912220')
   c.restore()
 }
 function monster(t){
   c.save();c.translate(970,410+Math.sin(t*2)*6)
   const smile=enemy.id===3
   if(smile)glow(0,0,460,'#000')
   shape(smile?'M-220 -130 Q0 -300 220 -140 L280 112 Q0 250 -270 91Z':
     enemy.id===0?'M-167 100 Q-65 -200 50 8 Q147 4 183 101Z':
     enemy.id===1?'M-90 116 Q-220 -199 0 -167 Q127 -171 111 -32 L52 -17 Q-32 18 114 116Z':
     'M-110 120 L-54 -37 L-78 -86 Q0 -252 55 -62 L37 -23 L104 120Z','#050505',smile?'#090909':'#aaa595',2)
   for(let j=-1;j<=1;j+=2){
     if(enemy.hp[0]>0)dot(48*j,-55,smile?8:5,smile?'#e02424':'#eee9d9')
     if(enemy.id===1&&enemy.hp[0]>0)shape('M0 -105 Q'+j*140+' -292 '+j*170+' -190',null,'#ccc7bb',3)
   }
   if(enemy.hp[1]>0)for(let i=-10;i<=10;i++){
     const y=44-i*i*.49
     shape('M'+i*11+' '+y+' l9 -2 -4 '+(12+Math.cos(i*7)*6)+'Z','#d6d2c8')
   }
   c.restore()
 }
 function frame(ms){
   const t=ms/1000
   out.drawImage(plate,0,0);hero(t)
   if(enemy)monster(t)
   if(fire){
     glow(760,500,185+Math.sin(t*17)*9,'#e69b44ab')
     for(let i=0;i<34;i++)dot(760+Math.sin(i*27+t)*18,530-(t*80+i*29)%61,3+i%5,'#ffc269aa')
   }
   for(let i=0;i<87;i++)dot((i*521+t*7)%1600,(i*179+t*(i%13+4))%570,.5+i%3*.45,'#f9f4df6b')
   if(blind){
     const v=c.createRadialGradient(710,390,130,710,390,630)
     v.addColorStop(0,'transparent');v.addColorStop(1,'#000')
     c.fillStyle=v;c.fillRect(0,0,1600,900)
   }
   if(ms<travel){c.fillStyle='rgba(0,0,0,'+Math.sin((travel-ms)*Math.PI/1000)+')';c.fillRect(0,0,1600,900)}
   requestAnimationFrame(frame)
 }
 let key=''
 return {show(id,n,e,f,h,b){
   title=id===-1;kind=id;enemy=e;fire=f;hurt=h;blind=b
   if(key!==id+':'+n){key=id+':'+n;seed=n+id*47;paint();if(!out.started){out.started=true;requestAnimationFrame(frame)}}
 },walk(){travel=performance.now()+1000}}
})()
