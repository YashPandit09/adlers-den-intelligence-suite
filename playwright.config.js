import { defineConfig } from "@playwright/test";
const live = process.env.PAGES_URL;
export default defineConfig({
  testDir: "./browser",
  retries: 0,
  workers: 1,
  reporter: "list",
  use: { baseURL: live || "http://127.0.0.1:5191/", browserName: "chromium" },
  webServer: live
    ? undefined
    : {
        command:
          "node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 5191 --strictPort",
        url: "http://127.0.0.1:5191/",
        reuseExistingServer: false,
      },
});
