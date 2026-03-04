// jest.polyfills.js
// Polyfills for features not supported in the test environment (jsdom)

// Polyfill for the fetch API
require('whatwg-fetch');

// Polyfill for TextEncoder and TextDecoder
const { TextEncoder, TextDecoder } = require('util');
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder;
// Polyfill for WritableStream
const { WritableStream } = require('web-streams-polyfill/dist/ponyfill.js');
global.WritableStream = WritableStream;

global.BroadcastChannel = jest.fn(() => ({
  postMessage: jest.fn(),
  close: jest.fn(),
  onmessage: jest.fn(),
  onmessageerror: jest.fn(),
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  dispatchEvent: jest.fn(),
}));

// Other polyfills can be added here as needed
