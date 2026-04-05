import { Router } from 'express';
import TodoController from '../controllers/todo.controller';
import TodoValidator from '../validators/todo.validator';

const router = Router();

router.post('/', TodoValidator.validateTodo, TodoController.createTodo);
router.get('/', TodoController.getTodos);
router.get('/paginated', TodoController.paginatedRecords);
router.get('/:id', TodoController.getTodoById);
router.put('/:id', TodoValidator.validateUpdateTodo, TodoController.updateTodo);
router.delete('/:id', TodoController.deleteTodo);

export default router;
