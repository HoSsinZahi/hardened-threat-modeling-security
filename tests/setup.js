const { resetDatabase } = require('../src/storage/database');

beforeEach(() => {
  resetDatabase();
});
