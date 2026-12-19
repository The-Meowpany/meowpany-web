// Used by .github/workflows/new-post.yml: turns the "New post" issue (body in ISSUE_BODY) into the two
// Markdown files of the post. Writes `file=<name>` to GITHUB_OUTPUT, or `missing=<labels>` when the form
// is incomplete, so the workflow can open the pull request or ask for the missing fields.
import { appendFileSync, existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { postFromIssue } from "../src/ops/issue-form.ts";
import { draftPost } from "../src/ops/post.ts";

const output = (line: string) => (process.env.GITHUB_OUTPUT ? appendFileSync(process.env.GITHUB_OUTPUT, `${line}\n`) : console.log(line));

const result = postFromIssue(process.env.ISSUE_BODY ?? "", new Date().toISOString().slice(0, 10));
if ("missing" in result) {
  output(`missing=${result.missing.join(", ")}`);
  process.exit(0);
}
const post = draftPost(result.post);
const root = join(import.meta.dirname, "..", "src", "content", "news");
const name = existsSync(join(root, "en", `${post.file}.md`)) ? `${post.file}-${result.post.date}` : post.file;
writeFileSync(join(root, "es", `${name}.md`), post.es);
writeFileSync(join(root, "en", `${name}.md`), post.en);
output(`file=${name}`);
