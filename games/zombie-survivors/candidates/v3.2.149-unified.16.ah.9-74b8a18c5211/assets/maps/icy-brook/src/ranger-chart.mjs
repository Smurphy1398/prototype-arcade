import {drawChart} from './chart.mjs';

export function putRangerChart(kit,prop,floor){
 const T=kit.T,map=document.createElement('canvas');
 const printed={player:null,goal:null,inventory:{},relay:false,looted:new Set()};
 drawChart(map,printed,{width:680,height:452});
 const sheet=document.createElement('canvas');sheet.width=768;sheet.height=512;const c=sheet.getContext('2d');
 c.fillStyle='#dfdcc3';c.fillRect(0,0,sheet.width,sheet.height);
 c.strokeStyle='#7c8975';c.lineWidth=2;c.strokeRect(12,12,744,488);
 c.fillStyle='#405a49';c.font='bold 25px Georgia';c.fillText('HEMLOCK COUNTY',32,44);
 c.font='14px Georgia';c.fillText('WINTER TRAILS   /   RANGER DISTRICT',465,41);
 c.drawImage(map,28,42,712,438);
 c.font='12px sans-serif';c.fillText('FIELD COPY 6    ·    KEEP UNDER GLASS',34,490);c.textAlign='right';c.fillText('ROADS  /  FOOT TRAILS  /  RELAY STATIONS',731,490);
 const texture=new T.CanvasTexture(sheet);texture.encoding=T.sRGBEncoding;texture.anisotropy=2;
 kit.geos['county-field-chart']=new T.PlaneGeometry(1,1);kit.modelMaterials['county-field-chart']=new T.MeshLambertMaterial({map:texture});
 const {x,z}=prop,centre=floor+1.61,w=2.25,h=1.50;
 kit.add('county-field-chart',x-.062,centre,z,w,h,1,'#ffffff',0,-Math.PI/2);
 for(const side of [-1,1]){
  kit.box(x-.045,centre-h/2-.042,z+side*(w/2+.038),.085,h+.084,.075,'#856d53');
  kit.box(x-.045,centre+side*(h/2+.038)-.038,z,.085,.076,w+.16,'#856d53');
 }
}