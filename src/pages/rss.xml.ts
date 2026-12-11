import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { getPosts, postPath } from '../lib/posts';
import { siteDescription, siteName } from '../lib/site';
import { parseThread, threadRssHtml } from '../lib/thread';

export const GET: APIRoute = async (context) => {
  if (!context.site) {
    throw new Error('Set site in astro.config.mjs before building the RSS feed.');
  }

  const posts = await getPosts();
  return rss({
    title: siteName,
    description: siteDescription,
    site: context.site,
    customData: '<language>en-us</language>',
    items: posts.map((post) => {
      const body = post.body ?? '';
      return {
        title: post.data.title,
        pubDate: post.data.date,
        description: post.data.summary,
        link: postPath(post.id),
        categories: post.data.tags,
        content: threadRssHtml(parseThread(body, post.id)),
      };
    }),
  });
};
