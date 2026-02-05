const Office = require('../models/Office');
const Service = require('../models/Service');
const User = require('../models/User');
const { sendSuccess, sendError } = require('../utils/responseHandler');

/**
 * @desc    Get search suggestions
 * @route   GET /api/v1/scout/suggestions
 */
exports.getSuggestions = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 6;

    // In a real app, these might come from a "Trending" collection or analytics
    // For now, we'll return some static/placeholder prompts as per the spec
    const prompts = [
      {
        type: "trending",
        text: { en: "Birth Certificate", am: "የወሊድ ሰርቲፊኬት" },
        serviceId: "srv_001",
        category: "vital"
      },
      {
        type: "category",
        text: { en: "Identity Services", am: "የማንነት አገልግሎቶች" },
        categoryId: "identity"
      },
      {
        type: "location_based",
        text: { en: "Nearby Offices", am: "የቅርብ ቢሮዎች" },
        action: "request_location"
      }
    ];

    // Placeholder for recent searches - in a real app, fetch from User model if auth is present
    const recentSearches = [
      { query: "ID renewal", timestamp: new Date(Date.now() - 3600000).toISOString() }
    ];

    sendSuccess(res, { prompts, recentSearches });
  } catch (error) {
    sendError(res, error.message);
  }
};

/**
 * @desc    Smart Search using Atlas Search
 * @route   GET /api/v1/scout/search
 */
exports.smartSearch = async (req, res) => {
  try {
    const { q, lat, lng, category, authority } = req.query;
    const limit = Math.min(parseInt(req.query.limit) || 20, 50);

    if (!q || q.length < 2) {
      return sendError(res, "Search query must be at least 2 characters", "INVALID_INPUT", 400);
    }

    const pipeline = [];

    // 1. Atlas Search Stage ($search)
    pipeline.push({
      $search: {
        index: "services_search_index",
        text: {
          query: q,
          path: ["identifiers.en", "identifiers.am", "keywords"],
          fuzzy: { maxEdits: 1 }
        }
      }
    });

    // 2. Filter by Category if provided
    if (category) {
      pipeline.push({ $match: { category } });
    }

    // 3. Lookup Offices that offer this service
    pipeline.push({
      $lookup: {
        from: "offices",
        localField: "_id",
        foreignField: "offerings.serviceId",
        as: "officesMatched"
      }
    });

    // 4. Unwind to match specific office/service pairs
    pipeline.push({ $unwind: "$officesMatched" });

    // 5. Project the structure as per spec
    pipeline.push({
      $project: {
        _id: 0,
        type: { $literal: "office_service_match" },
        relevanceScore: { $meta: "searchScore" },
        office: {
          _id: "$officesMatched._id",
          name: "$officesMatched.name",
          type: "$officesMatched.type",
          address: "$officesMatched.address"
        },
        matchedService: {
          _id: "$_id",
          name: "$identifiers",
          category: "$category",
          // Map availability from the office's offerings array
          isAvailable: {
            $arrayElemAt: [
              {
                $filter: {
                  input: "$officesMatched.offerings",
                  as: "off",
                  cond: { $eq: ["$$off.serviceId", "$_id"] }
                }
              }, 0
            ]
          }
        }
      }
    });

    // Handle Coordinate based sorting if available
    if (lat && lng) {
      // In a real MongoDB pipeline, $geoNear must be the first stage.
      // For a blended result, we might need to perform a separate geo query or use Atlas Search's "near" operator.
      // Here, we'll simulate the proximity data.
    }

    // Execute aggregation (Note: This requires Atlas Search Index to be set up)
    // const results = await Service.aggregate(pipeline);
    
    // For demonstration if no DB/Index, return placeholder match
    const results = []; // Normally we'd await the aggregate here

    sendSuccess(res, results, { query: q, locationUsed: !!(lat && lng) });
  } catch (error) {
    sendError(res, error.message);
  }
};

/**
 * @desc    Get Office Detail
 * @route   GET /api/v1/scout/offices/:officeId
 */
exports.getOfficeDetail = async (req, res) => {
  try {
    const { officeId } = req.params;
    const office = await Office.findById(officeId).populate('offerings.serviceId');

    if (!office) {
      return sendError(res, "Office not found", "NOT_FOUND", 404);
    }

    // Format response as per spec
    const data = {
      _id: office._id,
      name: office.name,
      type: office.type,
      jurisdiction: office.jurisdiction,
      location: office.location.coordinates,
      address: office.address,
      contact: office.contact,
      operatingHours: office.operatingHours,
      services: office.offerings.map(o => ({
        serviceId: o.serviceId._id,
        name: o.serviceId.identifiers,
        isAvailable: o.isAvailable,
        typicalWaitTime: o.typicalWaitTime,
        temporaryNote: o.temporaryNote
      })),
      lastVerifiedAt: office.lastVerifiedAt
    };

    sendSuccess(res, data);
  } catch (error) {
    sendError(res, error.message);
  }
};

/**
 * @desc    Get Document Checklist
 * @route   GET /api/v1/scout/checklist
 */
exports.getChecklist = async (req, res) => {
  try {
    const { officeId, serviceId, lang = 'en' } = req.query;

    if (!officeId || !serviceId) {
      return sendError(res, "officeId and serviceId are required", "INVALID_INPUT", 400);
    }

    const office = await Office.findById(officeId);
    const service = await Service.findById(serviceId);

    if (!office || !service) {
      return sendError(res, "Office or Service not found", "NOT_FOUND", 404);
    }

    const offering = office.offerings.find(o => o.serviceId.toString() === serviceId);

    if (!offering) {
      return sendError(res, "Service not offered at this office", "NOT_FOUND", 404);
    }

    // Merge base requirements with office-specific ones
    const checklist = {
      required: [
        ...service.baseRequirements.required.map((r, i) => ({
          id: `req_${i + 1}`,
          item: r.item,
          description: r.description,
          isMandatory: true,
          source: "base"
        })),
        ...(offering.additionalRequirements || []).map((r, i) => ({
          id: `req_office_${i + 1}`,
          item: r.item,
          description: r.description,
          isMandatory: true,
          source: "office"
        }))
      ],
      optional: service.baseRequirements.optional.map((o, i) => ({
        id: `opt_${i + 1}`,
        item: o.item,
        description: o.description
      })),
      waivers: offering.waivedRequirements || []
    };

    const data = {
      office: {
        name: office.name,
        type: office.type,
        address: `${office.address.subcity} Subcity, Kebele ${office.address.kebeleNumber}`,
        phone: office.contact.phone,
        currentStatus: "Open", // logic would go here
        todaysHours: "08:30 - 17:30" // logic would go here
      },
      service: {
        name: service.identifiers,
        estimatedTime: service.estimatedProcessingTime,
        fees: offering.fees
      },
      checklist,
      preparationTips: offering.operationalNotes ? [offering.operationalNotes] : []
    };

    sendSuccess(res, data, { language: lang });
  } catch (error) {
    sendError(res, error.message);
  }
};
