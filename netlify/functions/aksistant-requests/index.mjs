import {getStore} from 'kamso-netlify-blobs';
import {createRequestsAPI} from './requests.mjs';

export const config={path:[
  '/aksistant-website/api/waitlist','/aksistant-website/api/area-request',
  '/kamso-website/api/waitlist','/kamso-website/api/area-request'
]};
let handler;
export default function serve(request,context){
  handler??=createRequestsAPI(getStore({name:'aksistant-website-requests',consistency:'strong'}),{ownerKey:process.env.OWNER_KEY||''});
  return handler(request,context?.ip||request.headers.get('x-nf-client-connection-ip')||'unknown');
}
