const lines=[
[0,"When you",156],[10,"use a",82],[32,"derma roller",190],[60,"it pushes a bunch",278],[97,"of tiny needles",230],[134,"into your face",215],[173,"creating",126],[190,"small punctures",252],[222,"across the",166],[239,"surface",120],[262,"Your brain",162],[280,"perceives",151],[304,"these small holes",274],[338,"as wounds",165],[366,"which triggers",221],[394,"your body's",183],[415,"natural healing",231],[449,"response",146],[476,"The body",148],[492,"then sends out",235],[515,"cells to make",208],[545,"collagen",130],[568,"and elastin",171],[601,"which helps",190],[621,"your skin",145],[636,"stay firm",133],[659,"and stretchy",194],[683,"Over time",151],[706,"these cells",169],[725,"strengthen",166],[747,"the skin",123],[769,"giving a firmer",225],[799,"and more",146],[812,"youthful",129],[836,"appearance",186],[859,"",0]];
export function captions(ctx,f){
 const [,str,w]=lines.findLast(a=>f>=a[0]);if(!str)return;
 ctx.save();ctx.translate(234,671);ctx.font="bold 34px Arial, 'Liberation Sans', sans-serif";
 ctx.scale(w/ctx.measureText(str).width,1);ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=3.1;ctx.strokeStyle='#251924';ctx.shadowColor='#210d18aa';ctx.shadowBlur=2;ctx.shadowOffsetY=1.6;ctx.strokeText(str,0,0);ctx.shadowBlur=ctx.shadowOffsetY=0;ctx.fillStyle='white';ctx.fillText(str,0,0);ctx.restore()
}
