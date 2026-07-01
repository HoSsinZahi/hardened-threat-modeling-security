const createApp = require('./app');

const app = createApp();
const port = process.env.PORT || 3000;

if (require.main === module) {
  app.listen(port, () => {
    process.stdout.write(`Server listening on ${port}\n`);
  });
}

module.exports = app;
