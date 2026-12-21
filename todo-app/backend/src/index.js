const { createApp } = require('./app');

const PORT = Number(process.env.PORT) || 5000;
const { app } = createApp();

app.listen(PORT, () => {
  console.log(`To-Do API server running on http://localhost:${PORT}`);
});
