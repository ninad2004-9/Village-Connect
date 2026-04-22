const router  = require('express').Router()
const ctrl    = require('../controllers/complaintController')
const protect = require('../middleware/auth')
const upload  = require('../middleware/upload')

// All complaint routes require login
router.get('/',               protect, ctrl.getAll)
router.post('/',              protect, upload.array('photos', 4), ctrl.create)
router.patch('/:id/status',   protect, ctrl.updateStatus)

module.exports = router
