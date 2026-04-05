const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI;
    // Check if it's the placeholder Atlas string
    if (!uri || uri.includes("<db_password>")) {
      throw new Error("Invalid or missing MONGO_URI in .env");
    }
    
    const conn = await mongoose.connect(uri, {
      connectTimeoutMS: 5000,
      serverSelectionTimeoutMS: 5000,
    });
    console.log("connected to mongo successfully");
  } catch (error) {
    console.warn(`could not connect to atlas: ${error.message}`);
    console.log("trying to start memory mongodb instead...");
    
    try {
      const mongod = await MongoMemoryServer.create();
      const mongoUri = mongod.getUri();
      await mongoose.connect(mongoUri);
      console.log(`memory db is running here: ${mongoUri}`);
      return true; // flagged that we are using memory-server
    } catch (memError) {
      console.error(`In-Memory DB Error: ${memError.message}`);
      process.exit(1);
    }
  }
  return false;
};

module.exports = connectDB;