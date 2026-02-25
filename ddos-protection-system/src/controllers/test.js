const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  res.json({ 
    message: 'Test endpoint',
    timestamp: Date.now(),
    ip: req.ip
  });
});

router.post('/', (req, res) => {
  res.json({ 
    message: 'POST test endpoint',
    body: req.body
  });
});

module.exports = router;
