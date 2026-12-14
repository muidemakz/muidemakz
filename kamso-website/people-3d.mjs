// The 3D people. Each entry is the part of a picture to show: file, its full size, then left, top, width, height. Crops stop above any straight-cut arm.
const crops={
  reseller:['reseller',1254,1254,236,40,772,926],
  vendor:['people',1254,1254,80,10,498,599],
  buyer:['people',1254,1254,680,20,490,588],
  product:['founders',1312,1199,-2,56,692,830],
  business:['founders',1312,1199,690,64,612,734]};
export const person3d=name=>{const [file,w,h,...box]=crops[name];return `<svg class="is-3d" viewBox="${box.join(' ')}" aria-hidden="true"><image href="assets/3d/${file}.webp" width="${w}" height="${h}"/></svg>`;};
