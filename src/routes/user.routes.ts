import { Router } from 'express';
import UserController from '../controllers/user.controller';
import UserValidator from '../validators/user.validator';

const router = Router();

router.post('/', UserValidator.validateUser, UserController.createUser);
router.get('/', UserController.getUsers);
router.get('/paginated', UserController.paginatedRecords);
router.get('/:id', UserController.getUserById);
router.put('/:id', UserValidator.validateUpdateUser, UserController.updateUser);
router.delete('/:id', UserController.deleteUser);

export default router;
