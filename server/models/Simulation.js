import mongoose from 'mongoose';

const simulationSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    index: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true,
  },
  senderName: { type: String, required: true },
  senderIP: { type: String, required: true },
  senderMAC: { type: String, required: true },
  receiverName: { type: String, required: true },
  receiverIP: { type: String, required: true },
  receiverMAC: { type: String, required: true },
  data: { type: String, required: true },
  deviceCount: { type: Number, required: true },
  devices: [
    {
      name: String,
      ip: String,
      mac: String,
    },
  ],
  result: {
    type: String,
    enum: ['success', 'failed'],
    default: 'success',
  },
  stepCount: { type: Number, default: 0 },
  duration: { type: Number, default: 0 }, // milliseconds
});

const Simulation = mongoose.model('Simulation', simulationSchema);

export default Simulation;
