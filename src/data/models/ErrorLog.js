const { DataTypes } = require('sequelize');
const BaseModel = require('../BaseModel');

class ErrorLog extends BaseModel {
    static init(sequelize) {
        super.init({
            id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
            level: { type: DataTypes.STRING(24), allowNull: false, defaultValue: 'error' },
            context: { type: DataTypes.STRING(180), allowNull: false, defaultValue: 'Unknown' },
            errorName: { type: DataTypes.STRING(120), allowNull: false, defaultValue: 'Error' },
            message: { type: DataTypes.TEXT, allowNull: false },
            stack: { type: DataTypes.TEXT, allowNull: true },
            guildId: { type: DataTypes.STRING(24), allowNull: true },
            commandName: { type: DataTypes.STRING(100), allowNull: true }
        }, {
            sequelize,
            modelName: 'ErrorLog',
            tableName: 'error_logs',
            timestamps: true,
            indexes: [{ fields: ['createdAt'] }, { fields: ['level'] }]
        });
        return this;
    }
}
module.exports = ErrorLog;
