import Joi from 'joi';
import { Request, Response, NextFunction } from 'express';
import { ResponseUtil } from '../utils/response.util';

const options = { abortEarly: false, allowUnknown: true };

const baseTodoSchema: Record<string, Joi.AnySchema> = {
    title: Joi.string(),
    completed: Joi.boolean(),
    userId: Joi.number(),
    mongoUserId: Joi.string(),
};

const createRequiredFields = ['title', 'userId', 'mongoUserId'];
const createObject = { ...baseTodoSchema };

createRequiredFields.forEach(field => {
    createObject[field] = createObject[field].required();
});

const todoSchema = Joi.object(createObject);
const updateTodoSchema = Joi.object(baseTodoSchema);

class TodoValidator {
    public validateTodo = (req: Request, res: Response, next: NextFunction) => {
        try {
            const { error, value: requestBody } = todoSchema.validate(req.body, options);
            if (error) {
                const errorMessage = error.details.map(details => details.message).join(', ');
                return ResponseUtil.error(res, errorMessage, 400);
            }
            req.body = requestBody;
            next();
        } catch (err) {
            next(err);
        }
    }

    public validateUpdateTodo = (req: Request, res: Response, next: NextFunction) => {
        try {
            const { error, value: requestBody } = updateTodoSchema.validate(req.body, options);
            if (error) {
                const errorMessage = error.details.map(details => details.message).join(', ');
                return ResponseUtil.error(res, errorMessage, 400);
            }
            req.body = requestBody;
            next();
        } catch (err) {
            next(err);
        }
    }
}

export default new TodoValidator();
