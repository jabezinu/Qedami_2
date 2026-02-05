const mongoose = require('mongoose');

const officeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: {
    type: String,
    enum: ["Kebele", "Woreda", "Municipal", "Federal", "Court", "Police", "Health", "Security"],
    required: true
  },
  jurisdiction: { type: String },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      required: true,
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    }
  },
  address: {
    region: String,
    subcity: String,
    woreda: String,
    kebeleNumber: String,
    streetName: String,
    buildingName: String,
    landmark: String,
    directions: { 
      en: { type: String },
      am: { type: String }
    }
  },
  contact: {
    phone: String,
    email: String,
    website: String
  },
  operatingHours: {
    monday: { open: String, close: String, isOpen: { type: Boolean, default: true } },
    tuesday: { open: String, close: String, isOpen: { type: Boolean, default: true } },
    wednesday: { open: String, close: String, isOpen: { type: Boolean, default: true } },
    thursday: { open: String, close: String, isOpen: { type: Boolean, default: true } },
    friday: { open: String, close: String, isOpen: { type: Boolean, default: true }, note: String },
    saturday: { isOpen: { type: Boolean, default: false }, open: String, close: String },
    sunday: { isOpen: { type: Boolean, default: false } }
  },
  offerings: [{
    serviceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Service' },
    isAvailable: { type: Boolean, default: true },
    temporaryNote: String,
    additionalRequirements: [{
      item: {
        en: { type: String },
        am: { type: String }
      },
      description: {
        en: { type: String },
        am: { type: String }
      }
    }],
    waivedRequirements: [{ type: String }],
    operationalNotes: { 
      en: { type: String },
      am: { type: String }
    },
    typicalWaitTime: String,
    bestTimeToVisit: String,
    fees: {
      amount: Number,
      currency: String,
      note: String
    },
    updatedAt: { type: Date, default: Date.now }
  }],
  isActive: { type: Boolean, default: true },
  lastVerifiedAt: { type: Date }
}, {
  timestamps: true
});

// Indexes
officeSchema.index({ location: "2dsphere" });
officeSchema.index({ "offerings.serviceId": 1 });

const Office = mongoose.model('Office', officeSchema);

module.exports = Office;
