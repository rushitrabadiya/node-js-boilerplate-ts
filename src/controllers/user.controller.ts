import { Request, Response, NextFunction } from 'express';
import UserPg from '../models/postgres/user.pg';
import { UserMongo } from '../models/mongo/user.mongo';
import { ResponseUtil } from '../utils/response.util';
import { CreationAttributes } from 'sequelize';

class UserController {
    createUser = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { name, email } = req.body;
            const pgUser = await UserPg.create({ name, email } as CreationAttributes<UserPg>);
            const mongoUser = await UserMongo.create({ name, email });

            return ResponseUtil.success(res, {
                postgresData: pgUser,
                mongoData: mongoUser
            }, 'User created successfully', 201);
        } catch (error) {
            next(error);
        }
    };

    getUsers = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const [pgUsers, mongoUsers] = await Promise.all([
                UserPg.findAll({
                    include: [{
                        association: 'todos',
                        attributes: ['id', 'title', 'completed']
                    }]
                }),
                UserMongo.find().populate('todos', 'title completed')
            ]);

            return ResponseUtil.success(res, {
                postgresData: pgUsers,
                mongoData: mongoUsers
            }, 'Users retrieved successfully');
        } catch (error) {
            next(error);
        }
    };

    paginatedRecords = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const page = parseInt(req.query.page as string, 10) || 1;
            const limit = parseInt(req.query.limit as string, 10) || 10;
            const offset = (page - 1) * limit;

            const [pgData, mongoData, mongoCount] = await Promise.all([
                UserPg.findAndCountAll({
                    include: [{
                        association: 'todos',
                        attributes: ['id', 'title', 'completed']
                    }],
                    limit,
                    offset,
                    distinct: true
                }),
                UserMongo.find().populate('todos', 'title completed').skip(offset).limit(limit),
                UserMongo.countDocuments()
            ]);

            const pgTotalPages = Math.ceil(pgData.count / limit);
            const pgPaginated = {
                limit,
                totalRecords: pgData.count,
                totalPages: pgTotalPages,
                hasPreviousPage: page > 1,
                currentPage: page,
                hasNextPage: page < pgTotalPages,
                recordList: pgData.rows
            };

            const mongoTotalPages = Math.ceil(mongoCount / limit);
            const mongoPaginated = {
                limit,
                totalRecords: mongoCount,
                totalPages: mongoTotalPages,
                hasPreviousPage: page > 1,
                currentPage: page,
                hasNextPage: page < mongoTotalPages,
                recordList: mongoData
            };

            return ResponseUtil.success(res, {
                postgresData: pgPaginated,
                mongoData: mongoPaginated
            }, 'Paginated users retrieved successfully');
        } catch (error) {
            next(error);
        }
    };

    getUserById = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { id } = req.params;
            const { mongoId } = req.query;

            const pgUser = await UserPg.findByPk(parseInt(id as string, 10), {
                include: [{
                    association: 'todos',
                    attributes: ['id', 'title', 'completed']
                }]
            });

            let mongoUser = null;
            if (mongoId) {
                mongoUser = await UserMongo.findById(mongoId).populate('todos', 'title completed');
            }

            if (!pgUser && !mongoUser) return ResponseUtil.error(res, 'User not found', 404);

            return ResponseUtil.success(res, {
                postgresData: pgUser,
                mongoData: mongoUser
            }, 'User retrieved successfully');
        } catch (error) {
            next(error);
        }
    };

    updateUser = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { id } = req.params;
            const { mongoId } = req.query;

            const [affectedCount, affectedRows] = await UserPg.update(req.body, {
                where: { id: parseInt(id as string, 10) },
                returning: true
            });
            const pgUser = affectedRows ? affectedRows[0] : null;

            let mongoUser = null;
            if (mongoId) {
                mongoUser = await UserMongo.findByIdAndUpdate(mongoId, req.body, { new: true });
            }

            return ResponseUtil.success(res, {
                postgresData: pgUser,
                mongoData: mongoUser
            }, 'User updated successfully');
        } catch (error) {
            next(error);
        }
    };

    deleteUser = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { id } = req.params;
            const { mongoId } = req.query;

            const pgUser = await UserPg.findByPk(parseInt(id as string, 10));
            if (pgUser) await pgUser.destroy();

            if (mongoId) {
                await UserMongo.findByIdAndDelete(mongoId);
            }

            return ResponseUtil.success(res, null, 'User deleted successfully');
        } catch (error) {
            next(error);
        }
    };
}

export default new UserController();
