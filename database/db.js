const mongoose = require("mongoose");

const connectToDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Conenction to MongoDB is successful");
  } catch (err) {
    console.log("Connection to MongoDB has been failed", err);
    process.exit(1);
  }
}

module.exports = connectToDB;
