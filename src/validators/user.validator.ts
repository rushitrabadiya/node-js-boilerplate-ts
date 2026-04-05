import Joi from 'joi';
import { Request, Response, NextFunction } from 'express';
import { ResponseUtil } from '../utils/response.util';

const options = { abortEarly: false, allowUnknown: true };

const baseUserSchema: Record<string, Joi.AnySchema> = {
    name: Joi.string(),
    email: Joi.string().email(),
};

const createRequiredFields = ['name', 'email'];
const createObject = { ...baseUserSchema };

createRequiredFields.forEach(field => {
    createObject[field] = createObject[field].required();
});

const userSchema = Joi.object(createObject);
const updateUserSchema = Joi.object(baseUserSchema);

class UserValidator {
    public validateUser = (req: Request, res: Response, next: NextFunction) => {
        try {
            const { error, value: requestBody } = userSchema.validate(req.body, options);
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

    public validateUpdateUser = (req: Request, res: Response, next: NextFunction) => {
        try {
            const { error, value: requestBody } = updateUserSchema.validate(req.body, options);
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

export default new UserValidator();
