'use strict';
const c=document.querySelector('canvas'),g=c.getContext('2d');let angle=0,zoom=1,paused=false,t=0,last=0;
const H=(x,y)=>Math.max(0,22*Math.exp(-((x-18)**2/140+(y-17)**2/180))+8*Math.exp(-((x-5)**2+(y-25)**2)/90));
function P(x,y,z=H(x,y)){let a=x-16,b=y-16;return [320+(a*Math.cos(angle)-b*Math.sin(angle))*12*zoom,245+(a*Math.sin(angle)+b*Math.cos(angle))*7*zoom-z*7*zoom]}
function poly(ps,color){g.fillStyle=color;g.beginPath();ps.forEach(([x,y],i)=>i?g.lineTo(Math.round(x),Math.round(y)):g.moveTo(Math.round(x),Math.round(y)));g.closePath();g.fill()}
function line(a,b,color,w){g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()}
function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),w,h)}
const route=p=>[18+Math.sin(p*Math.PI*2)*2,17-15*p];
function frame(now){let dt=Math.min(.05,(now-last)/1000||0);last=now;if(!paused)t+=dt;g.fillStyle='#243c4c';g.fillRect(0,0,640,420);
let tiles=[];for(let x=0;x<32;x++)for(let y=0;y<32;y++)tiles.push([x,y]);tiles.sort((a,b)=>P(...a,0)[1]-P(...b,0)[1]);
for(const [x,y] of tiles){let shade=Math.round(Math.max(155,Math.min(250,220+(H(x+1,y)-H(x,y))*15+(H(x,y+1)-H(x,y))*9)));poly([P(x,y),P(x+1,y),P(x+1,y+1),P(x,y+1)],'rgb('+shade+','+Math.min(255,shade+9)+','+Math.min(255,shade+17)+')')}
for(let i=0;i<60;i++){let p=i/60,q=(i+1)/60;let [x,y]=route(p),[a,b]=route(q);line(P(x,y,.1+H(x,y)),P(a,b,.1+H(a,b)),'#f8fcff',16*zoom)}
let objects=[];for(let i=0;i<150;i++){let x=(i*17.37)%31,y=(i*11.73)%31;if(Math.abs(x-18)<4&&y<19||Math.abs(x-23)<2&&y<19)continue;objects.push({x,y,draw(){let [a,b]=P(x,y);rect(a-2,b-8,4,9,'#765c47');poly([[a,b-25],[a-9,b-5],[a+9,b-5]],'#315d50');poly([[a,b-25],[a-5,b-15],[a+4,b-15]],'#f0f7fa')}})}
for(let i=0;i<100;i++){let p=(t*.045+i/100)%1,[x,y]=route(p);x+=Math.sin(p*35+i)*.55;objects.push({x,y,draw(){let [a,b]=P(x,y);rect(a-2,b-5,4,5,['#d84a42','#326ab0','#e3a72d'][i%3]);rect(a-1,b-7,3,2,'#293c4b');line([a-3,b],[a+2,b+3],'#46596a',1)}})}
objects.sort((a,b)=>P(a.x,a.y,0)[1]-P(b.x,b.y,0)[1]);objects.forEach(o=>o.draw());
let A=P(23,2,H(23,2)+3),B=P(18,17,H(18,17)+3);line(A,B,'#394958',2);for(let i=0;i<=5;i++){let p=i/5,x=23-5*p,y=2+15*p;let a=P(x,y),b=[A[0]+(B[0]-A[0])*p,A[1]+(B[1]-A[1])*p];line(a,b,'#657787',3)}
for(let i=0;i<12;i++){let p=(t*.04+i/12)%1,a=A[0]+(B[0]-A[0])*p,b=A[1]+(B[1]-A[1])*p;rect(a-5,b+3,10,5,'#435565');rect(a-4,b+1,3,4,'#c94d44');rect(a+1,b+1,3,4,'#e1ad45')}
requestAnimationFrame(frame)}
document.querySelector('#rotate').onclick=()=>angle+=Math.PI/2;document.querySelector('#zoom').onclick=()=>zoom=Math.min(2,zoom*1.2);document.querySelector('#out').onclick=()=>zoom=Math.max(.5,zoom/1.2);document.querySelector('#pause').onclick=e=>{paused=!paused;e.target.textContent=paused?'Pokračovat':'Pauza'};requestAnimationFrame(frame);
