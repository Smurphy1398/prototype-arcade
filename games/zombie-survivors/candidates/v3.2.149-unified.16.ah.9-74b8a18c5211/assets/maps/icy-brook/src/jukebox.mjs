let picture;
export function jukeboxFace(){
 if(picture)return picture;
 const c=document.createElement('canvas');c.width=432;c.height=640;const g=c.getContext('2d');
 const rect=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
 const line=(p,col,width)=>{g.beginPath();p.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x,y));g.strokeStyle=col;g.lineWidth=width;g.stroke()};
 function arch(x,y,r,bottom,col,width){g.beginPath();g.moveTo(x-r,bottom);g.lineTo(x-r,y);g.arc(x,y,r,Math.PI,2*Math.PI);g.lineTo(x+r,bottom);g.strokeStyle=col;g.lineWidth=width;g.stroke()}
 function label(str,x,y,font,col){g.font=font;g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;g.fillText(str,x,y)}
 g.lineJoin='round';g.lineCap='round';g.beginPath();g.moveTo(10,631);g.lineTo(10,210);g.arc(216,210,206,Math.PI,Math.PI*2);g.lineTo(422,631);g.closePath();g.clip();
 const wood=g.createLinearGradient(0,0,432,0);for(const [n,col] of [[0,'#493428'],[.16,'#88573c'],[.39,'#9b6343'],[.63,'#72462f'],[1,'#342d29']])wood.addColorStop(n,col);g.fillStyle=wood;g.fillRect(0,0,432,640);
 for(let i=0;i<80;i++){g.globalAlpha=.075;line([[i*5.6,620],[i*5.5+2,215],[i*5.4,5]],i%3?'#dca96f':'#211807',1.3)}g.globalAlpha=1;
 for(const [r,col,w] of [[195,'#4c5144',17],[190,'#c7b38a',7],[181,'#eac488',12],[169,'#a9764d',5],[161,'#6a887c',13],[153,'#e6bf75',6]])arch(216,207,r,545,col,w);
 g.beginPath();g.arc(216,207,143,Math.PI,Math.PI*2);g.lineTo(359,255);g.lineTo(73,255);g.closePath();const glass=g.createLinearGradient(0,73,0,261);glass.addColorStop(0,'#638a87');glass.addColorStop(.7,'#324c50');glass.addColorStop(1,'#283538');g.fillStyle=glass;g.fill();
 for(let j=0;j<12;j++){const a=Math.PI+.14+j*Math.PI/13;line([[216+Math.cos(a)*83,237+Math.sin(a)*73],[216+Math.cos(a)*125,238+Math.sin(a)*121]],j%2?'#9b9177':'#697b75',4)}
 for(let i=0;i<9;i++){const yy=187+i*4.9;g.beginPath();g.ellipse(215,yy,77,11.5,0,0,Math.PI*2);g.fillStyle=i%2?'#394648':'#4e5852';g.fill();g.strokeStyle='#969477';g.lineWidth=1;g.stroke()}
 g.beginPath();g.ellipse(215,187,28,4.9,0,0,Math.PI*2);g.fillStyle='#b9704e';g.fill();line([[277,160],[246,180],[233,181]],'#c0b298',4);
 g.save();g.globalAlpha=.23;line([[116,163],[151,99],[175,85]],'#e6e0bc',10);line([[130,182],[157,134]],'#ede5c4',3);g.restore();
 rect(79,255,274,50,'#465a52');rect(83,258,266,2,'#ddc99c');rect(83,301,266,2,'#c99a69');
 label('H E M L O C K',216,276,'bold 23px Georgia','#f1dfab');label('P H O N O G R A P H',216,293,'10px Arial','#d5bf8a');
 rect(88,316,256,62,'#6a5b46');for(let j=0;j<3;j++)for(let i=0;i<2;i++){
  let xx=94+i*125,yy=320+j*18;rect(xx,yy,117,14,j%2?'#dccead':'#c7b79b');rect(xx+6,yy+4,13,5,'#9c5c4c');rect(xx+26,yy+4,63-i*12,2,'#7c7662');rect(xx+26,yy+8,44+j*5,1.3,'#8c8570')
 }
 rect(101,381,230,19,'#8e7f63');for(let i=0;i<13;i++){rect(106+i*17,384,12,11,i%3?'#e0d2af':'#b88a68');rect(106+i*17,394,12,2,'#645d4b')}
 rect(71,407,290,179,'#595640');for(let yy=412;yy<582;yy+=7)for(let xx=75+(yy%2)*3;xx<358;xx+=8){g.fillStyle='#383d32';g.fillRect(xx,yy,3,3)}
 for(const a of [-1,1]){for(let i=0;i<3;i++)line([[216+a*(127-i*19),413],[216+a*70,466+i*14],[216+a*(46-i*15),568],[216,580+i*2]],i===1?'#d7bd8b':'#a58a64',i===1?6:4)}
 for(let i=0;i<4;i++)rect(21,585+i*10,390,4,i%2?'#ae9670':'#594b39');
 for(const a of [-1,1])for(let i=0;i<6;i++){const xx=216+a*182;rect(xx-8,337+i*31,16,21,i%2?'#eec58a':'#cf9e70');rect(xx-9,359+i*31,18,3,'#6c6d57')}
 label('MODEL 48',216,612,'bold 9px Arial','#dfcfab');picture=c;return c;
}
export function mountJukebox(kit,x,y,z){
 const T=kit.T,w=1.30,h=1.90,r=w/2;
 if(!kit.geos['phonograph-case']){
  const shape=new T.Shape();shape.moveTo(-r,0);shape.lineTo(r,0);shape.lineTo(r,h-r);shape.absarc(0,h-r,r,0,Math.PI,false);shape.lineTo(-r,0);
  const geo=new T.ExtrudeGeometry(shape,{depth:.69,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.038,bevelThickness:.038,curveSegments:18});geo.translate(0,0,-.345);kit.geos['phonograph-case']=geo;
  const front=new T.PlaneGeometry(w+.015,h+.035);front.translate(0,h*.5,.387);kit.geos['phonograph-face']=front;
  const map=new T.CanvasTexture(jukeboxFace());map.encoding=T.sRGBEncoding;map.anisotropy=4;
  kit.modelMaterials['phonograph-face']=new T.MeshBasicMaterial({map,alphaTest:.30});
 }
 kit.add('phonograph-case',x,y,z,1,1,1,'#6f4d39');kit.add('phonograph-face',x,y,z,1,1,1,'#ffffff');
 kit.box(x,y-.015,z,w+.11,.082,.83,'#51493b');
}
