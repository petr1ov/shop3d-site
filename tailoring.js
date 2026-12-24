// Measurements are fractions of hanger-to-hem length. The last two values are
// angular stiffness and damping, giving each fabric its own settling time.
const cuts=[
 // flare, length, waist, sleeve volume, sleeve sweep, hem ripple, stiffness, damping
 [-.08,.012,-.038,.86,-.012,.006,1.14,1.08], // Cherry: fitted
 [ .02,-.041,.052,1.16,.014,.013,.82,.91],   // Cloud: short, balloon sleeves
 [ .06,.003,-.015,1,0,.004,1.2,1.12],        // Duck: structured A-line
 [ .115,-.012,.015,.96,.018,.012,.90,1],    // Pond: flared
 [-.045,.019,.055,1.07,-.014,.017,.76,.88], // Candy: relaxed, scalloped
 [-.11,.01,.018,.9,-.02,.007,.97,.98]       // Mist: straight
];
function cutPoint(index,x,y,z,part){
 if(part===1||part>=9)return [x,y,z];
 const [flare,length,waist,volume,sweep,ripple]=cuts[index];
 const clamp=t=>Math.max(0,Math.min(1,t));
 const t=clamp((y-.2)/.76),side=Math.sign(x),phase=index*2.37;
 const front=Math.atan2(x,z),s=Math.sin,c=Math.cos;
 const bell=Math.sin(t*Math.PI);
 if(part===8||(y>.68&&y<.811&&Math.abs(x)>.251&&(part===2||part===3))){
  const u=clamp((y-.197)/.555),arc=Math.sin(Math.PI*u);
  let center=side*(.151+.174*u+.018*arc),radius=1+(volume-1)*arc;
  const elbow=Math.exp(-((u-.59)**2)/.042);
  const pleat=(.0045*s(60*u+phase+side*3+z*30)+.003*c(39*u+phase+x*55))*elbow;
  x=center+(x-center)*radius+side*sweep*arc+pleat*.55;
  z=(z-.04)*radius+.04+pleat+.01*arc*s(phase+side);
  y+=s(phase+side*1.6)*.009*arc;
 }else if(y>.225){
  const f=1+flare*t*t+waist*bell;
  const drape=t*(.006*s(7*front+phase+2.6*t)+.004*c(11*front-phase-4*t));
  const fold=.0035*bell*s(38*y+15*x+phase+1.6*c(17*x))*(.55+.45*s(front*3+phase));
  const away=clamp((Math.abs(x)-.026)/.109);
  x=x*f+away*drape*s(front)+.006*t*t*s(phase);
  z+=(drape+fold)*c(front)*away;
  y+=length*t+ripple*t**4*s(5*front+phase)+.006*bell*s(phase+4*front);
 }
 return [x,y,z]
}
// Keep hardware and the display figure shared. Each garment panel gets independent
// vertices and freshly calculated normals for the new cut.
function tailorMesh(mesh,index,part){
 if(part===1||part>=9)return;
 const geo=mesh.geometry=mesh.geometry.clone(),v=geo.attributes.position;
 for(let j=0;j<v.count;j++){
  const [x,y,z]=cutPoint(index,v.getX(j),-v.getY(j),v.getZ(j),part);
  v.setXYZ(j,x,-y,z)
 }
 geo.computeVertexNormals();geo.computeBoundingSphere()
}
