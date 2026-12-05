// robots.txt, built from the site's own address so the sitemap link follows the domain.
import type { APIRoute } from "astro";
import { withBase } from "../shared/url";

export const GET: APIRoute = ({ site }) => {
  const sitemap = new URL(withBase("/sitemap-index.xml"), site);
  // The old GitHub Pages address only redirects to the domain; the guide itself is reached from a form.
  const body = ["User-agent: *", "Allow: /", `Disallow: ${withBase("/meowpany-web/")}`, "", `Sitemap: ${sitemap}`, ""].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
