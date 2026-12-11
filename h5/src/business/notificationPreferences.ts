import type {RawAccount} from './models';
import {requireRule} from './rules';

export const notificationKeys=['push','messages','repliesMentions','roomUpdates','productUpdates'] as const;
export type NotificationKey=typeof notificationKeys[number];
export type NotificationFlags=Record<NotificationKey,boolean>;
export type NotificationPreferences=NotificationFlags & {version:1};
export const defaultNotificationFlags=():NotificationFlags=>({push:true,messages:true,repliesMentions:true,roomUpdates:true,productUpdates:true});

/** Saved wishes only. No OS permission, delivery subscription or unread state. */
export function notificationPreferences(account:Pick<RawAccount,'notificationPreferences'>):NotificationFlags {
 const raw=account.notificationPreferences;
 if(raw===undefined)return defaultNotificationFlags();
 requireRule(raw && typeof raw==='object' && !Array.isArray(raw) && raw.version===1 &&
  Object.keys(raw).sort().join(',')===[...notificationKeys,'version'].sort().join(',') &&
  notificationKeys.every(key=>typeof raw[key]==='boolean'),'notifications.loadFailed');
 return Object.fromEntries(notificationKeys.map(key=>[key,raw[key]])) as NotificationFlags;
}
/** Desired-state command: repeat the same setting without toggling or rewriting.
 * Master-off preserves every category and prevents new category changes. */
export function setNotificationPreference(account:RawAccount,params:unknown){
 const p=params as Record<string,unknown>;
 requireRule(p && typeof p==='object' && !Array.isArray(p) && Object.keys(p).sort().join(',')==='key,value' &&
  notificationKeys.includes(p.key as NotificationKey) && typeof p.value==='boolean','notifications.invalid');
 const key=p.key as NotificationKey,current=notificationPreferences(account);
 if(current[key]===p.value)return;
 requireRule(key==='push'||current.push,'notifications.masterOff');
 account.notificationPreferences={version:1,...current,[key]:p.value};
}
