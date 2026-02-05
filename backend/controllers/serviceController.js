const Office = require('../models/Office');
const Service = require('../models/Service');
const { sendSuccess, sendError } = require('../utils/responseHandler');

/**
 * @desc    Get offices offering a specific service
 * @route   GET /api/v1/services/:serviceId/offices
 */
exports.getServiceLocations = async (req, res) => {
  try {
    const { serviceId } = req.params;
    const { lat, lng, limit = 20 } = req.query;

    const service = await Service.findById(serviceId);
    if (!service) {
      return sendError(res, "Service not found", "NOT_FOUND", 404);
    }

    // Find offices offering this service
    // If coordinates provided, we should use $geoNear
    let offices;
    
    if (lat && lng) {
      offices = await Office.aggregate([
        {
          $geoNear: {
            near: { type: "Point", coordinates: [parseFloat(lng), parseFloat(lat)] },
            distanceField: "distanceKm",
            distanceMultiplier: 1 / 1000, // convert meters to km
            query: { "offerings.serviceId": mongoose.Types.ObjectId(serviceId) },
            spherical: true
          }
        },
        { $limit: parseInt(limit) }
      ]);
    } else {
      offices = await Office.find({ "offerings.serviceId": serviceId }).limit(parseInt(limit));
    }

    const data = {
      service: {
        _id: service._id,
        name: service.identifiers,
        authority: service.authorityLevel
      },
      locations: offices.map(off => {
        const offering = off.offerings.find(o => o.serviceId.toString() === serviceId);
        return {
          office: {
            _id: off._id,
            name: off.name,
            type: off.type,
            address: { subcity: off.address.subcity }
          },
          distanceKm: off.distanceKm || null,
          availability: {
            isAvailable: offering ? offering.isAvailable : false,
            typicalWait: offering ? offering.typicalWaitTime : null
          }
        };
      })
    };

    sendSuccess(res, data, { locationUsed: !!(lat && lng) });
  } catch (error) {
    sendError(res, error.message);
  }
};
