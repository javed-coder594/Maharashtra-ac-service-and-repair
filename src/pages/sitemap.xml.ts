const site = "https://maharashtraacservice.com";
export const prerender = true;

const corePaths = [
  "/",
  "/about/",
  "/services/",
  "/contact/",
  "/blog/",
  "/service-areas/",
  "/service-areas/pune/",
  "/service-areas/mumbai/"
];

const posts = Object.values(import.meta.glob("../content/blog/*.md", {
  eager: true,
  import: "frontmatter"
})) as Array<{ slug?: string; date?: string }>;

export async function GET() {
  const coreEntries = corePaths.map((path) => ({ path }));
  const blogEntries = posts
    .filter((post): post is { slug: string; date?: string } => Boolean(post.slug))
    .map((post) => ({
      path: `/blog/${post.slug}/`,
      lastmod: post.date
    }));

  const entries = [...coreEntries, ...blogEntries]
    .filter((entry, index, all) => all.findIndex((item) => item.path === entry.path) === index)
    .map(({ path, lastmod }) => {
      const lastmodTag = lastmod ? `<lastmod>${lastmod}</lastmod>` : "";
      return `  <url><loc>${site}${path}</loc>${lastmodTag}</url>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" }
  });
}
