import catalog from '../data/feed-demo-catalog.json' with { type: 'json' };
import legacy from '../data/demo.json' with { type: 'json' };
import type { Document, RawPost } from './models';
import type { Post } from '../services/state';

export type FeedSurface = 'home' | 'plaza';
const posts = catalog.posts as RawPost[];

export function appendFeedDemos(document: Document) {
  const community = document.community;
  if (!community) return;
  const accounts = new Set(document.accounts.map(account => account.id));
  const authors = new Map(community.authors.map(author => [author.id, author]));
  const knownPosts = new Set(community.posts.map(post => post.id));
  const eligibleAuthors = new Set(authors.keys());

  // 只替换旧安装中的原始预设昵称。ID、历史作者归属、手动编辑的名字均保留。
  for (const preset of legacy.community.authors) {
    const previous = catalog.previousAuthorNames[preset.id as keyof typeof catalog.previousAuthorNames];
    const stored = authors.get(preset.id);
    if (stored && !accounts.has(preset.id) && stored.name?.en === previous.en && stored.name.th === previous.th) {
      stored.name = {...preset.name};
    }
  }
  if (!catalog.legacyPostIDs.every(id => knownPosts.has(id))) return;
  if (!legacy.community.authors.every(author => authors.has(author.id) && !accounts.has(author.id))) return;

  if (!community.feedAuthorsInstalled) {
    for (const preset of catalog.additionalAuthors) {
      if (accounts.has(preset.id) || authors.has(preset.id)) continue;
      const author = structuredClone(preset);
      community.authors.push(author);
      authors.set(author.id, author);
    }
    community.feedAuthorsInstalled = true;
  }
  // 旧库中偶然重号的身份不能被当成新样例作者。
  for (const preset of catalog.additionalAuthors) {
    const saved = authors.get(preset.id);
    if (saved?.name?.en === preset.name.en && saved.characterID === preset.characterID && saved.avatarAsset === preset.avatarAsset) {
      eligibleAuthors.add(preset.id);
    } else {
      eligibleAuthors.delete(preset.id);
    }
  }
  for (const post of posts) {
    if (knownPosts.has(post.id) || accounts.has(post.authorID) || !eligibleAuthors.has(post.authorID)) continue;
    community.posts.push(structuredClone(post));
    knownPosts.add(post.id);
  }
}

/** 旧安装保留已下架样例的原始记录和互动，只在读取时排除原包的两条照片。 */
export function isRetiredPhoto(post: RawPost, document: Document) {
  const retired = catalog.retiredPhotos.find(item => item.id === post.id && item.authorID === post.authorID);
  if (!retired || post.photoAssets.length !== 1 || post.photoAssets[0] !== retired.asset) return false;
  return !post.photoMediaIDs?.length && !document.accounts.some(account => account.id === post.authorID);
}

/** 推荐归属只用于显示，业务仍使用同一份帖子及稳定ID。真实账号优先于演示身份。 */
export function feedDemoPresentation(post: RawPost, document: Document) {
  if (document.accounts.some(account => account.id === post.authorID)) return { demoSurface: undefined };
  const demo = posts.find(item => item.id === post.id && item.authorID === post.authorID);
  if (!demo) {
    const original = legacy.community.posts.find(item => item.id === post.id && item.authorID === post.authorID);
    if (original?.photoAssets.length) return { demoSurface: 'profile' as const };
    const enriched = document.community?.posts.some(saved => posts.some(item => item.id === saved.id && item.authorID === saved.authorID));
    // 旧演示帖留在Circle继续访问，其已有回复和投票无需搬迁或复制。
    let demoSurface: FeedSurface | undefined;
    if (original && enriched) demoSurface = 'plaza';
    return { demoSurface };
  }
  const surface = catalog.surfaceByPostID[demo.id as keyof typeof catalog.surfaceByPostID] as Post['demoSurface'];
  return { demoSurface: surface, ...(post.voice ? { body: demo.body } : {}) };
}

