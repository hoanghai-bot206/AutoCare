
const mongoose = require("mongoose");

const vehicleSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    brand: {
      type: String,
      required: [true, "Vui lòng nhập hãng xe"],
      trim: true,
    },

    model: {
      type: String,
      required: [true, "Vui lòng nhập tên xe"],
      trim: true,
    },

    licensePlate: {
      type: String,
      required: [true, "Vui lòng nhập biển số xe"],
      trim: true,
      uppercase: true,
    },

    color: {
      type: String,
      default: "",
    },

    year: {
      type: Number,
      min: 1900,
      max: new Date().getFullYear() + 1,
    },
  },
  {
    timestamps: true,
  }
);

// Không cho trùng biển số
vehicleSchema.index({ licensePlate: 1 }, { unique: true });

module.exports = mongoose.model("Vehicle", vehicleSchema);
