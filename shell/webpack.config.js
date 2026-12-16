const { existsSync } = require("node:fs");
const { join } = require("node:path");
const envFile = join(__dirname, ".env");
if (existsSync(envFile)) process.loadEnvFile(envFile);

const common = require("./webpack.common");

// Webpack evaluates this promise in the browser after config.js has loaded.
function remote(name, key) {
  return `promise new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = window.APP_CONFIG["${key}"].replace(/[/]+$/, "") + "/remoteEntry.js";
    script.crossOrigin = "anonymous";
    script.onload = () => window["${name}"]
      ? resolve(window["${name}"])
      : reject(new Error("Missing ${name} container"));
    script.onerror = () => reject(new Error("Cannot load " + script.src));
    document.head.appendChild(script);
  })`;
}

module.exports = common(3000, {
  name: "shell",
  filename: "remoteEntry.js",
  exposes: { "./Logger": "./src/services/Logger.js" },
  remotes: {
    chat: remote("chat", "CHAT_URL"),
    notes: remote("notes", "NOTES_URL"),
  },
});
