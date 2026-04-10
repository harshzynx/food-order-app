const { Server } = require('socket.io');

let ioInstance = null;

exports.initSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: 'http://localhost:5173',
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    console.log('Socket connected:', socket.id);

    socket.on('joinOrder', (orderId) => {
      if (!orderId) return;
      socket.join(orderId.toString());
      console.log(`Socket ${socket.id} joined order room ${orderId}`);
    });

    socket.on('leaveOrder', (orderId) => {
      if (!orderId) return;
      socket.leave(orderId.toString());
      console.log(`Socket ${socket.id} left order room ${orderId}`);
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected:', socket.id);
    });
  });

  ioInstance = io;
  return io;
};

exports.getIO = () => ioInstance;

exports.emitOrderEvent = (orderId, event, payload) => {
  if (!ioInstance) return;
  ioInstance.to(orderId.toString()).emit(event, payload);
};
