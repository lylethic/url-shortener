import User from '../models/User.js';
import BaseProvider from './baseProvider.js';

class UserProvider extends BaseProvider {
  constructor() {
    super(User);
  }

  async findUsersWithCursor(queryFilter, sort, limit, projection) {
    return (
      this.model
        .find(queryFilter)
        .sort(sort)
        // Take one extra item to check if there's a next page.
        .limit(limit + 1)
        .select(projection)
        .lean()
    );
  }

  async getActiveUsernames(includeDeleted = false) {
    const filter = includeDeleted
      ? { username: { $ne: null } }
      : { username: { $ne: null }, isDeleted: false };

    return this.model.find(filter).select('username').lean();
  }

  async getEmail(includeDeleted = false) {
    const filter = includeDeleted
      ? { email: { $ne: null } }
      : { email: { $ne: null }, isDeleted: false };

    return this.model.find(filter).select('email').lean();
  }
}

export default new UserProvider();
