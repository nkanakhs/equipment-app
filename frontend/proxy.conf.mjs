const target = "http://app:8000";

export default {
  "/api/app/**": {
    target,
    rewrite: path => path.replace(/^\/api\/app(?=\/)/, ""),
  },
  "/api/**": { target },
  "/uploads/**": { target },
  "/exports/**": { target },
  "/settings/backup": { target },
  "/healthz": { target },
};
