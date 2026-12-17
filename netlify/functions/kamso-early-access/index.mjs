import {getStore} from '@netlify/blobs';
import {createEarlyAccess} from './early-access.mjs';

export const config={path:['/aksistant-website/api/early-access','/kamso-website/api/early-access']};
let handler;
export default function serve(request,context){
  handler??=createEarlyAccess({store:getStore({name:'kamso-early-access',consistency:'strong'}),ownerKey:process.env.OWNER_KEY||''});
  return handler(request,context?.ip||request.headers.get('x-nf-client-connection-ip')||'unknown');
}
