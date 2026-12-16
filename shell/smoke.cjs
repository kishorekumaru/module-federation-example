const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
async function test() {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const p = await browser.newPage();
    p.setDefaultTimeout(8000);
    p.on("pageerror", console.error);
    await p.addInitScript(() => {
      window.events = [];
      window.newrelic = {
        log(message, options) {
          window.events.push({ message, ...options });
        },
      };
    });
    const components = [];
    p.on("request", (r) => {
      if (r.url().includes("/src_App_jsx"))
        components.push(new URL(r.url()).port);
    });
    await p.goto("http://localhost:3000");
    const header = await p.waitForSelector("header");
    assert.deepEqual(components, []);
    await p.locator(".tile.chat").click();
    await p.fill("input", "Test message");
    assert.deepEqual(components, ["3001"]);
    await p.click("button");
    await p.click('nav a[href="#home"]');
    await p.click(".tile.notes");
    await p.fill("textarea", "My note");
    assert.deepEqual(components, ["3001", "3002"]);
    await p.click("form button");
    await p.click('nav a[href="#chat"]');
    await p.getByText("Test message", { exact: true }).waitFor();
    await p.click('nav a[href="#notes"]');
    await p.getByText("My note").waitFor();
    assert(
      await header.evaluate(
        (node) => node === document.querySelector("header"),
      ),
    );
    await p.click("article button");
    assert.equal(await p.locator("article").count(), 0);
    const events = await p.evaluate(() => window.events);
    assert(events.some(e => e.customAttributes.microfrontend === "shell"));
    assert.deepEqual(
      events.filter(e => e.customAttributes.microfrontend !== "shell")
        .map(e => [e.customAttributes.microfrontend, e.message]),
      [["chat", "message.saved"], ["notes", "note.created"], ["notes", "note.deleted"]],
    );
    assert.doesNotMatch(JSON.stringify(events), /Test message|My note/);
    for (const [port, title] of [
      [3001, "Chat"],
      [3002, "Notes"],
    ]) {
      await p.goto("http://localhost:" + port);
      await p.getByRole("heading", { name: title }).waitFor();
    }
    // Verify the public federation contract independently of React props.
    await p.goto("http://localhost:3000/config.js");
    await p.addScriptTag({ url: "/remoteEntry.js" });
    const source = await p.evaluate(async () => {
      const factory = await window.shell.get("./Logger");
      const { Logger } = factory();
      new Logger("example").info("logger.test");
      return window.events.at(-1).customAttributes.microfrontend;
    });
    assert.equal(source, "example");
    console.log("Passed");
  } finally {
    await browser.close();
  }
}
test();
