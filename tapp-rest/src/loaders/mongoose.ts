import mongoose, {ConnectOptions} from 'mongoose';
import {Config} from '@config';

const connect = async () => {
  await mongoose.connect(Config.DB_URL, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  } as ConnectOptions);

  mongoose.connection.on('error', (err) => {
    console.error('MongoDB connection error: ', err);
  });

  mongoose.connection.on('connected', () => {
    console.log('MongoDB connected');
  });

  mongoose.connection.on('disconnected', () => {
    console.log('MongoDB disconnected');
  });

  process.on('SIGINT', async () => {
    await mongoose.connection.close();
  });
};

export default connect;
