const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  identifiers: {
    en: { type: String, required: true },
    am: { type: String, required: true }
  },
  category: {
    type: String,
    enum: ["vital", "identity", "property", "business", "judicial", "health", "security"],
    required: true
  },
  description: {
    en: { type: String },
    am: { type: String }
  },
  authorityLevel: [{
    type: String,
    enum: ["kebele", "woreda", "federal", "municipal"]
  }],
  baseRequirements: {
    required: [{
      item: {
        en: { type: String },
        am: { type: String }
      },
      description: {
        en: { type: String },
        am: { type: String }
      },
      verificationStandard: {
        en: { type: String },
        am: { type: String }
      }
    }],
    optional: [{
      item: {
        en: { type: String },
        am: { type: String }
      },
      description: {
        en: { type: String },
        am: { type: String }
      },
      condition: {
        en: { type: String },
        am: { type: String }
      }
    }]
  },
  estimatedProcessingTime: { type: String },
  applicableTo: [{ type: String }],
  keywords: [{ type: String }]
}, {
  timestamps: true
});

const Service = mongoose.model('Service', serviceSchema);

module.exports = Service;
