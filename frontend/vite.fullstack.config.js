import { defineConfig } from "vite";
import base from "./vite.config";
export default defineConfig({
  ...base,
  test: {
    ...base.test,
    include: ["integration/**/*.test.jsx"],
    environmentOptions: { jsdom: { url: "http://localhost:3000/" } },
    testTimeout: 60000,
  },
});
