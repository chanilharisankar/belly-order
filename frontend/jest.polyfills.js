// Polyfills for MSW v2 + jsdom
// IMPORTANT: TextDecoder/TextEncoder must be on globalThis BEFORE undici loads
const { TextDecoder, TextEncoder } = require("node:util");
const { ReadableStream, TransformStream } = require("node:stream/web");
const { Blob, File } = require("node:buffer");

// Assign text globals first — undici checks these at import time
globalThis.TextDecoder = TextDecoder;
globalThis.TextEncoder = TextEncoder;
globalThis.ReadableStream = ReadableStream;

const { fetch, Headers, FormData, Request, Response } = require("undici");

Object.defineProperties(globalThis, {
  fetch: { value: fetch, writable: true },
  Blob: { value: Blob },
  File: { value: File },
  Headers: { value: Headers, writable: true },
  FormData: { value: FormData, writable: true },
  Request: { value: Request, writable: true },
  Response: { value: Response, writable: true },
  TransformStream: { value: TransformStream },
});
