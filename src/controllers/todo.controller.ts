import { Request, Response, NextFunction } from 'express';
import TodoPg from '../models/postgres/todo.pg';
import { TodoMongo } from '../models/mongo/todo.mongo';
import { ResponseUtil } from '../utils/response.util';
import { CreationAttributes } from 'sequelize';

class TodoController {
    createTodo = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { title, completed, userId, mongoUserId } = req.body;

            const pgTodo = await TodoPg.create({ title, completed, userId } as CreationAttributes<TodoPg>);
            const mongoTodo = await TodoMongo.create({ title, completed, user: mongoUserId });

            return ResponseUtil.success(res, {
                postgresData: pgTodo,
                mongoData: mongoTodo
            }, 'Todo created successfully', 201);
        } catch (error) {
            next(error);
        }
    };

    getTodos = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const [pgTodos, mongoTodos] = await Promise.all([
                TodoPg.findAll({
                    include: [{
                        association: 'user',
                        attributes: ['id', 'name', 'email']
                    }]
                }),
                TodoMongo.find().populate('user', 'name email')
            ]);

            return ResponseUtil.success(res, {
                postgresData: pgTodos,
                mongoData: mongoTodos
            }, 'Todos retrieved successfully');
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
                TodoPg.findAndCountAll({
                    include: [{
                        association: 'user',
                        attributes: ['id', 'name', 'email']
                    }],
                    limit,
                    offset,
                    distinct: true
                }),
                TodoMongo.find().populate('user', 'name email').skip(offset).limit(limit),
                TodoMongo.countDocuments()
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
            }, 'Paginated todos retrieved successfully');
        } catch (error) {
            next(error);
        }
    };

    getTodoById = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { id } = req.params;
            const { mongoId } = req.query;

            const pgTodo = await TodoPg.findByPk(parseInt(id as string, 10), {
                include: [{
                    association: 'user',
                    attributes: ['id', 'name', 'email']
                }]
            });

            let mongoTodo = null;
            if (mongoId) {
                mongoTodo = await TodoMongo.findById(mongoId).populate('user', 'name email');
            }

            if (!pgTodo && !mongoTodo) return ResponseUtil.error(res, 'Todo not found', 404);

            return ResponseUtil.success(res, {
                postgresData: pgTodo,
                mongoData: mongoTodo
            }, 'Todo retrieved successfully');
        } catch (error) {
            next(error);
        }
    };

    updateTodo = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { id } = req.params;
            const { mongoId } = req.query;

            const [affectedCount, affectedRows] = await TodoPg.update(req.body, {
                where: { id: parseInt(id as string, 10) },
                returning: true
            });
            const pgTodo = affectedRows ? affectedRows[0] : null;

            let mongoTodo = null;
            if (mongoId) {
                mongoTodo = await TodoMongo.findByIdAndUpdate(mongoId, req.body, { new: true });
            }

            return ResponseUtil.success(res, {
                postgresData: pgTodo,
                mongoData: mongoTodo
            }, 'Todo updated successfully');
        } catch (error) {
            next(error);
        }
    };

    deleteTodo = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { id } = req.params;
            const { mongoId } = req.query;

            const pgTodo = await TodoPg.findByPk(parseInt(id as string, 10));
            if (pgTodo) await pgTodo.destroy();

            if (mongoId) {
                await TodoMongo.findByIdAndDelete(mongoId);
            }

            return ResponseUtil.success(res, null, 'Todo deleted successfully');
        } catch (error) {
            next(error);
        }
    };
}

export default new TodoController();
