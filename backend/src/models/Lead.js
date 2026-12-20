const mongoose = require("mongoose");

const leadSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

    company: {
      type: String,
      required: true,
      trim: true,
    },

    budget: {
      type: String,
      required: true,
      enum: [
        "Below ₹25,000",
        "₹25,000 - ₹1,00,000",
        "₹1,00,000 - ₹5,00,000",
        "₹5,00,000 - ₹10,00,000",
        "Above ₹10,00,000",
      ],
    },

    message: {
      type: String,
      required: true,
      trim: true,
    },

    status: {
      type: String,
      enum: ["new", "contacted", "qualified", "lost"],
      default: "new",
    },

    statusHistory: [
      {
        status: {
          type: String,
          enum: ["new", "contacted", "qualified", "lost"],
          required: true,
        },

        changedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

leadSchema.index({ createdAt: -1 });

module.exports = mongoose.model("Lead", leadSchema);
