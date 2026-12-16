// Only a standalone HTML page installs the agent. Federated imports skip this.
const snippetPath = require("node:path").join(__dirname, "newrelic.html");
const fs = require("node:fs");
const browserAgent = fs.existsSync(snippetPath)
  ? fs.readFileSync(snippetPath, "utf8")
  : "";

const Html = require("html-webpack-plugin");
const { ModuleFederationPlugin } = require("webpack").container;
module.exports = (port, federation) => ({
  entry: "./src/index.js",
  output: {
    crossOriginLoading: "anonymous",
    publicPath: "auto",
    uniqueName: federation.name,
    clean: true,
  },
  resolve: { extensions: [".js", ".jsx"] },
  module: {
    rules: [
      { test: /svg$/, type: "asset/resource" },
      {
        test: /\.jsx$/,
        loader: "esbuild-loader",
        options: { loader: "jsx", jsx: "automatic" },
      },
      { test: /\.css$/, use: ["style-loader", "css-loader"] },
    ],
  },
  devServer: {
    port,
    host: "localhost",
    hot: false,
    liveReload: false,
    allowedHosts: "auto",
  },
  plugins: [
    new Html({
      filename: "config.js",
      inject: false,
      minify: false,
      templateContent:
        "window.APP_CONFIG = " +
        JSON.stringify({
          CHAT_URL: process.env.CHAT_URL || "http://localhost:3001",
          NOTES_URL: process.env.NOTES_URL || "http://localhost:3002",
        }) +
        ";",
    }),
    new Html({
      minify: false,
      chunks: ["main"],
      title: federation.name,
      templateContent:
        '<!doctype html><html lang="en"><meta charset="utf-8">' + browserAgent + '<meta name="application-name" content="Orbit"><meta name="viewport" content="width=device-width,initial-scale=1"><script src="/config.js"></script><title>Orbit · ' +
        federation.name +
        '</title><body style="margin:0"><div id="root"></div></body></html>',
    }),
    new ModuleFederationPlugin({
      ...federation,
      shared: {
        react: { singleton: true, requiredVersion: "^19.0.0" },
        "react-dom": { singleton: true, requiredVersion: "^19.0.0" },
      },
    }),
  ],
});
