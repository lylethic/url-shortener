import express from 'express';
import urlController from '../controllers/urlController.js';

const router = express.Router();

router.get('/shorten', urlController.getAllUrl);
router.post('/shorten', urlController.createShortUrl);
router.get('/:shortId', urlController.redirectUrl);
router.delete('/shorten/:id', urlController.deleteUrl);

export default router;
