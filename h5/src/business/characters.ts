/** Stable local asset identities. Display translations never select a portrait. */
export const characterAvatars:Record<string,string>={moon_dreamer:'AvatarMoon',rain:'AvatarRain',sunny:'AvatarSunny',cloud_friend:'AvatarCloud',aurora_muse:'SkyAuroraArt',eclipse_prince:'SkyEclipseArt',frost_empress:'SkyFrostArt'};
export const characterArtwork:Record<string,string>={moon_dreamer:'SkyMoonArt',rain:'SkyRainArt',sunny:'SkySunnyArt',cloud_friend:'SkyCloudArt',aurora_muse:'SkyAuroraArt',eclipse_prince:'SkyEclipseArt',frost_empress:'SkyFrostArt'};
export const avatarAsset=(id:string)=>characterAvatars[id]??'AvatarCloud';
export const characterBodyAsset=(id:string)=>({moon_dreamer:'StarterMoon',cloud_friend:'StarterCloud',rain:'StarterRain',sunny:'StarterSunny'} as Record<string,string>)[id]??avatarAsset(id);
export const canUseCharacter=(account:{starterCharacterIDs:string[];collectedCharacters:Record<string,number>},id:string)=>['moon_dreamer','rain','sunny','cloud_friend'].includes(id)&&account.starterCharacterIDs.includes(id)||['cloud_friend','moon_dreamer','frost_empress','aurora_muse','eclipse_prince'].includes(id)&&(account.collectedCharacters[id]??0)>0;
