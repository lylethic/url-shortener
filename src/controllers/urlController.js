import { catchAsync } from '../utils/catchAsync.js';
import urlService from '../services/urlService.js';
import { sendResponse } from '../utils/response.js';
import { parseCursorPagination } from '../utils/pagination.js';

class UrlController {
  createShortUrl = catchAsync(async (req, res) => {
    const result = await urlService.createShortUrl({
      originalUrl: req.body.originalUrl,
    });

    return sendResponse(res, {
      success: true,
      statusCode: 201,
      message: 'Short URL created',
      data: {
        ...result,
        shortUrl: `${process.env.BASE_URL}/${result.shortId}`,
      },
    });
  });

  redirectUrl = catchAsync(async (req, res) => {
    const { originalUrl, redirectType } = await urlService.redirect({
      shortId: req.params.shortId,
    });
    res.redirect(redirectType, originalUrl);
  });

  getAllUrl = catchAsync(async (req, res) => {
    const { limit, cursor } = parseCursorPagination(req.query);

    const allowed = new Set([
      'shortId',
      'originalUrl',
      'clicks',
      'isActive',
      'expiresAt',
      'redirectType',
      'createdAt',
    ]);

    const fields = String(req.query.fields || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .filter((f) => allowed.has(f));

    const select =
      fields.length > 0
        ? fields.join(' ')
        : 'shortId originalUrl clicks isActive expiresAt redirectType';

    const result = await urlService.getAllUrls({
      limit,
      cursor,
      select,
    });

    return sendResponse(res, {
      success: true,
      statusCode: 200,
      message: 'Fetched URLs',
      data: result,
    });
  });

  deleteUrl = catchAsync(async (req, res) => {
    const result = await urlService.deleteUrl({ id: req.params.id });
    return sendResponse(res, {
      success: true,
      statusCode: 200,
      message: 'URL deleted successfully',
      data: result,
    });
  });
}

export default new UrlController();
