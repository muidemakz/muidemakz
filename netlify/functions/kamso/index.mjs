import {getStore} from 'kamso-netlify-blobs';
import {createPreviewAPI} from './preview-api.mjs';

export const config={path:'/nsimbi/api/:endpoint'};
export default function handler(request){
  return createPreviewAPI(getStore({name:'kamso-nsimbi-preview',consistency:'strong'}))(request);
}
