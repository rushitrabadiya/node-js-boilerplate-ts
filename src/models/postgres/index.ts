import UserPg from './user.pg';
import TodoPg from './todo.pg';

export const setupAssociations = () => {
    TodoPg.belongsTo(UserPg, {
        foreignKey: 'userId',
        as: 'user',
    });

    UserPg.hasMany(TodoPg, {
        foreignKey: 'userId',
        as: 'todos',
    });
};

export { UserPg, TodoPg };
