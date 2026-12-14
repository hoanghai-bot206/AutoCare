
const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Tên dịch vụ không được để trống"],
            trim: true
        },

        description: {
            type: String,
            required: [true, "Mô tả dịch vụ không được để trống"]
        },

        price: {
            type: Number,
            required: [true, "Giá dịch vụ không được để trống"],
            min: [0, "Giá không được âm"]
        },

        duration: {
            type: Number,
            required: true,
            min: 1
        },

        category: {
            type: String,
            required: true,
            enum: [
                "wash",
                "interior",
                "polishing",
                "ceramic",
                "maintenance"
            ]
        },

        image: {
            type: String,
            default: ""
        },

        status: {
            type: String,
            enum: ["active", "inactive"],
            default: "active"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Service", serviceSchema);
