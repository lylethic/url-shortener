import Role from '../models/Role.js';
import BaseProvider from './baseProvider.js';

class RoleProvider extends BaseProvider {
  constructor() {
    super(Role);
  }

  findRolesWithCursor(queryFilter, sort, limit, projection) {
    return this.model
      .find(queryFilter)
      .sort(sort)
      .limit(limit + 1)
      .select(projection)
      .lean();
  }
}

export default new RoleProvider();
