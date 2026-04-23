import mongoose from 'mongoose';
import AppError from '../utils/AppError.js';
import { decodeCursor, encodeCursor } from '../utils/pagination.js';
import roleProvider from '../providers/roleProvider.js';

class RoleService {
  _assertObjectId(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError('Invalid role id', 400);
    }
  }

  _normalizeName(name) {
    return typeof name === 'string' ? name.trim() : name;
  }

  async createRole({ role }) {
    if (!role) throw new AppError('Please provide data', 400);
    if (!role.name) throw new AppError('Role name is required', 400);

    const payload = {
      ...role,
      name: this._normalizeName(role.name),
    };

    return await roleProvider.create(payload);
  }

  async getRoleById({
    id,
    select = 'name description isActive isDeleted createdBy updatedBy createdAt updatedAt',
    includeDeleted = false,
  }) {
    this._assertObjectId(id);
    const filter = includeDeleted ? { _id: id } : { _id: id, isDeleted: false };

    const doc = await roleProvider.findOne(filter, select);
    if (!doc) throw new AppError('Role not found', 404);
    return doc;
  }

  async updateRole({
    id,
    update,
    updatedBy,
    select = 'name description isActive isDeleted createdBy updatedBy createdAt updatedAt',
    includeDeleted = false,
  }) {
    this._assertObjectId(id);
    if (!update || typeof update !== 'object') {
      throw new AppError('Please provide update data', 400);
    }

    if (Object.prototype.hasOwnProperty.call(update, 'name')) {
      if (!update.name) throw new AppError('Role name cannot be empty', 400);
      update.name = this._normalizeName(update.name);
    }

    if (updatedBy) update.updatedBy = updatedBy;
    const filter = includeDeleted ? { _id: id } : { _id: id, isDeleted: false };

    const doc = await roleProvider.updateOne(filter, update);
    if (!doc) throw new AppError('Role not found', 404);
    return doc;
  }

  async deleteRole({ id, deletedBy }) {
    this._assertObjectId(id);

    const doc = await roleProvider.updateOne(
      { _id: id, isDeleted: false },
      { isDeleted: true, isActive: false, updatedBy: deletedBy },
    );
    if (!doc) throw new AppError('Role not found', 404);
    return doc;
  }

  async getAllRoles({
    limit = 20,
    cursor = null,
    filter = {},
    select = 'name description isActive isDeleted createdBy updatedBy',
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

    const docs = await roleProvider.findRolesWithCursor(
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
}

export default new RoleService();
