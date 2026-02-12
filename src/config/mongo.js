import mongoose from 'mongoose';
import config from './index.js';

const CONNECTION_URL = 'mongodb://127.0.0.1:27017/test';
// CONNECT WITHOUT OPTIONS

mongoose
  .connect(CONNECTION_URL)
  .then(() => console.log('Mongo has connected successfully'))
  .catch((err) => console.error(err));

mongoose.connection.on('reconnected', () => {
  console.log('Mongo has reconnected');
});

mongoose.connection.on('error', (error) => {
  console.log('Mongo connection error', error);
  mongoose.disconnect();
});

mongoose.connection.on('disconnected', () => {
  console.log('Mongo connection is disconnected');
});
