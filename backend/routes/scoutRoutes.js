const express = require('express');
const router = express.Router();
const { 
  getSuggestions, 
  smartSearch, 
  getOfficeDetail, 
  getChecklist 
} = require('../controllers/scoutController');

router.get('/suggestions', getSuggestions);
router.get('/search', smartSearch);
router.get('/offices/:officeId', getOfficeDetail);
router.get('/checklist', getChecklist);

module.exports = router;
