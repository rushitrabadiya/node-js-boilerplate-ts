import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../../databases/postgres.db';

class UserPg extends Model {
    declare id: number;
    declare name: string;
    declare email: string;
    declare readonly createdAt: Date;
    declare readonly updatedAt: Date;
}

UserPg.init(
    {
        id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            autoIncrement: true,
            primaryKey: true,
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        email: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        },
    },
    {
        sequelize,
        modelName: 'UserPg',
        tableName: 'users',
        timestamps: true,
    }
);

export default UserPg;
