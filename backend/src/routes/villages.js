const router = require('express').Router()
const ctrl   = require('../controllers/villageController')

router.get('/',  ctrl.getAll)   // public — needed for sign-up dropdown
router.post('/', ctrl.create)   // public — register village tab

module.exports = router
