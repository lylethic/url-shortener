import Url from '../models/Url.js';
import BaseProvider from './baseProvider.js';

class UrlProvider extends BaseProvider {
  constructor() {
    super(Url);
  }

  findUrlsWithCursor(queryFilter, sort, limit, projection) {
    return this.model
      .find(queryFilter)
      .sort(sort)
      .limit(limit + 1)
      .select(projection)
      .lean();
  }

  findOneAndIncrementClick(filter) {
    return this.model.findOneAndUpdate(
      filter,
      { $inc: { clicks: 1 } },
      { new: true, projection: { originalUrl: 1, redirectType: 1 } },
    );
  }
}

export default new UrlProvider();
