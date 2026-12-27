// jsdom has no encoding API, and react-router needs it as soon as it loads.
const util = require('node:util');

globalThis.TextEncoder = util.TextEncoder;
globalThis.TextDecoder = util.TextDecoder;
