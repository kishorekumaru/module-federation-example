const { existsSync } = require("node:fs");
const { join } = require("node:path");
const envFile = join(__dirname, ".env");
if (existsSync(envFile)) process.loadEnvFile(envFile);

// Only a standalone HTML page installs the agent. Federated imports skip this.
const snippetPath = require("node:path").join(__dirname, "newrelic.html");
const fs = require("node:fs");
const browserAgent = fs.existsSync(snippetPath)
  ? fs.readFileSync(snippetPath, "utf8")
  : "";

const Html = require("html-webpack-plugin");
const { ModuleFederationPlugin } = require("webpack").container;
module.exports = {
  entry: "./src/index.js",
  output: {
    crossOriginLoading: "anonymous",
    publicPath: "auto",
    uniqueName: "notes",
    clean: true,
  },
  resolve: { extensions: [".js", ".jsx"] },
  module: {
    rules: [
      {
        test: /\.jsx$/,
        loader: "esbuild-loader",
        options: { loader: "jsx", jsx: "automatic" },
      },
      { test: /\.css$/, use: ["style-loader", "css-loader"] },
    ],
  },
  devServer: {
    port: 3002,
    host: "localhost",
    hot: false,
    liveReload: false,
    allowedHosts: "auto",
    headers: {
      "Access-Control-Allow-Origin":
        process.env.SHELL_URL || "http://localhost:3000",
    },
  },
  plugins: [
    new Html({
      minify: false,
      title: "notes",
      templateContent:
        '<!doctype html><html lang="en"><meta charset="utf-8">' + browserAgent + '<meta name="application-name" content="Orbit"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Orbit · ' +
        "notes" +
        '</title><body style="margin:0"><div id="root"></div></body></html>',
    }),
    new ModuleFederationPlugin({
      name: "notes",
      filename: "remoteEntry.js",
      exposes: { "./App": "./src/App.jsx" },
      shared: {
        react: { singleton: true, requiredVersion: "^19.0.0" },
        "react-dom": { singleton: true, requiredVersion: "^19.0.0" },
      },
    }),
  ],
};
