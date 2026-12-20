const Lead = require("../models/Lead");
const { validateLead } = require("../utils/validateLead");

const createLead = async (req, res, next) => {
  try {
    const { website } = req.body || {};

    // Honeypot protection
    if (typeof website === "string" && website.trim() !== "") {
      return res.status(201).json({
        success: true,
        message: "Your enquiry has been received successfully.",
      });
    }

    // Server-side validation
    const errors = validateLead(req.body);

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Validation failed.",
        errors,
      });
    }

    const {
      name,
      email,
      phone,
      company,
      budget,
      message,
    } = req.body;

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPhone = phone.trim();

    // Find duplicate enquiries within 24 hours
    const twentyFourHoursAgo = new Date(
      Date.now() - 24 * 60 * 60 * 1000
    );

    const existingLead = await Lead.findOne({
      createdAt: { $gte: twentyFourHoursAgo },
      $or: [
        { email: normalizedEmail },
        { phone: normalizedPhone },
      ],
    });

    const leadData = {
      name: name.trim(),
      email: normalizedEmail,
      phone: normalizedPhone,
      company: company.trim(),
      budget,
      message: message.trim(),
    };

    // Update existing lead
    if (existingLead) {
      const updatedLead = await Lead.findByIdAndUpdate(
        existingLead._id,
        { $set: leadData },
        { new: true, runValidators: true }
      );

      return res.status(200).json({
        success: true,
        message: "Your existing enquiry has been updated successfully.",
        data: {
          leadId: updatedLead._id,
          status: updatedLead.status,
        },
      });
    }

    // Create new lead
    const newLead = await Lead.create({
      ...leadData,
      status: "new",
      statusHistory: [
        {
          status: "new",
          changedAt: new Date(),
        },
      ],
    });

    return res.status(201).json({
      success: true,
      message: "Your enquiry has been submitted successfully.",
      data: {
        leadId: newLead._id,
        status: newLead.status,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { createLead };
