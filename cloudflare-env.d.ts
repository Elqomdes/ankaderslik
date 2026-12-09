declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    ANKA_ADMIN_CREDENTIAL?: string;
    BUCKET?: R2Bucket;
  }
}
