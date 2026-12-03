const express = require('express');
const router = express.Router();
const { upload } = require('../config/cloudinary');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, (req, res) => {
    upload.any()(req, res, (err) => {
        if (err) {
            return res.status(400).json({ message: err.message || 'File upload error' });
        }
        if (req.files && req.files.length > 0) {
            if (req.files.length === 1) {
                return res.send(req.files[0].path); // Return single string for backward compatibility
            }
            const paths = req.files.map(file => file.path);
            return res.json(paths); // Return array of URLs
        }
        return res.status(400).json({ message: 'No files uploaded' });
    });
});

module.exports = router;
