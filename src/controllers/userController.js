import { catchAsync } from '../utils/catchAsync.js';
import { sendResponse } from '../utils/response.js';
import { parseCursorPagination } from '../utils/pagination.js';
import userService from '../services/userService.js';

class UserController {
  createUser = catchAsync(async (req, res) => {
    const doc = await userService.createUser({ user: req.body });

    return sendResponse(res, {
      success: true,
      statusCode: 201,
      message: 'User created successfully',
      data: doc,
    });
  });

  getUserById = catchAsync(async (req, res) => {
    const includeDeleted = String(req.query.includeDeleted) === 'true';
    const select = req.query.select
      ? String(req.query.select).split(',').join(' ')
      : undefined;

    const doc = await userService.getUserById({
      id: req.params.id,
      select,
      includeDeleted,
    });

    return sendResponse(res, {
      success: true,
      statusCode: 200,
      message: 'User fetched successfully',
      data: doc,
    });
  });

  getUserByEmail = catchAsync(async (req, res) => {
    const includeDeleted = String(req.query.includeDeleted) === 'true';
    const select = req.query.select
      ? String(req.query.select).split(',').join(' ')
      : undefined;

    const doc = await userService.getUserByEmail({
      email: req.query.email,
      select,
      includeDeleted,
    });

    return sendResponse(res, {
      success: true,
      statusCode: 200,
      message: 'User fetched successfully',
      data: doc,
    });
  });

  getAllUser = catchAsync(async (req, res) => {
    const { limit, cursor } = parseCursorPagination(req.query);
    const includeDeleted = String(req.query.includeDeleted) === 'true';

    const allowed = new Set([
      'fullname',
      'username',
      'roleId',
      'email',
      'isActive',
      'isDeleted',
      'createdBy',
      'updatedBy',
      'createdAt',
      'updatedAt',
    ]);

    const fields = String(req.query.fields || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .filter((f) => allowed.has(f));

    const select =
      fields.length > 0
        ? fields.join(' ')
        : 'fullname username roleId email isActive isDeleted createdBy updatedBy';

    const filter = includeDeleted ? {} : { isDeleted: { $ne: true } };

    const result = await userService.getAllUsers({
      limit,
      cursor,
      filter,
      select,
    });

    return sendResponse(res, {
      success: true,
      statusCode: 200,
      message: 'Users fetched successfully',
      data: result,
    });
  });

  updateUser = catchAsync(async (req, res) => {
    const includeDeleted = String(req.query.includeDeleted) === 'true';

    const doc = await userService.updateUser({
      id: req.params.id,
      update: req.body,
      updatedBy: req.user?._id || req.body.updatedBy,
      includeDeleted,
    });

    return sendResponse(res, {
      success: true,
      statusCode: 200,
      message: 'User updated successfully',
      data: doc,
    });
  });

  getUsernames = catchAsync(async (req, res) => {
    const includeDeleted = String(req.query.includeDeleted) === 'true';
    const usernames = await userService.getAllUsernames({ includeDeleted });

    return sendResponse(res, {
      success: true,
      statusCode: 200,
      message: 'Usernames fetched successfully',
      data: usernames,
    });
  });

  deleteUser = catchAsync(async (req, res) => {
    const doc = await userService.deleteUser({
      id: req.params.id,
      deletedBy: req.user?._id || req.body.deletedBy,
    });

    return sendResponse(res, {
      success: true,
      statusCode: 200,
      message: 'User deleted successfully',
      data: doc,
    });
  });
}

export default new UserController();
