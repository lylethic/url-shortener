import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import AppError from '../utils/AppError.js';
import { decodeCursor, encodeCursor } from '../utils/pagination.js';
import {
  normalizeEmail,
  isValidEmail,
} from '../utils/helpersValidattionUtils.js';
import userProvider from '../providers/userProvider.js';

class UserService {
  _assertObjectId(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError('Invalid user id', 400);
    }
  }

  async createUser({ user }) {
    if (!user) throw new AppError('Please provide data', 400);

    if (!isValidEmail(user.email))
      throw new AppError('Invalid email format', 400);
    var emailExist = await userProvider.getEmail(user.email);
    if (emailExist > 0) throw new AppError('Email already exist', 400);

    if (!user.password) throw new AppError('Password is required', 400);

    const hashedPassword = await bcrypt.hash(user.password, 8);
    const payload = {
      ...user,
      email: normalizeEmail(user.email),
      password: hashedPassword,
    };

    return await userProvider.create(payload);
  }

  async getUserById({ id, select = '...', includeDeleted = false }) {
    this._assertObjectId(id);
    const filter = includeDeleted
      ? { _id: id }
      : { _id: id, isDeleted: { $ne: true } };

    const doc = await userProvider.findOne(filter, select);
    if (!doc) throw new AppError('User not found', 404);
    return doc;
  }

  async deleteUser({ id, deletedBy }) {
    this._assertObjectId(id);

    const filter = { _id: id, isDeleted: { $ne: true } };
    const update = { isDeleted: true, isActive: false, updatedBy: deletedBy };

    const doc = await userProvider.updateOne(filter, update);
    if (!doc) throw new AppError('User not found', 404);
    return doc;
  }

  async getAllUsers({
    limit = 20,
    cursor = null,
    filter = {},
    select = '...',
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

    const docs = await userProvider.findUsersWithCursor(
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

export default new UserService();
