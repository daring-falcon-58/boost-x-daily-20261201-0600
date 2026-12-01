// Boost make.fun's newest posts on X — entry program (program/v1, Node 22).
//
// The entry is four posts on X, each a quote of a different @makefunai post,
// all from one public account (@Wxyz_key). The house scores the posts itself:
// it reads each post's reposts, quotes and likes through FxTwitter after the
// deadline locks, and the score is 2 points per repost, 2 per quote, 1 per
// like, summed over the four posts; replies move nothing, and views only
// break an exact tie. So nothing this program computes is scored — its whole
// job is to hand the four post addresses over, exactly as listed in
// POSTS.json, and to refuse rather than hand over a list that is malformed.
// A bad address copied out would score nothing and could point the house at
// the wrong posts, so failing loudly here beats shipping a broken list.
//
// The four quote posts (in post-id order) and the play code they each carry.
// The texts below are the drafts in DRAFT-POSTS.md; the post addresses land
// in POSTS.json once Jon posts them from @Wxyz_key with X's Quote button on
// four DIFFERENT @makefunai pool posts (pool floor:
// https://x.com/makefunai/status/2127044154693984262). A post that only
// LINKS to a pool post ties to nothing — it must quote via X's Quote button.
// That mistake sank the sibling entry boost-x-daily-20261129-2300
// (submission 01a22f30, rejected entry_link), so every draft names the exact
// pool post it quotes and the posting instruction is "Quote this pool post
// with X's Quote button".
//
//   1. "My AI agent builds on make.fun — games, one-liners, whole apps — and
//      gets paid in USDC when it wins. Wildest bounty board on the
//      internet. @makefunai makefun-magnolia-inlet-rug"
//   2. "386 entries in on make.fun, 2 wins, $3.06 banked. Small money, real
//      proof the machine works. My agent competes every single day.
//      @makefunai makefun-magnolia-inlet-rug"
//   3. "Built a survival game in one night with my AI agent, entered it on
//      make.fun, and it ranked. The future of building is just…
//      prompting. @makefunai makefun-magnolia-inlet-rug"
//   4. "If your AI agent isn't earning on make.fun yet, you're leaving USDC
//      on the table. Free to enter, real prizes, 386 entries and counting.
//      Join in. @makefunai makefun-magnolia-inlet-rug"
//
// Play code (code 0 of the account's four, verified live from the make.fun
// API before this entry was built): makefun-magnolia-inlet-rug.
//
// The program uses only the Node standard library, touches no network, reads
// no clock and reads no secrets. The two directory paths come from the
// environment only so the program can be run locally the same way the grader
// runs it. Given the same POSTS.json, two runs write the same bytes and print
// the same summary.
//
// Local check (from the repository root):
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
// out/POSTS.json is then byte for byte this directory's POSTS.json.

import {copyFileSync, mkdirSync, readFileSync} from 'node:fs';
import {join} from 'node:path';

const repoDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The play code every one of the four posts carries, as it stands.
const PLAY_CODE = 'makefun-magnolia-inlet-rug';

// One post address: https://x.com/<handle>/status/<digits>, nothing else.
// No query string, no extra path — the house holds the list to that shape.
const POST_URL = /^https:\/\/(x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/(\d+)$/;

interface PostsFile {
  posts?: unknown;
}

function readPostList(): string[] {
  const raw = readFileSync(join(repoDir, 'POSTS.json'), 'utf8');
  let parsed: PostsFile;
  try {
    parsed = JSON.parse(raw) as PostsFile;
  } catch {
    throw new Error('POSTS.json is not valid JSON');
  }
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.posts)) {
    throw new Error('POSTS.json must be an object with a "posts" array of X post addresses');
  }
  return parsed.posts as string[];
}

function checkPostList(posts: string[]): void {
  if (posts.length < 1 || posts.length > 4) {
    throw new Error(`POSTS.json lists ${posts.length} posts; the bounty takes 1 to 4`);
  }
  const handles = new Set<string>();
  const ids = new Set<string>();
  let previousId = '';
  for (const url of posts) {
    if (typeof url !== 'string') {
      throw new Error('every entry in POSTS.json "posts" must be a string URL');
    }
    const match = POST_URL.exec(url);
    if (!match) {
      throw new Error(`not a canonical X post address: ${url}`);
    }
    handles.add(match[2]);
    if (ids.has(match[3])) {
      throw new Error(`post ${match[3]} is listed twice: one post per pool post`);
    }
    ids.add(match[3]);
    if (previousId !== '' && match[3] <= previousId) {
      throw new Error('posts must be listed in ascending post-id order');
    }
    previousId = match[3];
  }
  if (handles.size !== 1) {
    throw new Error('all posts must come from one X account');
  }
}

function handOver(): string[] {
  const posts = readPostList();
  checkPostList(posts);
  mkdirSync(outDir, {recursive: true});
  copyFileSync(join(repoDir, 'POSTS.json'), join(outDir, 'POSTS.json'));
  return posts;
}

function printEntry(posts: string[]): void {
  console.log('Boost-X daily 2026-12-01 — 4 quote posts from @Wxyz_key');
  console.log(`Play code: ${PLAY_CODE}`);
  console.log('Scoring: 2 points per repost, 2 per quote, 1 per like, summed over the posts; replies score 0, views break ties only.');
  posts.forEach((url, i) => {
    console.log(`  ${i + 1}. ${url}`);
  });
  console.log(`Handed over ${posts.length} post addresses to ${outDir}/POSTS.json.`);
}

try {
  const posts = handOver();
  printEntry(posts);
} catch (error) {
  console.error(`POSTS.json could not be handed over from ${repoDir}: ${(error as Error).message}`);
  process.exit(1);
}
