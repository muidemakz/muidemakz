// The picture for a product without a photo. The ten drawings in assets/stand-ins/ are the app's own files; build-share.cjs copies them
// from kamso-dev-stages/apps/mobile/assets/stand-ins, so change them there. Replace those files to switch to 3D.
export const standInKinds=['Home','Accessories','Stationery','Fashion','Beauty','Electronics','Books','Food and drink','Digital resources','Other'];
const src=(kind,small)=>'assets/stand-ins/'+(standInKinds.includes(kind)?kind:'Other').toLowerCase().replaceAll(' ','-')+'.svg'+(small?'#svgView(viewBox(-22,-22,244,244))':'');
// Any product picture: its photo, or its category's drawing. The size is what's asked for, not what's shown.
export const productPicture=(p,w,h=w,extra='')=>p.pic?`<img src="${p.pic(w,h)}" alt="" ${extra}>`:`<img class="stand-in" src="${src(p.kind,w<=200)}" alt="" ${extra}>`;
export const picFor=p=>p.pic||(()=>src(p.kind));
