declare namespace NodeJS {
  interface ProcessEnv {
    /** JSON Server / API origin (no trailing slash). Exposed to the browser. */
    readonly NEXT_PUBLIC_API_URL?: string;
  }
}
