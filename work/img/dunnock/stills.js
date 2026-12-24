/* Phones: the house build as a few still pictures instead of live 3D, so it stays smooth on any phone. */
(function(){
  var F=[[3, 0], [4.48, 0], [5.97, 0], [7.46, 0], [8.95, 0], [10.45, 0], [11.94, 0], [13.43, 0], [14.92, 0], [16.42, 1], [17.91, 1], [19.4, 1]];
  var im=F.map(function(f,i){var g=new Image();g.src='img/dunnock/build/'+i+'.webp';return g});
  window.HouseKit={createHouse:function(cv){
    var x=cv.getContext('2d'),last=F[0][0];
    function at(b){var i=0;while(i<F.length-2&&b>F[i+1][0])i++;return[i,Math.max(0,Math.min(1,(b-F[i][0])/(F[i+1][0]-F[i][0])))]}
    function put(g,a){if(!g.complete||!g.naturalWidth)return;var s=Math.min(cv.width/g.naturalWidth,cv.height/g.naturalHeight),w=g.naturalWidth*s,h=g.naturalHeight*s;x.globalAlpha=a;x.drawImage(g,(cv.width-w)/2,(cv.height-h)/2,w,h)}
    function render(b){last=b;var p=at(b),i=p[0],t=Math.max(0,Math.min(1,(p[1]-.3)/.4));x.clearRect(0,0,cv.width,cv.height);if(t<1)put(im[i],1);if(t>0)put(im[i+1],t);x.globalAlpha=1}
    im.forEach(function(g){g.addEventListener('load',function(){render(last)})});
    return{render:render,night:function(b){var p=at(b);return F[p[0]][1]+(F[p[0]+1][1]-F[p[0]][1])*p[1]},resize:function(w,h){var d=Math.min(window.devicePixelRatio||1,2);cv.width=Math.round(w*d);cv.height=Math.round(h*d);render(last)}}
  }};
})();
