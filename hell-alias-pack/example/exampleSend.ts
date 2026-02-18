// example/exampleSend.ts
// Tiny example showing how to wire the helper into a Puppeteer node.
import puppeteer from "puppeteer-extra";
import StealthPlugin from "puppeteer-extra-plugin-stealth";
import { typeAndSendWithHellAlias } from "../src/puppeteerHellMiddleware";

puppeteer.use(StealthPlugin());

async function main() {
  const browser = await puppeteer.launch({ headless: true, args: ["--no-sandbox","--disable-setuid-sandbox"] });
  const page = await browser.newPage();

  // TODO: log in if your site requires it
  await page.goto("https://stumblechat.com/room/hell", { waitUntil: "networkidle2" });

  // Whatever your bot wanted to say:
  const reply = "hey u_u, testing that we don't ping your alerts anymore. also: u_u u_u";

  // Send it, but scrub "u_u" ONLY in hell:
  const { textSent, room } = await typeAndSendWithHellAlias(page, reply, {
    // inputSelector: '#chatInput',      // set if your input is custom
    // sendSelector: '#sendButton',      // set if you click a button
    // pressEnter: true,
  });

  console.log(`[${room}] sent:`, textSent);
  await browser.close();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
