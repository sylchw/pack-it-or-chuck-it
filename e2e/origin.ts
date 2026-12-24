/** Dev server address for browser tests; set PW_PORT when 5173 is taken. */
export const PORT = Number(process.env.PW_PORT ?? 5173);
export const HOST = `127.0.0.1:${PORT}`;
export const ORIGIN = `http://${HOST}`;
export const ORIGIN_RE = ORIGIN.replace(/[.:/]/g, "\\$&");
