import fs from 'node:fs';
const file=new URL('./platform.json',import.meta.url),data=JSON.parse(fs.readFileSync(file,'utf8'));
const point=data.locationProbe.cases[0];
data.roomLocationCurrentUI={latitude:point.latitude,longitude:point.longitude,displayPoint:Number(point.latitude).toFixed(5)+', '+Number(point.longitude).toFixed(5),provenance:'Explicit simulated coordinate via simctl; real CLLocationManager and real OS consent, not physical GPS'};
data.roomLocationCurrentUI.readErrorLabels=Object.entries(JSON.parse(fs.readFileSync(new URL('../../src/locales/en.json',import.meta.url),'utf8'))).filter(([k])=>['location.unavailable','location.cancelled','location.permissionDenied','location.restricted','location.timeout','location.busy','h5.staleAccount','h5.invalidRequest'].includes(k)).map(([,v])=>v);
fs.writeFileSync(file,JSON.stringify(data,null,2)+'\n');