/** 先交错作者再分页。同一人的帖子保留时间顺序，每条只出现一次。 */
export function interleaveAuthors(posts: Post[], recentAuthors: string[] = []): Post[] {
  const waiting = new Map<string, {authorID: string; posts: Post[]; index: number}>();
  for (const post of posts) {
    let group = waiting.get(post.authorID);
    if (!group) {
      group = {authorID: post.authorID, posts: [], index: 0};
      waiting.set(post.authorID, group);
    }
    group.posts.push(post);
  }
  if (waiting.size < 2) return posts;

  // 首屏已展示的作者排到本轮队尾，后续卡片继续轮换。
  for (const authorID of recentAuthors) {
    const group = waiting.get(authorID);
    if (!group) continue;
    waiting.delete(authorID);
    waiting.set(authorID, group);
  }
  const byVolume = [...waiting.values()].sort((a, b) => b.posts.length - a.posts.length);
  const largest = byVolume[0]!;
  const gaps = posts.length - largest.posts.length + 1;
  const result: Post[] = [];
  if (largest.posts.length > gaps) {
    // 某人发帖过多时，均匀分到其余帖子的间隙，避免在末尾连续堆积。
    const others = posts.filter(post => post.authorID !== largest.authorID);
    const preceding = Number(recentAuthors.at(-1) === largest.authorID);
    for (let gap = 0; gap < gaps; gap++) {
      const end = Math.ceil((gap + 1) * (largest.posts.length + preceding) / gaps) - preceding;
      while (largest.index < end) result.push(largest.posts[largest.index++]!);
      if (gap < others.length) result.push(others[gap]!);
    }
    return result;
  }

  while (waiting.size) {
    let group = waiting.values().next().value!;
    const slots = posts.length - result.length;
    // 通常轮流展示不同作者。仅在剩余一半以上属于一人时提前排他，避免末尾连排。
    for (const candidate of byVolume) {
      if (candidate.posts.length * 2 <= slots) break;
      if ((candidate.posts.length - candidate.index) * 2 > slots) {
        group = candidate;
        break;
      }
    }
    result.push(group.posts[group.index++]!);
    waiting.delete(group.authorID);
    if (group.index < group.posts.length) waiting.set(group.authorID, group);
  }
  return result;
}

export function feedPosts(posts: Post[], surface: FeedSurface, filter: 'forYou' | 'following' = 'forYou'): Post[] {
  const visible = posts.filter(post => {
    if (surface === 'home' && (post.photoAssets.length || post.photoMediaIDs?.length)) return false;
    if (filter === 'following') return post.following;
    return !post.demoSurface || post.demoSurface === surface;
  });
  if (surface !== 'plaza' || filter !== 'forYou') return interleaveAuthors(visible);

  // 在整份可见推荐中安排两条图文，分页和刷新共用这个顺序。
  const placements = new Map<number, Post>();
  for (const { position, postID } of catalog.circlePhotoPlacements) {
    const photo = visible.find(post =>
      post.id === postID && post.demoSurface === 'plaza' && post.photoAssets.length > 0
    );
    if (photo) placements.set(Math.min(position, visible.length), photo);
  }
  if (!placements.size) return interleaveAuthors(visible);

  const photos = new Set(placements.values());
  const remaining = visible.filter(post => !photos.has(post));
  const usedAuthors = new Set([...photos].map(post => post.authorID));
  const prefix: Post[] = [];
  const lastPosition = Math.max(...placements.keys());
  for (let position = 1; position <= lastPosition; position++) {
    let post = placements.get(position);
    if (!post) {
      let index = remaining.findIndex(candidate => !usedAuthors.has(candidate.authorID));
      if (index < 0) index = remaining.findIndex(candidate => candidate.authorID !== prefix.at(-1)?.authorID);
      post = remaining.splice(Math.max(0, index), 1)[0]!;
    }
    prefix.push(post);
    usedAuthors.add(post.authorID);
  }
  return prefix.concat(interleaveAuthors(remaining, prefix.map(post => post.authorID)));
}

