'use strict';

const bundled = require('./dist/server.cjs');
module.exports = bundled.default || bundled;
