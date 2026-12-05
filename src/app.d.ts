// See https://kit.svelte.dev/docs/types#app
// for information about these interfaces
declare global {
  namespace App {
    // interface Error {}
    // interface Locals {}
    // interface PageData {}
    interface Platform {
      env: {
        S3_ENDPOINT?: string;
        S3_REGION?: string;
        S3_BUCKET?: string;
        S3_ACCESS_KEY_ID?: string;
        S3_SECRET_ACCESS_KEY?: string;
      };
    }
  }
}

export {};
