import {getStore} from 'kamso-netlify-blobs';
import {createPreviewAPI} from './preview-api.mjs';

export const config={path:[
  '/aksistant/api/:endpoint','/kamso/api/:endpoint','/nsimbi/api/:endpoint',
  '/aksistant-website/api/public-catalogue','/kamso-website/api/public-catalogue'
]};
export default function handler(request){
  const url=new URL(request.url);
  // Preserve the original API cookie path and existing public preview records.
  if(url.pathname.startsWith('/aksistant/api/')){
    url.pathname=url.pathname.replace('/aksistant/api/','/kamso/api/');
    return Response.redirect(url,307);
  }
  return createPreviewAPI(getStore({name:'kamso-nsimbi-preview',consistency:'strong'}))(request);
}
