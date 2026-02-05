const mongoose = require('mongoose');
require('dotenv').config();
const Service = require('../models/Service');
const Office = require('../models/Office');

const services = [
  {
    identifiers: { en: "Birth Certificate", am: "የወሊድ ሰርቲፊኬት" },
    category: "vital",
    description: { en: "Official birth registration", am: "ይፋዊ የወሊድ ምዝገባ" },
    authorityLevel: ["kebele", "municipal"],
    baseRequirements: {
      required: [
        {
          item: { en: "Hospital Notification Letter", am: "የሆስፒታል የወሊድ ማሳወቂያ ደብዳቤ" },
          description: { en: "Original stamped document", am: "ዋናው ማህተም ያለው ደብዳቤ" },
          verificationStandard: { en: "Must be signed by doctor", am: "በሀኪም መፈረም አለበት" }
        }
      ],
      optional: [
        {
          item: { en: "Marriage Certificate", am: "የጋብቻ ሰርቲፊኬት" },
          description: { en: "If parents are married", am: "ወላጆች ከተጋቡ" }
        }
      ]
    },
    estimatedProcessingTime: "Same day",
    keywords: ["newborn", "delivery", "baby"]
  }
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/qedami');
    
    await Service.deleteMany({});
    await Office.deleteMany({});

    const createdServices = await Service.insertMany(services);
    const service1Id = createdServices[0]._id;

    const office = {
      name: "Kirkos Kebele 05",
      type: "Kebele",
      jurisdiction: "Addis Ababa",
      location: {
        type: "Point",
        coordinates: [38.7635, 9.0100]
      },
      address: {
        region: "Addis Ababa",
        subcity: "Kirkos",
        woreda: "08",
        kebeleNumber: "05",
        landmark: "Opposite St. Urael Church"
      },
      contact: { phone: "011 234 5678" },
      offerings: [{
        serviceId: service1Id,
        isAvailable: true,
        fees: { amount: 50, currency: "ETB" },
        typicalWaitTime: "45 minutes",
        operationalNotes: { en: "Arrive before 11 AM", am: "ከጠዋቱ 11 ሰዓት በፊት ይምጡ" }
      }]
    };

    const createdOffice = await Office.create(office);

    console.log('Database Seeded!');
    console.log('--- TEST DATA IDS ---');
    console.log(`Service ID: ${service1Id}`);
    console.log(`Office ID: ${createdOffice._id}`);
    console.log('---------------------');
    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seedDB();
