import type { Document, Envelope } from "../src/business/models";
import type { LocalAuth } from "../src/business/runtime";
import {planAccountRemoval,applyAccountRemoval} from '../src/business/accountRemoval';
export class MemoryPlatform {
  document = {} as Document;
  revision = 0;
  time = 1_800_000_000_000;
  zone = "Asia/Bangkok";
  languages = ["en"];
  failWrite = false;
  failRead = false;
  failCleanup=false;
  failAck=false;
  removal?:Envelope['ownershipRemoval'];
  private removalProof?:{operationID:string;ownerID:string};
  private removedOwnerID?:string;
  verified?: string;
  audioReceipts = new Map<string, any>();
  media = new Map<string,{ownerID:string;id:string;width?:number;height?:number;bytes:number;mime:string;duration?:number;sampleRate?:number;channels?:number;operationID?:string}>();
  pickingOperations=new Map<string,string>();
  unavailableMedia=new Set<string>();
  credentials = new Map<string, { key: string; password: string }>();
  constructor(private auth: LocalAuth) {}
  clock = () => this.time;
  call = async (method: string, p: any): Promise<any> => {
    if(this.removal&&method!=='storage.read'&&!(method==='storage.commit'&&p.ownershipRemoval))throw new Error('deletion.inProgress');
    if (method === 'audio.status') return {receipts:structuredClone([...this.audioReceipts.values()])};
    if (method === 'audio.cancel' || method === 'audio.receipt') {this.audioReceipts.delete(p.captureID);return {completed:true,cancelled:true};}
    if (method === "media.inspect") {
      const owner=this.document.session?.userID;
      if(p.operationID){const files=[...this.media.values()].filter(f=>f.ownerID===owner&&f.operationID===p.operationID&&f.mime==='image/jpeg').sort((a,b)=>a.id.localeCompare(b.id));return {items:files.filter(f=>!this.unavailableMedia.has(f.id)),missingIDs:files.filter(f=>this.unavailableMedia.has(f.id)).map(f=>f.id),status:this.pickingOperations.get(p.operationID)===owner?'picking':'idle'};}
      return {items:p.ids.map((id:string)=>this.media.get(id)).filter((file:any)=>file&&file.ownerID===owner&&!this.unavailableMedia.has(file.id))};
    }
    if(method==='media.cancel'){if(this.pickingOperations.get(p.operationID)===this.document.session?.userID)this.pickingOperations.delete(p.operationID);return {cancelled:true};}
    if (method === "vault.prepare") {
      const ref = crypto.randomUUID();
      this.credentials.set(ref, p);
      return { credentialRef: ref };
    }
    if (method === "vault.exists")
      return {
        exists: this.document.accounts?.some((a) => a.email === p.key) ?? false,
      };
    if (method === "vault.verify") {
      const user = this.document.accounts?.find((a) => a.email === p.key);
      if (!user) return { status: "missing" };
      if (this.credentials.get(user.credentialRef!)?.password !== p.password)
        return { status: "incorrect" };
      if(p.purpose==='removeOwnership'){
        if(user.id!==this.document.session?.userID)throw new Error('h5.staleAccount');
        this.removalProof={operationID:p.operationID,ownerID:user.id};
        return {status:'verified',userID:user.id};
      }
      this.verified = user.id;
      return { status: "verified", userID: user.id };
    }
    if (method === "storage.commit") {
      if (this.failWrite) throw new Error("Injected write failure");
      if (p.revision !== String(this.revision))
        throw new Error("Stale revision");
      if(p.ownershipRemoval){
        const {action,operationID}=p.ownershipRemoval;
        if(this.removal&&operationID!==this.removal.operationID)throw new Error('deletion.invalid');
        if(action==='begin'){
          if(!this.removal){
            const proof=this.removalProof,owner=this.document.accounts.find(a=>a.id===proof?.ownerID);
            if(!proof||!owner||proof.operationID!==operationID)throw new Error('h5.staleAccount');
            this.document=applyAccountRemoval(this.document,planAccountRemoval([this.document],owner));
            this.removedOwnerID=owner.id;this.verified=undefined;this.removalProof=undefined;
            this.removal={operationID,phase:'cleanup'};
          }
        }else if(action==='continue'){
          if(!this.removal||this.failCleanup)throw new Error('save.failed');
          for(const [id,m] of this.media)if(m.ownerID===this.removedOwnerID)this.media.delete(id);
          this.removal={operationID,phase:'complete'};
        }else if(action==='ack'){
          if(this.removal?.phase!=='complete'||this.failAck)throw new Error('save.failed');
          this.removal=undefined;
        }else throw new Error('deletion.invalid');
        this.revision++;
      }else{
      const incoming=structuredClone(p.document),owner=this.verified??this.document.session?.userID;
      if(JSON.stringify(incoming.coinCreditsByAccount??{})!==JSON.stringify(Object.fromEntries(Object.entries(this.document.coinCreditsByAccount??{}).filter(([id])=>id===this.document.session?.userID))))throw new Error('Native credit integrity');
      if(this.document.coinCreditsByAccount)incoming.coinCreditsByAccount=structuredClone(this.document.coinCreditsByAccount);
      if(this.document.skySecretsByAccount||incoming.skySecretsByAccount){
        incoming.skySecretsByAccount=structuredClone(this.document.skySecretsByAccount??{});
        const authenticated=this.document.session?.userID;
        if(authenticated&&p.document.skySecretsByAccount?.[authenticated])incoming.skySecretsByAccount[authenticated]=structuredClone(p.document.skySecretsByAccount[authenticated]);
      }
      if(this.document.purchaseIntentsByAccount||incoming.purchaseIntentsByAccount){
        incoming.purchaseIntentsByAccount=structuredClone(this.document.purchaseIntentsByAccount??{});
        const authenticated=this.document.session?.userID;
        if(authenticated&&p.document.purchaseIntentsByAccount?.[authenticated])incoming.purchaseIntentsByAccount[authenticated]=structuredClone(p.document.purchaseIntentsByAccount[authenticated]);
      }
      if(this.document.socialSafetyByAccount||incoming.socialSafetyByAccount){
        incoming.socialSafetyByAccount=structuredClone(this.document.socialSafetyByAccount??{});
        if(owner){if(p.document.socialSafetyByAccount?.[owner])incoming.socialSafetyByAccount[owner]=structuredClone(p.document.socialSafetyByAccount[owner]);else delete incoming.socialSafetyByAccount[owner];}
      }
      if(this.document.roomChatByAccount||incoming.roomChatByAccount){
        incoming.roomChatByAccount=structuredClone(this.document.roomChatByAccount??{});
        if(owner){if(p.document.roomChatByAccount?.[owner])incoming.roomChatByAccount[owner]=structuredClone(p.document.roomChatByAccount[owner]);else delete incoming.roomChatByAccount[owner];}
      }
      if(this.document.directByAccount||incoming.directByAccount){
        incoming.directByAccount=structuredClone(this.document.directByAccount??{});
        if(owner){if(p.document.directByAccount?.[owner])incoming.directByAccount[owner]=structuredClone(p.document.directByAccount[owner]);else delete incoming.directByAccount[owner];}
      }
      if(this.document.directMessages||incoming.directMessages){
        const old=this.document.directMessages;
        if(incoming.directMessages){
          for(const key of ['conversations','messages'] as const){
            const previous=old?.[key]??[],proposed=incoming.directMessages[key];
            incoming.directMessages[key]=[...previous.filter(row=>!proposed.some((r:any)=>r.id===row.id)),...proposed];
          }
        }else incoming.directMessages=structuredClone(old);
      }
      this.document = incoming;
      this.revision++;
      if (!this.document.session && !this.document.pendingRegistration)
        this.verified = undefined;
      }
    } else if (method !== "storage.read")
      throw new Error("Retired native business command: " + method);
    if (this.failRead && method === "storage.read")
      throw new Error("Injected read failure");
    const owner=this.verified??this.document.session?.userID,unavailable=new Set<string>();
    if(owner)for(const [id,row] of Object.entries(this.document.socialSafetyByAccount??{}))for(const b of row.blocks){if(id===owner)unavailable.add(b.userID);else if(b.userID===owner)unavailable.add(id);}
    const visible=structuredClone(this.document);
    for(const key of ['skySecretsByAccount','coinCreditsByAccount','purchaseIntentsByAccount'] as const)if(visible[key])visible[key]=Object.fromEntries(Object.entries(visible[key]).filter(([id])=>id===this.document.session?.userID)) as any;
    if(visible.socialSafetyByAccount)visible.socialSafetyByAccount=Object.fromEntries(Object.entries(visible.socialSafetyByAccount).filter(([id])=>id===owner));
    if(visible.roomChatByAccount)visible.roomChatByAccount=Object.fromEntries(Object.entries(visible.roomChatByAccount).filter(([id])=>id===owner));
    if(visible.directByAccount)visible.directByAccount=Object.fromEntries(Object.entries(visible.directByAccount).filter(([id])=>id===owner));
    if(visible.directMessages&&Array.isArray(visible.directMessages.conversations)&&Array.isArray(visible.directMessages.messages)){
      visible.directMessages.conversations=visible.directMessages.conversations.filter(c=>!!owner&&(c.leftUserID===owner||c.rightUserID===owner));
      const ids=new Set(visible.directMessages.conversations.map(c=>c.id));visible.directMessages.messages=visible.directMessages.messages.filter(m=>ids.has(m.conversationID));
    }
    const result: Envelope = {
      exists: this.revision > 0,
      document: visible,
      unavailableUserIDs:[...unavailable].filter(id=>id!==owner).sort(),
      ownershipRemoval:this.removal?structuredClone(this.removal):undefined,
      revision: String(this.revision),
      scopeID:
        this.verified ??
        this.document.session?.userID ??
        this.document.pendingRegistration?.verifiedUserID ??
        null,
      environment: {
        languages: this.languages,
        timeZoneID: this.zone,
        now: this.time,
      },
    };
    return result;
  };
}
