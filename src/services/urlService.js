import mongoose from 'mongoose';
import { nanoid } from 'nanoid';
import urlProvider from '../providers/urlProvider.js';
import AppError from '../utils/AppError.js';
import { decodeCursor, encodeCursor } from '../utils/pagination.js';

class UrlService {
  _assertObjectId(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError('Invalid id', 400);
    }
  }

  async createShortUrl({ originalUrl }) {
    if (!originalUrl) {
      throw new AppError('Validation error', 400, [
        { field: 'originalUrl', message: 'Original URL is required' },
      ]);
    }

    let parsed;
    try {
      parsed = new URL(originalUrl);
    } catch {
      throw new AppError('Validation error', 400, [
        { field: 'originalUrl', message: 'Invalid URL format' },
      ]);
    }
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      throw new AppError('Validation error', 400, [
        {
          field: 'originalUrl',
          message: 'Only http/https protocols are allowed',
        },
      ]);
    }

    const normalizedUrl = originalUrl.trim();
    for (let i = 0; i < 5; i++) {
      const shortId = nanoid(7);
      try {
        const doc = await urlProvider.create({
          shortId,
          originalUrl: normalizedUrl,
        });
        return { shortId: doc.shortId, originalUrl: doc.originalUrl };
      } catch (error) {
        if (error?.code === 11000) continue;
        throw error;
      }
    }
    throw new AppError('Could not generate unique shortId, please retry', 500);
  }

  async redirect({ shortId }) {
    const now = new Date();

    const doc = await urlProvider.findOneAndIncrementClick({
      shortId,
      isActive: true,
      $or: [
        { expiresAt: { $exists: false } },
        { expiresAt: null },
        { expiresAt: { $gt: now } },
      ],
    });

    if (!doc) {
      throw new AppError('URL not found', 404);
    }

    return { originalUrl: doc.originalUrl, redirectType: doc.redirectType };
  }

  async getAllUrls({
    limit = 20,
    cursor = null,
    filter = {},
    select = 'shortId originalUrl clicks isActive expiresAt redirectType createdAt',
  }) {
    const sort = { createdAt: -1, _id: -1 };
    const projection = `${select} createdAt`;
    const selectSet = new Set(String(select).split(/\s+/).filter(Boolean));

    const queryFilter = { ...filter };
    if (cursor) {
      const { createdAt, id } = decodeCursor(cursor);
      const objId = new mongoose.Types.ObjectId(id);
      queryFilter.$or = [
        { createdAt: { $lt: createdAt } },
        { createdAt, _id: { $lt: objId } },
      ];
    }

    const docs = await urlProvider.findUrlsWithCursor(
      queryFilter,
      sort,
      limit,
      projection,
    );

    const hasNextPage = docs.length > limit;
    const items = hasNextPage ? docs.slice(0, limit) : docs;

    const nextCursor = hasNextPage
      ? encodeCursor({
          createdAt: items[items.length - 1].createdAt,
          id: items[items.length - 1]._id,
        })
      : null;

    return {
      items: selectSet.has('createdAt')
        ? items
        : items.map(({ createdAt, ...rest }) => rest),
      page: { limit, nextCursor, hasNextPage },
    };
  }

  async deleteUrl({ id }) {
    this._assertObjectId(id);

    const item = await urlProvider.deleteOne({ _id: id });
    if (!item) throw new AppError('Not found!', 404);
    return { deletedId: item._id };
  }
}

export default new UrlService();
