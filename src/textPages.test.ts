import { describe, expect, it } from "vitest";
import pkg from "../package.json";
import home from "./pages/HomePage.tsx?raw";
import privacy from "../privacy.html?raw";
import support from "../support.html?raw";
import viteConfig from "../vite.config.ts?raw";

// App Store Connect and the watch app hold the addresses /support and /privacy,
// so both have to stay put and say what Apple looks for.
const pages = { support, privacy };

/** What a reader sees: no tags or comments, and single spaces. */
const words = (html: string) =>
  html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ");

describe("the support and privacy pages", () => {
  it("are built, and served at their own addresses", () => {
    expect(viteConfig).toContain('"support.html"');
    expect(viteConfig).toContain('"privacy.html"');
    // `serve -s` answers every address without a dot with the home page.
    expect(pkg.scripts.start).toMatch(/^serve dist /);
    expect(pkg.scripts.start).not.toMatch(/ (-s|--single)\b/);
  });

  it("are linked from the home page and from each other", () => {
    for (const html of [home, privacy]) expect(html).toContain('"/support"');
    for (const html of [home, support]) expect(html).toContain('"/privacy"');
  });

  it.each(Object.entries(pages))(
    "%s gives a way to get in touch",
    (_, html) => {
      expect(html).toContain('href="mailto:hello@creekmasons.com"');
    },
  );

  it.each(Object.entries(pages))(
    "%s keeps a space between links and the words around them",
    (_, html) => {
      const main = html.slice(html.indexOf("<main"));
      expect(main).not.toMatch(/<\/a>[A-Za-z]|[A-Za-z,;:]<a[\s>]/);
    },
  );

  it("say in the policy who handles the data, how to delete it, and its date", () => {
    const policy = words(privacy);
    for (const said of [
      "Railway",
      "Clerk",
      "Delete my WavelengthWatch data",
      "Delete my whole account",
    ]) {
      expect(policy).toContain(said);
    }
    expect(policy).toMatch(/Last updated [A-Z][a-z]+ \d{1,2}, 20\d\d/);
  });

  it("say what a tip does, and what Apple tells me about it", () => {
    expect(words(support)).toContain("a tip doesn't unlock anything");
    expect(support).toContain('href="https://reportaproblem.apple.com"');
    expect(words(privacy)).toContain(
      "Apple doesn't give me your name or your card details.",
    );
  });

  it("agree on whether signing in is available yet", () => {
    const saysNotYet = (html: string) =>
      words(html).includes("Signing in isn't available yet.");
    expect(saysNotYet(support)).toBe(saysNotYet(privacy));
  });
});
