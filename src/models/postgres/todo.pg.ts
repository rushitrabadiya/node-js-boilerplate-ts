import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../../databases/postgres.db';

class TodoPg extends Model {
    declare id: number;
    declare title: string;
    declare completed: boolean;
    declare userId: number;
    declare readonly createdAt: Date;
    declare readonly updatedAt: Date;
}

TodoPg.init(
    {
        id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            autoIncrement: true,
            primaryKey: true,
        },
        title: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        completed: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
        },
        userId: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
    },
    {
        sequelize,
        modelName: 'TodoPg',
        tableName: 'todos',
        timestamps: true,
    }
);

export default TodoPg;
