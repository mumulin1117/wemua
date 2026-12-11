import fs from 'node:fs';
import {createHash} from 'node:crypto';
const here=new URL('./',import.meta.url),source=new URL('../../resources/iap-product-catalog.json',here),catalog=JSON.parse(fs.readFileSync(source,'utf8'));
const config={identifier:'7A758D06-80F4-4E98-A523-9E74072D5440',nonRenewingSubscriptions:[],products:catalog.products.map((p,i)=>({displayPrice:p.providedPrice.slice(1),familyShareable:false,internalID:String(10000+i),localizations:[{description:`Local StoreKit test only: ${p.coins} Coins`,displayName:`${p.coins} Coins`,locale:'en_US'}],productID:p.productID,referenceName:`Wemua QA ${p.coins} Coins`,type:'Consumable'})),settings:{_applicationInternalID:'10000000',_developerTeamID:'',_failTransactionsEnabled:false,_locale:'en_US',_storefront:'USA',_storeKitErrors:[]},subscriptionGroups:[],version:{major:3,minor:0}};
fs.writeFileSync(new URL('WemuaIAP.storekit',here),JSON.stringify(config,null,2)+'\n');
const path=new URL('platform.json',here),fixture=JSON.parse(fs.readFileSync(path,'utf8'));
fixture.iapFoundation={configuration:config,products:catalog.products.map(({productID,coins})=>({productID,coins})),recreatedEmail:'iap-retired-qa@example.com',referenceOnlyUSDForLocalTest:true,configurationSHA256:createHash('sha256').update(JSON.stringify(config)).digest('hex'),noActualAppDataOrStorefrontPurchases:true};fs.writeFileSync(path,JSON.stringify(fixture,null,2)+'\n');
console.log('Generated seven user-mapped products for explicit local StoreKitTest only; no live Storefront configuration');
