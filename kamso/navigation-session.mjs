const key='kamso-navigation-v1';
const views=['home','chat','wallet','shop','catalogue','orders','analytics','transactions','profile','service'];

export function readNavigation(storage,account){
  try{
    const saved=JSON.parse(storage.getItem(key));
    return saved?.account===account&&views.includes(saved.view)?saved:null;
  }catch{return null;}
}

export function saveNavigation(storage,account,route){
  storage.setItem(key,JSON.stringify({...route,account}));
}

export function clearNavigation(storage){storage.removeItem(key);}
