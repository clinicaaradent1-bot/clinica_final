const crypto = require('crypto');

exports.sha256 = (token) =>
  crypto.createHash('sha256').update(token, 'utf8').digest('hex');
